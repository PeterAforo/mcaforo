/**
 * Creating invoices from the step-by-step wizard, and issuing invoices from
 * recurring schedules (run by the every-minute cron).
 */
import type { InvoiceStatus, Prisma } from '@prisma/client'
import { prisma } from '@/lib/db'
import { addDays } from 'date-fns'
import { cycleDate, isTemplateV2, nextInvoiceNumber, round2, toDay, type RecurringTemplateV2 } from './schedule'
import { sendInvoiceIssued } from './notify'

export interface DraftItem {
  description: string
  quantity: number
  unitPrice: number
  serviceId?: string | null
  planId?: string | null
  addOnId?: string | null
}

export interface NewInvoiceInput {
  companyId: string
  projectId?: string | null
  recurringInvoiceId?: string | null
  items: DraftItem[]
  tax: number
  discount: number
  notes?: string | null
  lateFeePercent?: number | null
  status: InvoiceStatus
  /** Full payment due date (ignored when installments are given). */
  dueDate?: Date | null
  installments?: { label?: string | null; amount: number; dueDate: Date }[]
}

export function totals(items: DraftItem[], tax: number, discount: number) {
  const subtotal = round2(items.reduce((s, i) => s + i.quantity * i.unitPrice, 0))
  return { subtotal, total: round2(subtotal + tax - discount) }
}

/** Create one invoice (with items and optional instalments). Retries if two invoices grab the same number. */
export async function createInvoice(input: NewInvoiceInput) {
  const { subtotal, total } = totals(input.items, input.tax, input.discount)
  const inst = [...(input.installments ?? [])].sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())
  const dueDate = inst.length ? inst[0].dueDate : input.dueDate ?? null

  for (let attempt = 0; ; attempt++) {
    try {
      return await prisma.$transaction(async (tx) => {
        const invoiceNumber = await nextInvoiceNumber(tx)
        return tx.invoice.create({
          data: {
            invoiceNumber,
            companyId: input.companyId,
            projectId: input.projectId || null,
            recurringInvoiceId: input.recurringInvoiceId || null,
            subtotal,
            tax: input.tax,
            discount: input.discount,
            total,
            currency: 'GHS',
            status: input.status,
            dueDate,
            notes: input.notes || null,
            lateFeePercent: input.lateFeePercent ?? null,
            items: {
              create: input.items.map((i) => ({
                description: i.description,
                quantity: i.quantity,
                unitPrice: i.unitPrice,
                total: round2(i.quantity * i.unitPrice),
                serviceId: i.serviceId || null,
                planId: i.planId || null,
                addOnId: i.addOnId || null,
              })),
            },
            installments: inst.length
              ? {
                  create: inst.map((p, idx) => ({
                    number: idx + 1,
                    label: p.label || null,
                    amount: round2(p.amount),
                    dueDate: p.dueDate,
                  })),
                }
              : undefined,
          },
        })
      })
    } catch (e) {
      const code = (e as { code?: string }).code
      if (code === 'P2002' && attempt < 3) continue
      throw e
    }
  }
}

/** Issue the next invoice of a wizard-created recurring schedule. Returns the invoice, or null if another run got there first. */
export async function issueRecurring(recurringId: string, now = new Date(), opts: { send?: boolean } = {}) {
  const r = await prisma.recurringInvoice.findUnique({ where: { id: recurringId } })
  if (!r || !r.isActive || !isTemplateV2(r.templateJson)) return null
  const t = r.templateJson as unknown as RecurringTemplateV2
  const send = opts.send ?? t.autoSend
  if (r.nextIssueDate.getTime() > now.getTime()) return null

  const issueDate = toDay(r.nextIssueDate)
  const issued = t.issued + 1
  const next = cycleDate(toDay(r.startDate), r.cycle, issued)
  const ended =
    (t.maxIssues != null && issued >= t.maxIssues) || (r.endDate != null && next.getTime() > r.endDate.getTime())

  // Claim this issue date first so two cron runs can't both issue it.
  const claimed = await prisma.recurringInvoice.updateMany({
    where: { id: r.id, nextIssueDate: r.nextIssueDate },
    data: {
      nextIssueDate: next,
      lastIssuedAt: now,
      isActive: !ended,
      templateJson: { ...t, issued } as unknown as Prisma.InputJsonValue,
    },
  })
  if (claimed.count === 0) return null

  let invoice
  try {
    invoice = await createInvoice({
      companyId: r.companyId,
      projectId: r.projectId,
      recurringInvoiceId: r.id,
      items: t.items,
      tax: Number(r.tax),
      discount: Number(r.discount),
      notes: t.notes,
      lateFeePercent: r.lateFeePercent != null ? Number(r.lateFeePercent) : null,
      status: send ? 'SENT' : 'DRAFT',
      dueDate: addDays(issueDate, r.dueDays),
      installments:
        t.plan.type === 'INSTALLMENTS'
          ? t.plan.installments.map((p) => ({ label: p.label, amount: p.amount, dueDate: addDays(issueDate, p.daysAfterIssue) }))
          : undefined,
    })
  } catch (e) {
    // Undo the claim so the next cron run retries this period instead of skipping it.
    await prisma.recurringInvoice.updateMany({
      where: { id: r.id, nextIssueDate: next },
      data: {
        nextIssueDate: r.nextIssueDate,
        lastIssuedAt: r.lastIssuedAt,
        isActive: r.isActive,
        templateJson: t as unknown as Prisma.InputJsonValue,
      },
    })
    throw e
  }
  if (send) {
    try {
      await sendInvoiceIssued(invoice.id)
    } catch (e) {
      console.error('[invoices] recurring send failed', e)
    }
  }
  return invoice
}

/**
 * Cron: issue invoices for wizard-created schedules that are due. Older
 * schedules (made before the wizard) are left alone. One invoice per schedule
 * per run, so a long-missed schedule catches up gradually instead of in a burst.
 */
export async function runRecurringInvoices(now = new Date()) {
  const due = await prisma.recurringInvoice.findMany({
    where: { isActive: true, nextIssueDate: { lte: now }, templateJson: { path: ['v'], equals: 2 } },
    select: { id: true },
    take: 50,
  })
  let issued = 0
  for (const r of due) {
    try {
      if (await issueRecurring(r.id, now)) issued++
    } catch (e) {
      console.error('[invoices] recurring issue failed', r.id, e)
    }
  }
  return issued
}
