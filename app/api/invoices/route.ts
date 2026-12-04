import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { prisma } from '@/lib/db'
import { getSession } from '@/lib/auth'

const createInvoiceSchema = z.object({
  companyId: z.string().min(1),
  items: z.array(
    z.object({
      description: z.string().min(1),
      quantity: z.number().min(1),
      unitPrice: z.number().min(0),
    })
  ),
  dueDate: z
    .string()
    .nullish()
    .transform((val) => (val ? new Date(val) : null)),
  notes: z.string().nullish(),
  tax: z.number().min(0).optional().default(0),
  discount: z.number().min(0).optional().default(0),
  status: z.enum(['DRAFT', 'SENT']).optional().default('DRAFT'),
})

export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user's companies
    const userCompanies = await prisma.companyUser.findMany({
      where: { userId: session.id },
      select: { companyId: true },
    })

    const companyIds = userCompanies.map((uc) => uc.companyId)
    const isStaff =
      session.roles?.some((r: string) => ['ADMIN', 'FINANCE', 'PM', 'SUPPORT'].includes(r)) ?? false

    // Get invoices for user's companies (staff see all)
    const invoices = await prisma.invoice.findMany({
      where: isStaff ? {} : { companyId: { in: companyIds } },
      include: {
        company: true,
        transactions: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ invoices })
  } catch (error) {
    console.error('Get invoices error:', error)
    return NextResponse.json(
      { error: 'Failed to get invoices' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user is admin or finance
    const isAdmin = session.roles.includes('ADMIN') || session.roles.includes('FINANCE')
    if (!isAdmin) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    const body = await request.json()
    const data = createInvoiceSchema.parse(body)

    // Calculate totals
    const subtotal = data.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0
    )
    const totalAmount = subtotal + data.tax - data.discount

    // Generate invoice number
    const lastInvoice = await prisma.invoice.findFirst({
      orderBy: { createdAt: 'desc' },
    })
    const invoiceCount = lastInvoice
      ? parseInt(lastInvoice.invoiceNumber.split('-')[1]) + 1
      : 1
    const invoiceNumber = `INV-${invoiceCount.toString().padStart(5, '0')}`

    // Create invoice with line items
    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        companyId: data.companyId,
        subtotal,
        tax: data.tax,
        discount: data.discount,
        total: totalAmount,
        currency: 'GHS',
        status: data.status,
        dueDate: data.dueDate,
        notes: data.notes || null,
        items: {
          create: data.items.map((item) => ({
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            total: item.quantity * item.unitPrice,
          })),
        },
      },
      include: { items: true },
    })

    return NextResponse.json({ invoice }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('Create invoice error:', error)
    return NextResponse.json(
      { error: 'Failed to create invoice' },
      { status: 500 }
    )
  }
}
