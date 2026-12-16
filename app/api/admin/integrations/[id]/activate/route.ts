import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireCan } from '@/lib/admin-auth'

// Activating a payment/SMS/email provider deactivates the others in its category
// (one gateway at a time). "Other" providers (OpenAI, Google Places,
// WhatsApp…) are separate services, so they can all be active together.
export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireCan('integrations.manage', 'Integration')
  if (!auth.ok) return auth.response
  const { id } = await params
  const target = await prisma.integrationProvider.findUnique({ where: { id } })
  if (!target) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const exclusive = target.category !== 'OTHER'
  await prisma.$transaction([
    prisma.integrationProvider.updateMany({
      where: exclusive ? { category: target.category, NOT: { id } } : { id: '__none__' },
      data: { isActive: false, isDefault: false },
    }),
    prisma.integrationProvider.update({
      where: { id },
      data: { isActive: true, isDefault: true },
    }),
  ])

  const updated = await prisma.integrationProvider.findUnique({ where: { id } })
  return NextResponse.json({ provider: updated })
}
