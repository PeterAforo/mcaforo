import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireCan } from '@/lib/admin-auth'
import type { Prisma } from '@prisma/client'
import { cycleDate, isTemplateV2, toDay, type RecurringTemplateV2 } from '@/lib/invoices/schedule'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireCan('invoices.manage', 'Invoice')
  if (!auth.ok) return auth.response
  const { id } = await params
  const recurring = await prisma.recurringInvoice.findUnique({
    where: { id },
    include: { company: true, invoices: { orderBy: { createdAt: 'desc' } } },
  })
  if (!recurring) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ recurring })
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireCan('invoices.manage', 'Invoice')
  if (!auth.ok) return auth.response
  const { id } = await params
  const body = await req.json()
  const data: Record<string, unknown> = { ...body }
  if (body.startDate) data.startDate = new Date(body.startDate)
  if (body.endDate) data.endDate = new Date(body.endDate)
  if (body.nextIssueDate) data.nextIssueDate = new Date(body.nextIssueDate)
  // Resuming a paused schedule: skip the periods missed while paused instead of
  // raising a burst of back-dated invoices.
  if (body.isActive === true) {
    const current = await prisma.recurringInvoice.findUnique({ where: { id } })
    if (current && !current.isActive && isTemplateV2(current.templateJson)) {
      const today = toDay(new Date())
      const t = current.templateJson as unknown as RecurringTemplateV2
      let n = t.issued
      let next = cycleDate(toDay(current.startDate), current.cycle, n)
      while (next.getTime() < today.getTime()) next = cycleDate(toDay(current.startDate), current.cycle, ++n)
      data.nextIssueDate = next
      data.templateJson = { ...t, issued: n } as unknown as Prisma.InputJsonValue
    }
  }
  const recurring = await prisma.recurringInvoice.update({ where: { id }, data })
  return NextResponse.json({ recurring })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireCan('invoices.manage', 'Invoice')
  if (!auth.ok) return auth.response
  const { id } = await params
  await prisma.recurringInvoice.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
