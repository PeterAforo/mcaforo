import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireCan } from '@/lib/admin-auth'
import { recordAudit, auditContextFromSession } from '@/lib/cms/audit'
import { CampaignInput, stepsProblem } from './schemas'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  const auth = await requireCan('leads.read', 'Lead')
  if (!auth.ok) return auth.response
  const campaigns = await prisma.campaign.findMany({ orderBy: { createdAt: 'desc' }, take: 100 })
  const stats = await prisma.campaignRecipient.groupBy({ by: ['campaignId', 'status'], _count: { _all: true } })
  const byCampaign: Record<string, Record<string, number>> = {}
  for (const s of stats) {
    byCampaign[s.campaignId] ??= {}
    byCampaign[s.campaignId][s.status] = s._count._all
  }
  return NextResponse.json({ campaigns: campaigns.map((c) => ({ ...c, stats: byCampaign[c.id] ?? {} })) })
}

export async function POST(req: NextRequest) {
  const auth = await requireCan('leads.manage', 'Lead')
  if (!auth.ok) return auth.response
  const parsed = CampaignInput.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ error: 'Please fill in the campaign name, offer and channels.' }, { status: 400 })
  const d = parsed.data
  const problem = stepsProblem(d)
  if (problem) return NextResponse.json({ error: problem }, { status: 400 })

  const campaign = await prisma.campaign.create({
    data: {
      name: d.name,
      service: d.service,
      businessType: d.businessType || null,
      channels: d.channels,
      dailyLimit: d.dailyLimit,
      createdById: auth.session.id,
      steps: {
        create: d.steps.map((s, i) => ({
          stepNumber: i,
          delayDays: i === 0 ? 0 : s.delayDays,
          emailSubject: s.emailSubject || null,
          emailBody: s.emailBody || null,
          smsBody: s.smsBody || null,
        })),
      },
    },
  })
  await recordAudit(auditContextFromSession(auth.session, req), {
    action: 'create',
    entityType: 'Campaign',
    entityId: campaign.id,
    newValues: { name: d.name, service: d.service, channels: d.channels },
  })
  return NextResponse.json({ campaign })
}
