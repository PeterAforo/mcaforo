import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireCan } from '@/lib/admin-auth'
import { suggestBusinessTypes } from '@/lib/leads/targets'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Services McAforo sells, each with suggested kinds of business to target. */
export async function GET() {
  const auth = await requireCan('leads.read', 'Lead')
  if (!auth.ok) return auth.response
  const [products, services] = await Promise.all([
    prisma.marketingProduct.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
      select: { slug: true, title: true },
    }),
    prisma.marketingService.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
      select: { slug: true, title: true },
    }),
  ])
  return NextResponse.json({
    services: [
      ...products.map((s) => ({ ...s, kind: 'product' as const, businessTypes: suggestBusinessTypes(s) })),
      ...services.map((s) => ({ ...s, kind: 'service' as const, businessTypes: suggestBusinessTypes(s) })),
    ],
    configured: !!process.env.GOOGLE_PLACES_API_KEY,
  })
}
