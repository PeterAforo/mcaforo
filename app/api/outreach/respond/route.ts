import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { rateLimit } from '@/lib/cms/rate-limit'
import { recordResponse } from '@/lib/outreach/engine'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const Body = z.object({
  token: z.string().min(6).max(64),
  action: z.enum(['interested', 'callback', 'not_now', 'unsubscribe']),
  note: z.string().max(1000).optional(),
})

/** Public: a lead's choice on the /r/<token> page. Requires a POST, so email link scanners can't trigger it. */
export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (!rateLimit(`outreach-respond:${ip}`, 20, 10 * 60 * 1000).ok) {
    return NextResponse.json({ error: 'Too many requests. Please try again shortly.' }, { status: 429 })
  }
  const parsed = Body.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  const { token, action, note } = parsed.data
  const r = await recordResponse(token, action, note?.trim() || undefined)
  if (!r) return NextResponse.json({ error: 'This link has expired or is not valid.' }, { status: 404 })
  return NextResponse.json({ ok: true })
}
