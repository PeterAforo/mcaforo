/**
 * Payment maths for invoices with or without an instalment plan.
 *
 * Invoice.amountPaid is the running total received. Instalments are filled in
 * order. Invoice.dueDate always points at the earliest instalment that is not
 * fully paid, so the existing reminder job follows the plan automatically.
 */
import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/db'
import { round2, toDay } from './schedule'

type InstallmentLike = { number: number; amount: unknown; amountPaid: unknown; dueDate: Date }

export function nextUnpaid<T extends InstallmentLike>(installments: T[]): T | null {
  const sorted = [...installments].sort((a, b) => a.number - b.number)
  return sorted.find((i) => Number(i.amount) - Number(i.amountPaid) > 0.009) ?? null
}

/** What the client should pay now: everything already due, or at least the next instalment. */
export function amountDueNow(
  invoice: { total: unknown; amountPaid: unknown; installments?: InstallmentLike[] },
  now = new Date()
): number {
  const balance = round2(Number(invoice.total) - Number(invoice.amountPaid))
  if (balance <= 0) return 0
  const inst = invoice.installments ?? []
  if (inst.length === 0) return balance
  const first = nextUnpaid(inst)
  if (!first) return balance
  const cutoff = Math.max(toDay(now).getTime(), first.dueDate.getTime())
  const due = inst
    .filter((i) => i.dueDate.getTime() <= cutoff)
    .reduce((s, i) => s + Math.max(0, Number(i.amount) - Number(i.amountPaid)), 0)
  return round2(Math.min(balance, due))
}

/**
 * Record `amount` against an invoice: bumps amountPaid, fills instalments,
 * moves dueDate to the next open instalment, and marks the invoice PAID when
 * the balance reaches zero. Call inside a transaction when possible.
 */
export async function applyPayment(
  invoiceId: string,
  amount: number,
  opts: { paidAt?: Date; tx?: Prisma.TransactionClient } = {}
) {
  const run = async (tx: Prisma.TransactionClient) => {
    const invoice = await tx.invoice.findUniqueOrThrow({
      where: { id: invoiceId },
      include: { installments: { orderBy: { number: 'asc' } } },
    })
    const paidAt = opts.paidAt ?? new Date()
    const newPaid = round2(Number(invoice.amountPaid) + amount)
    const fullyPaid = newPaid >= Number(invoice.total) - 0.009

    let left = amount
    const updatedInst = invoice.installments.map((i) => ({ ...i, amountPaid: Number(i.amountPaid) }))
    for (const i of updatedInst) {
      if (left <= 0.009) break
      const open = round2(Number(i.amount) - i.amountPaid)
      if (open <= 0.009) continue
      const take = Math.min(open, left)
      i.amountPaid = round2(i.amountPaid + take)
      left = round2(left - take)
      await tx.invoiceInstallment.update({
        where: { id: i.id },
        data: {
          amountPaid: i.amountPaid,
          paidAt: i.amountPaid >= Number(i.amount) - 0.009 ? paidAt : null,
        },
      })
    }

    const data: Prisma.InvoiceUpdateInput = { amountPaid: newPaid }
    if (fullyPaid) {
      data.status = 'PAID'
      data.paidAt = paidAt
    } else {
      const next = nextUnpaid(updatedInst)
      if (next) data.dueDate = next.dueDate
      if (invoice.status === 'SENT' || invoice.status === 'OVERDUE') {
        const due = (next?.dueDate ?? invoice.dueDate)?.getTime()
        data.status = due && due < toDay(new Date()).getTime() ? 'OVERDUE' : 'SENT'
      }
    }
    return tx.invoice.update({ where: { id: invoiceId }, data })
  }
  return opts.tx ? run(opts.tx) : prisma.$transaction(run)
}
