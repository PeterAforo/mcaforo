import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireCan } from '@/lib/admin-auth'
import { maskConfig, mergeMaskedConfig, encryptConfig, decryptConfig } from '@/lib/integrations'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireCan('integrations.manage', 'Integration')
  if (!auth.ok) return auth.response
  const { id } = await params
  const provider = await prisma.integrationProvider.findUnique({ where: { id } })
  if (!provider) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({
    provider: { ...provider, config: maskConfig(decryptConfig((provider.config ?? {}) as Record<string, unknown>)) },
  })
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireCan('integrations.manage', 'Integration')
  if (!auth.ok) return auth.response
  const { id } = await params
  const body = await req.json()
  const allowed: Record<string, unknown> = {}
  if (body.name !== undefined) allowed.name = body.name
  if (body.description !== undefined) allowed.description = body.description
  if (body.config !== undefined) {
    const existing = await prisma.integrationProvider.findUnique({ where: { id }, select: { config: true } })
    const merged = mergeMaskedConfig(
      (existing?.config ?? {}) as Record<string, unknown>,
      (body.config ?? {}) as Record<string, unknown>
    )
    // Encrypt any plaintext secrets (new values or legacy unencrypted rows);
    // already-encrypted enc:v1 values pass through untouched.
    allowed.config = encryptConfig(merged)
  }
  if (body.testMode !== undefined) allowed.testMode = body.testMode
  const provider = await prisma.integrationProvider.update({ where: { id }, data: allowed })
  return NextResponse.json({
    provider: { ...provider, config: maskConfig(decryptConfig((provider.config ?? {}) as Record<string, unknown>)) },
  })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireCan('integrations.manage', 'Integration')
  if (!auth.ok) return auth.response
  const { id } = await params
  await prisma.integrationProvider.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
