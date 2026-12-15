import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { requireCan } from '@/lib/admin-auth'
import { can } from '@/lib/auth/permissions'
import { offerTitle } from '@/lib/outreach/engine'
import { convertProspect, ConvertError, milestoneTemplate } from '@/lib/leads/convert'
import { recordAudit, auditContextFromSession } from '@/lib/cms/audit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Ctx = { params: Promise<{ id: string }> }

async function guard() {
  const auth = await requireCan('leads.manage', 'Lead')
  if (!auth.ok) return auth
  const s = auth.session
  if (!can(s, 'companies.manage', 'Company') || !can(s, 'projects.manage', 'Project') || !can(s, 'invoices.manage', 'Invoice')) {
    return { ok: false as const, response: NextResponse.json({ error: 'You need permission to manage companies, projects and invoices.' }, { status: 403 }) }
  }
  return auth
}

/** Prefill for the convert form: contact details, plans and a milestone template. */
export async function GET(_req: NextRequest, { params }: Ctx) {
  const auth = await guard()
  if (!auth.ok) return auth.response
  const { id } = await params
  const p = await prisma.prospect.findUnique({
    where: { id },
    include: { campaignRecipients: { where: { responseNote: { not: null } }, select: { responseNote: true }, take: 3 } },
  })
  if (!p) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const title = await offerTitle(p.service)
  const plans = await prisma.plan.findMany({
    where: { isActive: true },
    select: { id: true, name: true, priceMin: true, priceMax: true, productType: true, service: { select: { name: true } } },
    orderBy: [{ service: { name: 'asc' } }, { priceMin: 'asc' }],
  })
  return NextResponse.json({
    prefill: {
      companyName: p.name,
      email: p.email ?? '',
      phone: p.phone ?? '',
      projectName: `${title} for ${p.name}`,
      milestones: milestoneTemplate(p.service, title),
      notes: p.campaignRecipients.map((r) => r.responseNote).filter(Boolean),
    },
    plans: plans.map((pl) => ({
      id: pl.id,
      label: `${pl.service.name} – ${pl.name}`,
      priceMin: Number(pl.priceMin),
      priceMax: Number(pl.priceMax),
      oneTime: pl.productType === 'ONE_TIME',
    })),
  })
}

const Body = z.object({
  companyName: z.string().trim().min(2).max(200),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  email: z.string().trim().email(),
  phone: z.string().trim().max(40).nullable().optional(),
  projectName: z.string().trim().min(2).max(200),
  projectDescription: z.string().max(5000).nullable().optional(),
  startDate: z.string().min(8),
  milestones: z.array(z.object({ name: z.string().trim().min(1).max(200), weeks: z.number().int().min(0).max(104) })).max(20),
  totalPrice: z.number().min(0).max(10_000_000),
  depositPercent: z.number().min(0).max(100),
  planId: z.string().nullable().optional(),
  sendWelcome: z.boolean().default(true),
})

export async function POST(req: NextRequest, { params }: Ctx) {
  const auth = await guard()
  if (!auth.ok) return auth.response
  const { id } = await params
  const parsed = Body.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0]?.message ?? 'Please check the form.' }, { status: 400 })
  }
  const d = parsed.data
  const start = new Date(d.startDate)
  if (isNaN(start.getTime())) return NextResponse.json({ error: 'Pick a valid start date.' }, { status: 400 })

  try {
    const r = await convertProspect(id, { ...d, startDate: start, managerId: auth.session.id })
    await recordAudit(auditContextFromSession(auth.session, req), {
      action: 'create',
      entityType: 'ProspectConversion',
      entityId: id,
      newValues: { companyId: r.company.id, projectId: r.project.id, invoiceId: r.invoice?.id ?? null, emailed: r.emailed },
    })
    return NextResponse.json({
      companyId: r.company.id,
      projectId: r.project.id,
      invoiceId: r.invoice?.id ?? null,
      emailed: r.emailed,
      existingUser: r.existingUser,
    })
  } catch (e) {
    if (e instanceof ConvertError) return NextResponse.json({ error: e.message }, { status: 409 })
    console.error('[convert] failed', e)
    return NextResponse.json({ error: 'Could not convert this lead. Nothing was created.' }, { status: 500 })
  }
}
