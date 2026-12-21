import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { prisma } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { initializeCheckout, generateTransactionId } from '@/lib/theteller'
import { absoluteUrl } from '@/lib/utils'
import { amountDueNow } from '@/lib/invoices/payments'

const initializeSchema = z.object({
  invoiceId: z.string().min(1, 'Invoice ID is required'),
})

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { invoiceId } = initializeSchema.parse(body)

    // Get invoice
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        company: {
          include: {
            companyUsers: {
              where: { userId: session.id },
            },
          },
        },
        installments: { orderBy: { number: 'asc' } },
      },
    })

    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 })
    }

    // Verify user has access to this invoice
    if (invoice.company.companyUsers.length === 0) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    if (invoice.status === 'PAID') {
      return NextResponse.json(
        { error: 'Invoice already paid' },
        { status: 400 }
      )
    }

    // With an instalment plan the client pays what is due now, not the whole invoice.
    const amount = amountDueNow(invoice)
    if (amount <= 0) {
      return NextResponse.json({ error: 'Nothing is due on this invoice' }, { status: 400 })
    }

    // theTeller requires a unique 12-digit numeric transaction reference
    const txRef = generateTransactionId()

    // Create pending transaction
    await prisma.transaction.create({
      data: {
        invoiceId: invoice.id,
        amount,
        currency: invoice.currency,
        txRef,
        status: 'PENDING',
      },
    })

    // Initialize theTeller hosted checkout
    const { paymentLink } = await initializeCheckout({
      amount,
      email: session.email,
      description: `Invoice ${invoice.invoiceNumber} - McAforo`,
      transactionId: txRef,
      redirectUrl: absoluteUrl(`/portal/invoices/${invoice.id}/pay?paid=1`),
    })

    return NextResponse.json({ paymentLink, txRef })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('Payment initialization error:', error)
    return NextResponse.json(
      { error: 'Failed to initialize payment' },
      { status: 500 }
    )
  }
}
