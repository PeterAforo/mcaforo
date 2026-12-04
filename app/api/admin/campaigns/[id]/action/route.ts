import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { requireCan } from '@/lib/admin-auth'
import { enrollEligible, newToken, offerTitle, processDueOutreach, sendStep } from '@/lib/outreach/engine'
import { emailReady, smsReady } from '@/lib/outreach/config'
import { normalizeEmail, normalizePhone } from '@/lib/leads/contact'
import { recordAudit, auditContextFromSession } from '@/lib/cms/audit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const Body = z.discriminatedUnion('action', [
  z.object({ action: z.literal('start') }),
  z.object({ action: z.literal('pause') }),
  z.object({ action: z.literal('resume') }),
  z.object({ action: z.literal('enroll') }),
  z.object({ action: z.literal('send_due') }),
  z.object({
    action: z.literal('test'),
    stepNumber: z.number().int().min(0).max(2).default(0),
    email: z.string().nullable().optional(),
    phone: z.string().nullable().optional(),
  }),
])

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireCan('leads.manage', 'Lead')
  if (!auth.ok) return auth.response
  const { id } = await params
  const parsed = Body.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  const body = parsed.data

  const campaign = await prisma.campaign.findUnique({
    where: { id },
    include: { steps: { orderBy: { stepNumber: 'asc' } } },
  })
  if (!campaign) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const audit = (newValues: unknown) =>
    recordAudit(auditContextFromSession(auth.session, req), {
      action: 'update',
      entityType: 'Campaign',
      entityId: id,
      newValues,
    })

  switch (body.action) {
    case 'start': {
      if (campaign.status !== 'DRAFT') return NextResponse.json({ error: 'This campaign has already started.' }, { status: 409 })
      const problems: string[] = []
      const email = campaign.channels.includes('EMAIL') ? await emailReady() : { ok: true }
      const sms = campaign.channels.includes('SMS') ? await smsReady() : { ok: true }
      if (!email.ok) problems.push(`Email: ${email.reason}`)
      if (!sms.ok) problems.push(`SMS: ${sms.reason}`)
      if (problems.length) return NextResponse.json({ error: `Can't start yet. ${problems.join('. ')}.` }, { status: 409 })
      await prisma.campaign.update({
        where: { id },
        data: { status: 'RUNNING', approvedById: auth.session.id, approvedAt: new Date() },
      })
      const enrolled = await enrollEligible(id)
      await audit({ action: 'start', enrolled })
      return NextResponse.json({ ok: true, enrolled })
    }
    case 'pause':
      await prisma.campaign.update({ where: { id }, data: { status: 'PAUSED' } })
      await audit({ action: 'pause' })
      return NextResponse.json({ ok: true })
    case 'resume':
      if (campaign.status !== 'PAUSED') return NextResponse.json({ error: 'Campaign is not paused.' }, { status: 409 })
      await prisma.campaign.update({ where: { id }, data: { status: 'RUNNING' } })
      await audit({ action: 'resume' })
      return NextResponse.json({ ok: true })
    case 'enroll': {
      if (campaign.status !== 'RUNNING' && campaign.status !== 'PAUSED')
        return NextResponse.json({ error: 'Start the campaign first.' }, { status: 409 })
      const enrolled = await enrollEligible(id)
      if (enrolled && campaign.status === 'RUNNING') {
        // nothing else: the worker picks them up
      }
      await audit({ action: 'enroll', enrolled })
      return NextResponse.json({ ok: true, enrolled })
    }
    case 'send_due': {
      // Manual nudge of the worker (respects sending hours and daily limits).
      const r = await processDueOutreach()
      return NextResponse.json({ ok: true, ...r })
    }
    case 'test': {
      const step = campaign.steps.find((s) => s.stepNumber === body.stepNumber)
      if (!step) return NextResponse.json({ error: 'That message does not exist.' }, { status: 400 })
      const email = normalizeEmail(body.email)
      const phone = normalizePhone(body.phone)
      if (!email && !phone) return NextResponse.json({ error: 'Enter an email or phone number for the test.' }, { status: 400 })
      const results = await sendStep({
        campaign,
        step,
        prospect: { name: 'Sample Business Ltd', city: 'Accra', businessType: campaign.businessType, email, phone, hasWebsite: true },
        token: `test-${newToken()}`,
        title: await offerTitle(campaign.service),
      })
      return NextResponse.json({ ok: results.some((r) => r.ok), results })
    }
  }
}
