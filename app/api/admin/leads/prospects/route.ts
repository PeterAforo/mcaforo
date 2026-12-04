import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { Prisma, ProspectStatus } from '@prisma/client'
import { prisma } from '@/lib/db'
import { requireCan } from '@/lib/admin-auth'
import { suppress } from '@/lib/leads/suppression'
import { recordAudit, auditContextFromSession } from '@/lib/cms/audit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const PAGE_SIZE = 50

export async function GET(req: NextRequest) {
  const auth = await requireCan('leads.read', 'Lead')
  if (!auth.ok) return auth.response
  const sp = req.nextUrl.searchParams
  const status = sp.get('status')
  const service = sp.get('service')
  const searchId = sp.get('searchId')
  const q = sp.get('q')?.trim()
  const has = sp.get('has') // email | phone | no-website
  const page = Math.max(1, Number(sp.get('page') || 1))

  const where: Prisma.ProspectWhereInput = {}
  if (status && status in ProspectStatus) where.status = status as ProspectStatus
  if (service) where.service = service
  if (searchId) where.searchId = searchId
  if (has === 'email') where.email = { not: null }
  if (has === 'phone') where.phone = { not: null }
  if (has === 'no-website') where.hasWebsite = false
  if (q) {
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { email: { contains: q, mode: 'insensitive' } },
      { phone: { contains: q } },
      { city: { contains: q, mode: 'insensitive' } },
      { businessType: { contains: q, mode: 'insensitive' } },
    ]
  }

  const [items, total, grouped] = await Promise.all([
    prisma.prospect.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.prospect.count({ where }),
    prisma.prospect.groupBy({ by: ['status'], _count: { _all: true } }),
  ])
  const counts: Record<string, number> = { ALL: 0 }
  for (const g of grouped) {
    counts[g.status] = g._count._all
    counts.ALL += g._count._all
  }
  return NextResponse.json({ items, total, page, pageSize: PAGE_SIZE, counts })
}

const Bulk = z.object({
  ids: z.array(z.string()).min(1).max(500),
  action: z.enum(['approve', 'reject', 'reset', 'do_not_contact']),
})

const ACTION_STATUS: Record<z.infer<typeof Bulk>['action'], ProspectStatus> = {
  approve: 'APPROVED',
  reject: 'REJECTED',
  reset: 'NEW',
  do_not_contact: 'DO_NOT_CONTACT',
}

/** Bulk review: approve / reject / back to new / do-not-contact. */
export async function PATCH(req: NextRequest) {
  const auth = await requireCan('leads.manage', 'Lead')
  if (!auth.ok) return auth.response
  const parsed = Bulk.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  const { ids, action } = parsed.data
  const status = ACTION_STATUS[action]

  // Leads on the do-not-contact list stay there; only "do_not_contact" can touch them.
  const where: Prisma.ProspectWhereInput =
    action === 'do_not_contact'
      ? { id: { in: ids } }
      : { id: { in: ids }, status: { notIn: ['DO_NOT_CONTACT', 'CONVERTED'] } }

  if (action === 'do_not_contact') {
    const rows = await prisma.prospect.findMany({ where, select: { email: true, phone: true } })
    for (const r of rows) await suppress({ email: r.email, phone: r.phone, reason: 'manual', source: 'admin' })
  }

  const result = await prisma.prospect.updateMany({
    where,
    data: { status, reviewedById: auth.session.id, reviewedAt: new Date() },
  })
  await recordAudit(auditContextFromSession(auth.session, req), {
    action: 'update',
    entityType: 'Prospect',
    entityId: ids.length === 1 ? ids[0] : `bulk:${ids.length}`,
    newValues: { action, status, updated: result.count },
  })
  return NextResponse.json({ updated: result.count })
}
