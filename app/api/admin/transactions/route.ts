import { NextResponse } from 'next/server'

import { prisma } from '@/lib/db'
import { requireCan } from '@/lib/admin-auth'

export async function GET() {
  try {
    const auth = await requireCan('billing.read', 'Billing')
    if (!auth.ok) return auth.response

    const transactions = await prisma.transaction.findMany({
      include: {
        invoice: {
          include: {
            company: {
              select: { name: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ transactions })
  } catch (error) {
    console.error('Get transactions error:', error)
    return NextResponse.json(
      { error: 'Failed to get transactions' },
      { status: 500 }
    )
  }
}
