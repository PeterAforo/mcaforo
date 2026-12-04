import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { prisma } from '@/lib/db'
import { requireCan } from '@/lib/admin-auth'

export async function GET() {
  try {
    const auth = await requireCan('companies.read', 'Company')
    if (!auth.ok) return auth.response

    const companies = await prisma.company.findMany({
      include: {
        _count: {
          select: {
            projects: true,
            invoices: true,
            tickets: true,
            companyUsers: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ companies })
  } catch (error) {
    console.error('Get companies error:', error)
    return NextResponse.json(
      { error: 'Failed to get companies' },
      { status: 500 }
    )
  }
}

const createCompanySchema = z.object({
  name: z.string().min(2),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  website: z.string().url().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const auth = await requireCan('companies.manage', 'Company')
    if (!auth.ok) return auth.response

    const body = await request.json()
    const data = createCompanySchema.parse(body)

    const company = await prisma.company.create({
      data,
    })

    return NextResponse.json({ company }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('Create company error:', error)
    return NextResponse.json(
      { error: 'Failed to create company' },
      { status: 500 }
    )
  }
}
