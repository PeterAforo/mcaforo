import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireCan } from '@/lib/admin-auth'

/** Everything the invoice wizard needs to fill its pickers. */
export async function GET() {
  const auth = await requireCan('invoices.manage', 'Invoice')
  if (!auth.ok) return auth.response
  const [companies, projects, services] = await Promise.all([
    prisma.company.findMany({
      select: { id: true, name: true, email: true, phone: true, _count: { select: { companyUsers: true, invoices: true } } },
      orderBy: { name: 'asc' },
    }),
    prisma.project.findMany({
      select: { id: true, name: true, companyId: true, status: true, startDate: true, endDate: true },
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.service.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        description: true,
        plans: {
          where: { isActive: true },
          select: { id: true, name: true, priceMin: true, priceMax: true, productType: true, billingCycle: true },
          orderBy: { priceMin: 'asc' },
        },
        addOns: { where: { isActive: true }, select: { id: true, name: true, price: true }, orderBy: { name: 'asc' } },
      },
      orderBy: { name: 'asc' },
    }),
  ])
  return NextResponse.json({ companies, projects, services })
}
