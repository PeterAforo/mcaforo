import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { rateLimit, clientIp, rateLimitHeaders } from '@/lib/cms/rate-limit'

const OK = { message: 'Message received successfully' }

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  company: z.string().optional(),
  service: z.string().optional(),
  message: z.string().min(10, 'Message must be at least 10 characters'),
  // Honeypot: real users never see/fill this
  website: z.string().optional(),
  // Client-side form render timestamp (ms epoch)
  formLoadedAt: z.number().optional(),
  // Cloudflare Turnstile token (only required when configured)
  'cf-turnstile-response': z.string().optional(),
})

/** Silently accept-and-drop spam so bots think they succeeded. */
function dropSpam() {
  return NextResponse.json(OK, { status: 200 })
}

/**
 * Heuristic spam checks tuned against the bot patterns observed in prod:
 * digit-only/token messages, dot-tricked Gmail locals, single-token gibberish names.
 */
function looksLikeSpam(data: {
  name: string
  email: string
  message: string
}): boolean {
  const { name, email, message } = data
  const msg = message.trim()

  // Message must contain a space and at least one letter — kills "4252040128" and random tokens
  if (!/\s/.test(msg) || !/[a-zA-Z]/.test(msg)) return true
  if (msg.length < 15) return true

  // Gmail-style dot trick: local part with 4+ dots (e.g. "e.g.i.v.iho.k.uf.61")
  const local = email.split('@')[0] ?? ''
  if ((local.match(/\./g) ?? []).length >= 4) return true

  // Gibberish name: single token longer than 15 chars (random-case strings)
  if (!/\s/.test(name.trim()) && name.trim().length > 15) return true

  return false
}

async function verifyTurnstile(token: string | undefined, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return true // not configured — skip
  if (!token) return false
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
    })
    const json = (await res.json()) as { success?: boolean }
    return json.success === true
  } catch {
    return false
  }
}

export async function POST(request: NextRequest) {
  try {
    // Per-IP throttle (first line of defence; in-memory, best-effort on serverless)
    const ip = clientIp(request)
    const rl = rateLimit(`contact:${ip}`, 5, 10 * 60 * 1000)
    if (!rl.ok) {
      return NextResponse.json(
        { error: 'Too many submissions. Please try again later.' },
        { status: 429, headers: rateLimitHeaders(rl) }
      )
    }

    const body = await request.json()
    const data = contactSchema.parse(body)

    // Honeypot tripped → pretend success, store nothing
    if (data.website && data.website.trim().length > 0) return dropSpam()

    // Too-fast submission (< 3s on page) → bot
    if (
      typeof data.formLoadedAt === 'number' &&
      Date.now() - data.formLoadedAt < 3000
    ) {
      return dropSpam()
    }

    // Captcha (only enforced when TURNSTILE_SECRET_KEY is set)
    if (!(await verifyTurnstile(data['cf-turnstile-response'], ip))) {
      return NextResponse.json(
        { error: 'Verification failed. Please try again.' },
        { status: 403 }
      )
    }

    if (looksLikeSpam(data)) return dropSpam()

    // Per-email burst limit backed by DB (survives serverless cold starts)
    const recentFromEmail = await prisma.contactSubmission.count({
      where: {
        email: data.email.toLowerCase(),
        createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) },
      },
    })
    if (recentFromEmail >= 3) return dropSpam()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (prisma as any).contactSubmission.create({
      data: {
        name: data.name,
        email: data.email.toLowerCase(),
        phone: data.phone ?? null,
        company: data.company ?? null,
        service: data.service ?? null,
        message: data.message,
        ipAddress:
          request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
          request.headers.get('x-real-ip') ??
          null,
        userAgent: request.headers.get('user-agent') ?? null,
      },
    })

    return NextResponse.json(OK, { status: 200 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Contact form error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
