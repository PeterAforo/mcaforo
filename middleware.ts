import { NextRequest, NextResponse } from 'next/server'

/**
 * Sprint 9: redirect resolution middleware.
 *
 * This runs on every request. To avoid hitting Prisma from the edge we keep
 * it minimal: the redirect table is queried via a Node-runtime fetch to our
 * own `/api/internal/redirects-map` endpoint, which is cached with
 * `revalidateTag('redirects')`.
 *
 * In production, a Redis-backed map would be better — this is a safe
 * default that performs well under normal traffic.
 */

async function lookupRedirect(origin: string, source: string): Promise<{ destination: string; statusCode: number } | null> {
  try {
    const res = await fetch(`${origin}/api/internal/redirects-map`, {
      next: { tags: ['redirects'], revalidate: 3600 },
    })
    if (!res.ok) return null
    const map = (await res.json()) as Record<string, { destination: string; statusCode: number }>
    return map[source] ?? null
  } catch {
    return null
  }
}

// Simple in-memory rate limiter for API routes (per IP, per minute)
const rateLimitMap = new Map<string, { count: number; reset: number }>()
const RATE_LIMIT = 60 // requests per window
const RATE_WINDOW = 60_000 // 1 minute

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const entry = rateLimitMap.get(ip)
  if (!entry || now > entry.reset) {
    rateLimitMap.set(ip, { count: 1, reset: now + RATE_WINDOW })
    return true
  }
  entry.count++
  return entry.count <= RATE_LIMIT
}

function addSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  response.headers.set(
    'Strict-Transport-Security',
    'max-age=31536000; includeSubDomains; preload'
  )
  return response
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl

  // Apply rate limiting to API routes
  if (pathname.startsWith('/api')) {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || req.headers.get('x-real-ip') || 'unknown'
    if (!checkRateLimit(ip)) {
      return new NextResponse(
        JSON.stringify({ error: 'Too many requests. Please try again later.' }),
        { status: 429, headers: { 'Content-Type': 'application/json', 'Retry-After': '60' } }
      )
    }
    const response = NextResponse.next()
    return addSecurityHeaders(response)
  }

  // Skip internal & static
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/uploads') ||
    pathname.includes('.')
  ) {
    return NextResponse.next()
  }

  const origin = req.nextUrl.origin
  const redirect = await lookupRedirect(origin, pathname)
  if (redirect) {
    const url = new URL(redirect.destination, origin)
    if (search) url.search = search
    return NextResponse.redirect(url, { status: redirect.statusCode })
  }

  const response = NextResponse.next()
  return addSecurityHeaders(response)
}

export const config = {
  matcher: ['/((?!_next|uploads|favicon.ico).*)'],
}
