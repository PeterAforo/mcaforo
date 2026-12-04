import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { requireCan } from '@/lib/admin-auth'
import { normalizeEmail, normalizePhone } from '@/lib/leads/contact'
import { recordAudit, auditContextFromSession } from '@/lib/cms/audit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const Edit = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  email: z.string().trim().max(200).nullable().optional(),
  phone: z.string().trim().max(40).nullable().optional(),
  notes: z.string().max(5000).nullable().optional(),
})

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireCan('leads.manage', 'Lead')
  if (!auth.ok) return auth.response
  const { id } = await params
  const parsed = Edit.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  const b = parsed.data

  const data: Record<string, unknown> = {}
  if (b.name !== undefined) data.name = b.name
  if (b.notes !== undefined) data.notes = b.notes || null
  if (b.email !== undefined) {
    const e = b.email ? normalizeEmail(b.email) : null
    if (b.email && !e) return NextResponse.json({ error: 'That email address looks invalid.' }, { status: 400 })
    data.email = e
    data.emailSourceUrl = e ? 'entered manually' : null
  }
  if (b.phone !== undefined) {
    const p = b.phone ? normalizePhone(b.phone) : null
    if (b.phone && !p) return NextResponse.json({ error: 'That phone number looks invalid.' }, { status: 400 })
    data.phone = p
  }

  const before = await prisma.prospect.findUnique({ where: { id } })
  if (!before) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const prospect = await prisma.prospect.update({ where: { id }, data })
  await recordAudit(auditContextFromSession(auth.session, req), {
    action: 'update',
    entityType: 'Prospect',
    entityId: id,
    oldValues: { name: before.name, email: before.email, phone: before.phone },
    newValues: data,
  })
  return NextResponse.json({ prospect })
}
