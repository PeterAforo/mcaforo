import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireCan } from '@/lib/admin-auth'
import { can } from '@/lib/auth/permissions'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const auth = await requireCan('contact.read', 'ContactSubmission')
  if (!auth.ok) return auth.response
  if (!can(auth.session, 'contact.read', 'ContactSubmission')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const status = req.nextUrl.searchParams.get('status')
  const where: Record<string, unknown> = {}
  if (status) where.status = status
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const items = await (prisma as any).contactSubmission.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 1000,
  })
  return NextResponse.json({ items })
}

const STATUSES = ['NEW', 'READ', 'REPLIED', 'ARCHIVED', 'SPAM'] as const

/** Update status for one (`id`) or many (`ids`) submissions. */
export async function PATCH(req: NextRequest) {
  const auth = await requireCan('contact.update', 'ContactSubmission')
  if (!auth.ok) return auth.response
  const body = await req.json().catch(() => ({}))
  const ids: string[] = Array.isArray(body.ids) ? body.ids : body.id ? [body.id] : []
  const status = body.status as (typeof STATUSES)[number]
  if (!ids.length || ids.length > 1000 || !STATUSES.includes(status)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
  const result = await prisma.contactSubmission.updateMany({
    where: { id: { in: ids.map(String) } },
    data: { status },
  })
  return NextResponse.json({ updated: result.count })
}

/**
 * Permanently delete submissions — only ones already marked SPAM, so a
 * mis-click can never remove a real enquiry.
 */
export async function DELETE(req: NextRequest) {
  const auth = await requireCan('contact.update', 'ContactSubmission')
  if (!auth.ok) return auth.response
  const body = await req.json().catch(() => ({}))
  const ids: string[] = Array.isArray(body.ids) ? body.ids.map(String) : []
  if (!ids.length || ids.length > 1000) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  const result = await prisma.contactSubmission.deleteMany({ where: { id: { in: ids }, status: 'SPAM' } })
  return NextResponse.json({ deleted: result.count })
}
