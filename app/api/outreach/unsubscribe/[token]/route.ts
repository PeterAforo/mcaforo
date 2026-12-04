import { NextRequest, NextResponse } from 'next/server'
import { recordResponse } from '@/lib/outreach/engine'
import { outreachConfig } from '@/lib/outreach/config'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Ctx = { params: Promise<{ token: string }> }

/** RFC 8058 one-click unsubscribe (mail apps POST here from the List-Unsubscribe header). */
export async function POST(_req: NextRequest, { params }: Ctx) {
  const { token } = await params
  await recordResponse(token, 'unsubscribe')
  return new NextResponse('You have been unsubscribed.', { status: 200 })
}

/** A person opening the link in a browser gets the confirmation page instead. */
export async function GET(_req: NextRequest, { params }: Ctx) {
  const { token } = await params
  return NextResponse.redirect(`${outreachConfig().siteUrl}/r/${encodeURIComponent(token)}?a=unsubscribe`, 303)
}
