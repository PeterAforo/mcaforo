import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { getChannels, setChannels } from '@/lib/client-notify/channels'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const user = await prisma.user.findUnique({ where: { id: session.id }, select: { phone: true } })
  return NextResponse.json({ channels: await getChannels(session.id), phone: user?.phone ?? null })
}

const Body = z.object({
  email: z.boolean().optional(),
  sms: z.boolean().optional(),
  whatsapp: z.boolean().optional(),
  phone: z.string().trim().max(40).optional(),
})

export async function PUT(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const parsed = Body.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  const { phone, ...channels } = parsed.data
  if (phone !== undefined) {
    const clean = phone.replace(/[^\d+ ]/g, '').trim()
    await prisma.user.update({ where: { id: session.id }, data: { phone: clean || null } })
  }
  // Opting in to WhatsApp is recorded with a timestamp (updatedAt on the preference row).
  await setChannels(session.id, channels)
  return NextResponse.json({ channels: await getChannels(session.id) })
}
