import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { requireCan } from '@/lib/admin-auth'
import { draftSequence, DEFAULT_DELAYS } from '@/lib/outreach/ai-draft'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const Body = z.object({
  service: z.string().min(1).max(120),
  businessType: z.string().max(80).nullable().optional(),
  location: z.string().max(120).nullable().optional(),
  tone: z.string().max(80).nullable().optional(),
  extra: z.string().max(1000).nullable().optional(),
})

export async function POST(req: NextRequest) {
  const auth = await requireCan('leads.manage', 'Lead')
  if (!auth.ok) return auth.response
  const parsed = Body.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ error: 'Choose what to offer first.' }, { status: 400 })
  const { steps, source } = await draftSequence(parsed.data)
  return NextResponse.json({ steps: steps.map((s, i) => ({ ...s, delayDays: DEFAULT_DELAYS[i] ?? 4 })), source })
}
