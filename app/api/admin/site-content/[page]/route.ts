import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath, revalidateTag } from 'next/cache'

import { requireCan } from '@/lib/admin-auth'
import { can } from '@/lib/auth/permissions'
import { recordAudit, auditContextFromSession } from '@/lib/cms/audit'
import { DEFAULTS, getPageDef, type SiteContentPage } from '@/lib/site-content/schema'
import { readSitePage, saveSitePage, SITE_CONTENT_TAG } from '@/lib/site-content/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Ctx = { params: Promise<{ page: string }> }

const MAX_BYTES = 256 * 1024

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

export async function GET(_req: NextRequest, { params }: Ctx) {
  const auth = await requireCan('content.read', 'Page')
  if (!auth.ok) return auth.response
  if (!can(auth.session, 'content.read', 'Page')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const { page } = await params
  if (!getPageDef(page)) return NextResponse.json({ error: 'Unknown page' }, { status: 404 })
  const key = page as SiteContentPage
  const { stored, merged } = await readSitePage(key)
  return NextResponse.json({ page: key, content: merged, saved: stored !== null, defaults: DEFAULTS[key] })
}

export async function PUT(req: NextRequest, { params }: Ctx) {
  const auth = await requireCan('content.update', 'Page')
  if (!auth.ok) return auth.response
  if (!can(auth.session, 'content.update', 'Page')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const { page } = await params
  if (!getPageDef(page)) return NextResponse.json({ error: 'Unknown page' }, { status: 404 })
  const key = page as SiteContentPage

  const raw = await req.text()
  if (raw.length > MAX_BYTES) {
    return NextResponse.json({ error: 'Too much content in one save' }, { status: 413 })
  }
  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }
  const content = isPlainObject(body) && isPlainObject(body.content) ? body.content : null
  if (!content) return NextResponse.json({ error: 'Expected { content: {...} }' }, { status: 400 })

  // Keep only the sections this page defines.
  const allowed = Object.keys(DEFAULTS[key])
  const clean: Record<string, unknown> = {}
  for (const section of allowed) {
    if (isPlainObject(content[section])) clean[section] = content[section]
  }

  const before = await readSitePage(key)
  await saveSitePage(key, clean)

  revalidateTag(SITE_CONTENT_TAG, 'default')
  revalidatePath('/', 'layout')

  await recordAudit(auditContextFromSession(auth.session, { headers: req.headers }), {
    action: 'update',
    entityType: 'SiteContent',
    entityId: key,
    oldValues: before.stored ?? undefined,
    newValues: clean,
  })

  const { merged } = await readSitePage(key)
  return NextResponse.json({ page: key, content: merged, saved: true })
}
