import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { requireCan } from '@/lib/admin-auth'
import { findEmailOnWebsite } from '@/lib/leads/email-finder'
import { loadSuppressionSets } from '@/lib/leads/suppression'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const Body = z.object({
  searchId: z.string().optional(),
  batch: z.number().int().min(1).max(10).default(6),
})

/**
 * Scans a small batch of lead websites for a public contact email.
 * The admin UI calls this repeatedly until `remaining` is 0, so no single
 * request runs long.
 */
export async function POST(req: NextRequest) {
  const auth = await requireCan('leads.manage', 'Lead')
  if (!auth.ok) return auth.response
  const { searchId, batch } = Body.parse(await req.json().catch(() => ({})))

  const where = {
    emailCheckedAt: null,
    website: { not: null },
    status: { not: 'DO_NOT_CONTACT' as const },
    ...(searchId ? { searchId } : {}),
  }
  const todo = await prisma.prospect.findMany({
    where,
    take: batch,
    orderBy: { createdAt: 'asc' },
    select: { id: true, website: true, email: true },
  })
  const suppressed = await loadSuppressionSets()

  let found = 0
  await Promise.all(
    todo.map(async (p) => {
      const r = p.website ? await findEmailOnWebsite(p.website).catch(() => null) : null
      const email = r?.email && !suppressed.emails.has(r.email) ? r.email : null
      if (email && !p.email) found++
      await prisma.prospect.update({
        where: { id: p.id },
        data: {
          emailCheckedAt: new Date(),
          ...(email && !p.email ? { email, emailSourceUrl: r?.sourceUrl ?? null } : {}),
          ...(r?.email && suppressed.emails.has(r.email) ? { status: 'DO_NOT_CONTACT' as const } : {}),
        },
      })
    })
  )

  const remaining = await prisma.prospect.count({ where })
  return NextResponse.json({ checked: todo.length, found, remaining })
}
