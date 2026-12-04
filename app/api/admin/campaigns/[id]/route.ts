import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireCan } from '@/lib/admin-auth'
import { eligibleWhere } from '@/lib/outreach/engine'
import { emailReady, smsReady } from '@/lib/outreach/config'
import { recordAudit, auditContextFromSession } from '@/lib/cms/audit'
import { CampaignInput, stepsProblem } from '../schemas'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Ctx = { params: Promise<{ id: string }> }

export async function GET(req: NextRequest, { params }: Ctx) {
  const auth = await requireCan('leads.read', 'Lead')
  if (!auth.ok) return auth.response
  const { id } = await params
  const campaign = await prisma.campaign.findUnique({
    where: { id },
    include: { steps: { orderBy: { stepNumber: 'asc' } } },
  })
  if (!campaign) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const status = req.nextUrl.searchParams.get('status') || undefined
  const [recipients, grouped, eligible, messages] = await Promise.all([
    prisma.campaignRecipient.findMany({
      where: { campaignId: id, ...(status ? { status: status as never } : {}) },
      orderBy: [{ respondedAt: { sort: 'desc', nulls: 'last' } }, { createdAt: 'asc' }],
      take: 200,
      include: {
        prospect: { select: { id: true, name: true, email: true, phone: true, city: true, businessType: true } },
        messages: { orderBy: { sentAt: 'desc' }, take: 6 },
      },
    }),
    prisma.campaignRecipient.groupBy({ by: ['status'], where: { campaignId: id }, _count: { _all: true } }),
    prisma.prospect.count({ where: eligibleWhere(campaign) }),
    prisma.campaignMessage.groupBy({
      by: ['channel', 'status'],
      where: { recipient: { campaignId: id } },
      _count: { _all: true },
    }),
  ])
  const stats: Record<string, number> = {}
  for (const g of grouped) stats[g.status] = g._count._all
  const sent: Record<string, number> = {}
  for (const m of messages) sent[`${m.channel}_${m.status}`] = m._count._all

  return NextResponse.json({
    campaign,
    recipients,
    stats,
    sent,
    eligible,
    providers: { email: emailReady(), sms: smsReady() },
  })
}

/** Edit a campaign. Only drafts and paused campaigns can change wording. */
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const auth = await requireCan('leads.manage', 'Lead')
  if (!auth.ok) return auth.response
  const { id } = await params
  const existing = await prisma.campaign.findUnique({ where: { id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (existing.status === 'RUNNING' || existing.status === 'COMPLETED') {
    return NextResponse.json({ error: 'Pause the campaign before editing it.' }, { status: 409 })
  }
  const parsed = CampaignInput.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ error: 'Please fill in every field.' }, { status: 400 })
  const d = parsed.data
  const problem = stepsProblem(d)
  if (problem) return NextResponse.json({ error: problem }, { status: 400 })

  await prisma.$transaction([
    prisma.campaign.update({
      where: { id },
      data: {
        name: d.name,
        // The offer can only change while nobody has been enrolled.
        ...(existing.status === 'DRAFT' ? { service: d.service } : {}),
        businessType: d.businessType || null,
        channels: d.channels,
        dailyLimit: d.dailyLimit,
      },
    }),
    prisma.campaignStep.deleteMany({ where: { campaignId: id } }),
    prisma.campaignStep.createMany({
      data: d.steps.map((s, i) => ({
        campaignId: id,
        stepNumber: i,
        delayDays: i === 0 ? 0 : s.delayDays,
        emailSubject: s.emailSubject || null,
        emailBody: s.emailBody || null,
        smsBody: s.smsBody || null,
      })),
    }),
  ])
  await recordAudit(auditContextFromSession(auth.session, req), {
    action: 'update',
    entityType: 'Campaign',
    entityId: id,
    newValues: { name: d.name, channels: d.channels, steps: d.steps.length },
  })
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  const auth = await requireCan('leads.manage', 'Lead')
  if (!auth.ok) return auth.response
  const { id } = await params
  const existing = await prisma.campaign.findUnique({ where: { id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (existing.status !== 'DRAFT') {
    return NextResponse.json({ error: 'Only drafts can be deleted. Pause it instead.' }, { status: 409 })
  }
  await prisma.campaign.delete({ where: { id } })
  await recordAudit(auditContextFromSession(auth.session, req), { action: 'delete', entityType: 'Campaign', entityId: id })
  return NextResponse.json({ ok: true })
}
