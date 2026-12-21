import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { prisma } from '@/lib/db'
import { requireCan } from '@/lib/admin-auth'
import { sendPaymentReceipt } from '@/lib/invoices/receipts'

const schema = z.object({
  channels: z.array(z.enum(['email', 'sms', 'whatsapp'])).min(1, 'Choose at least one way to send it'),
})

/** Send (or re-send) a receipt for one payment on an invoice. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string; txId: string }> }) {
  const auth = await requireCan('invoices.manage', 'Invoice')
  if (!auth.ok) return auth.response
  try {
    const { id, txId } = await params
    const { channels } = schema.parse(await request.json())
    const tx = await prisma.transaction.findUnique({ where: { id: txId }, select: { invoiceId: true, status: true } })
    if (!tx || tx.invoiceId !== id || tx.status !== 'SUCCESSFUL') {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }
    const result = await sendPaymentReceipt(txId, channels)
    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    console.error('Send receipt error:', error)
    return NextResponse.json({ error: 'Failed to send the receipt' }, { status: 500 })
  }
}
