import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { randomBytes } from 'crypto'

import { prisma } from '@/lib/db'
import { requireCan } from '@/lib/admin-auth'
import { applyPayment } from '@/lib/invoices/payments'
import { notifyCompany } from '@/lib/client-notify/notify'
import { round2, toDay } from '@/lib/invoices/schedule'

const schema = z.object({
  amount: z.number().positive('Enter the amount received'),
  method: z.enum(['MOMO', 'BANK', 'CASH', 'CHEQUE', 'CARD', 'OTHER']),
  reference: z.string().trim().max(120).nullish(),
  paidAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullish(),
  notifyClient: z.boolean().default(true),
})

const METHOD_LABEL: Record<string, string> = {
  MOMO: 'Mobile money',
  BANK: 'Bank transfer',
  CASH: 'Cash',
  CHEQUE: 'Cheque',
  CARD: 'Card',
  OTHER: 'Other',
}

/** Record a payment received outside the online checkout (MoMo, bank, cash…). */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireCan('invoices.manage', 'Invoice')
  if (!auth.ok) return auth.response
  try {
    const { id } = await params
    const d = schema.parse(await request.json())
    const invoice = await prisma.invoice.findUnique({ where: { id }, select: { id: true, total: true, amountPaid: true, status: true, currency: true, invoiceNumber: true, companyId: true } })
    if (!invoice) return NextResponse.json({ error: 'Invoice not found' }, { status: 404 })
    if (invoice.status === 'CANCELLED') return NextResponse.json({ error: 'This invoice is cancelled' }, { status: 400 })
    const balance = round2(Number(invoice.total) - Number(invoice.amountPaid))
    if (balance <= 0) return NextResponse.json({ error: 'This invoice is already fully paid' }, { status: 400 })
    if (d.amount > balance + 0.009)
      return NextResponse.json({ error: `That is more than the balance of ${invoice.currency} ${balance.toFixed(2)}` }, { status: 400 })

    const paidAt = d.paidAt ? toDay(d.paidAt) : new Date()
    const txRef = `MAN-${Date.now()}-${randomBytes(3).toString('hex')}`
    const updated = await prisma.$transaction(async (tx) => {
      await tx.transaction.create({
        data: {
          invoiceId: id,
          txRef,
          amount: d.amount,
          currency: invoice.currency,
          status: 'SUCCESSFUL',
          paymentMethod: METHOD_LABEL[d.method],
          rawPayload: { manual: true, reference: d.reference ?? null, recordedBy: auth.session.id, paidAt: paidAt.toISOString() },
        },
      })
      return applyPayment(id, d.amount, { paidAt, tx })
    })

    if (d.notifyClient) {
      const amount = `${invoice.currency === 'GHS' ? 'GH₵' : invoice.currency} ${d.amount.toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      const left = round2(Number(updated.total) - Number(updated.amountPaid))
      await notifyCompany(invoice.companyId, {
        key: `payment:${txRef}:email`,
        subject: `Payment received – ${invoice.invoiceNumber}`,
        only: ['email'], // SMS/WhatsApp receipts go out from the reminders job
        html: (name) =>
          `<p>Hi ${name},</p><p>Thank you. We've received <strong>${amount}</strong> for invoice <strong>${invoice.invoiceNumber}</strong>.</p>${
            left > 0 ? `<p>Balance remaining: <strong>${invoice.currency} ${left.toFixed(2)}</strong>.</p>` : '<p>This invoice is now fully paid.</p>'
          }`,
      }).catch((e) => console.error('[invoices] receipt failed', e))
    }

    return NextResponse.json({ invoice: updated })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    console.error('Record payment error:', error)
    return NextResponse.json({ error: 'Failed to record payment' }, { status: 500 })
  }
}
