import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { prisma } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { sendInvoiceIssued } from '@/lib/invoices/notify'
import { amountDueNow } from '@/lib/invoices/payments'

const updateInvoiceSchema = z.object({
  status: z.enum(['DRAFT', 'SENT', 'PAID', 'OVERDUE', 'CANCELLED']).optional(),
  dueDate: z.string().transform((val) => new Date(val)).optional(),
  notes: z.string().optional(),
})

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        company: {
          include: {
            companyUsers: {
              where: { userId: session.id },
            },
          },
        },
        transactions: {
          orderBy: { createdAt: 'desc' },
        },
        items: { orderBy: { createdAt: 'asc' } },
        installments: { orderBy: { number: 'asc' } },
        project: { select: { id: true, name: true } },
        recurringInvoice: { select: { id: true, name: true, cycle: true } },
      },
    })

    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 })
    }

    // Check access
    const isAdmin = session.roles.includes('ADMIN') || session.roles.includes('FINANCE')
    const hasCompanyAccess = invoice.company.companyUsers.length > 0

    if (!isAdmin && !hasCompanyAccess) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    const dueNow = invoice.status === 'CANCELLED' ? 0 : amountDueNow(invoice)

    if (!isAdmin) {
      // Clients don't see drafts or internal payment details.
      if (invoice.status === 'DRAFT') {
        return NextResponse.json({ error: 'Invoice not found' }, { status: 404 })
      }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { companyUsers, ...company } = invoice.company
      return NextResponse.json({
        invoice: {
          ...invoice,
          company,
          dueNow,
          transactions: invoice.transactions.map((t) => {
            const raw = (t.rawPayload ?? {}) as { reference?: string | null; paidAt?: string }
            return {
              id: t.id,
              amount: t.amount,
              status: t.status,
              paymentMethod: t.paymentMethod,
              createdAt: t.createdAt,
              rawPayload: { reference: raw.reference ?? null, paidAt: raw.paidAt ?? null },
            }
          }),
        },
      })
    }

    return NextResponse.json({ invoice: { ...invoice, dueNow } })
  } catch (error) {
    console.error('Get invoice error:', error)
    return NextResponse.json(
      { error: 'Failed to get invoice' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const isAdmin = session.roles.includes('ADMIN') || session.roles.includes('FINANCE')
    if (!isAdmin) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const data = updateInvoiceSchema.parse(body)

    const before = await prisma.invoice.findUnique({ where: { id }, select: { status: true } })
    if (!before) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 })
    }

    const invoice = await prisma.invoice.update({
      where: { id },
      data: {
        ...data,
        ...(data.status === 'PAID' && before.status !== 'PAID' ? { paidAt: new Date() } : {}),
      },
    })

    // Tell the client when a draft is sent (email/SMS, once per invoice).
    if (data.status === 'SENT' && before.status === 'DRAFT') {
      await sendInvoiceIssued(invoice.id).catch((e) => console.error('Send invoice error:', e))
    }

    return NextResponse.json({ invoice })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('Update invoice error:', error)
    return NextResponse.json(
      { error: 'Failed to update invoice' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const isAdmin = session.roles.includes('ADMIN') || session.roles.includes('FINANCE')
    if (!isAdmin) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    const { id } = await params
    const paid = await prisma.transaction.count({ where: { invoiceId: id, status: 'SUCCESSFUL' } })
    if (paid > 0) {
      return NextResponse.json(
        { error: 'This invoice has payments recorded. Cancel it instead of deleting it.' },
        { status: 400 }
      )
    }
    await prisma.invoice.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Delete invoice error:', error)
    return NextResponse.json({ error: 'Failed to delete invoice' }, { status: 500 })
  }
}
