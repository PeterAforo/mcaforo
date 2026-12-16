import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import type { Prisma } from '@prisma/client'
import { requireCan } from '@/lib/admin-auth'
import { maskConfig, encryptConfig, decryptConfig } from '@/lib/integrations'

const CATALOG = [
  {
    category: 'OTHER' as const,
    provider: 'whatsapp',
    name: 'WhatsApp Business',
    description: 'Client updates on WhatsApp (Meta Cloud API, approved templates, opted-in clients only)',
    config: {
      accessToken: '',
      phoneNumberId: '',
      templateLanguage: 'en',
      templateInvoiceReminder: '',
      templatePaymentReceived: '',
      templateMilestoneCompleted: '',
    },
  },
]

export async function GET() {
  const auth = await requireCan('integrations.manage', 'Integration')
  if (!auth.ok) return auth.response
  // Make sure newer built-in providers appear even if the seed script hasn't been re-run.
  for (const c of CATALOG) {
    await prisma.integrationProvider.upsert({
      where: { category_provider: { category: c.category, provider: c.provider } },
      update: {},
      create: { ...c, config: c.config as Prisma.InputJsonValue, isActive: false },
    })
  }
  const providers = await prisma.integrationProvider.findMany({
    orderBy: [{ category: 'asc' }, { name: 'asc' }],
  })
  return NextResponse.json({
    providers: providers.map((p) => ({
      ...p,
      config: maskConfig(decryptConfig((p.config ?? {}) as Record<string, unknown>)),
    })),
  })
}

export async function POST(request: NextRequest) {
  const auth = await requireCan('integrations.manage', 'Integration')
  if (!auth.ok) return auth.response
  try {
    const body = await request.json()
    const provider = await prisma.integrationProvider.create({
      data: {
        category: body.category,
        provider: body.provider,
        name: body.name,
        description: body.description || null,
        config: encryptConfig((body.config ?? {}) as Record<string, unknown>) as Prisma.InputJsonValue,
        isActive: body.isActive ?? false,
        testMode: body.testMode ?? true,
      },
    })
    return NextResponse.json({ provider }, { status: 201 })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create provider'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
