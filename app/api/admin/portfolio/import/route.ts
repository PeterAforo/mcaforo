import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { prisma } from '@/lib/db'
import { requireCan } from '@/lib/admin-auth'
import { uploadMedia } from '@/lib/media/upload'
import { scanSite, SiteScanError } from '@/lib/portfolio/site-scan'
import { captureScreenshot } from '@/lib/portfolio/screenshot'
import { writeCardCopy } from '@/lib/portfolio/ai-copy'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const Body = z.object({ url: z.string().min(3).max(500) })

function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70) || 'project'
}

async function uniqueSlug(base: string): Promise<string> {
  let slug = base
  for (let i = 2; i < 50; i++) {
    const hit = await prisma.portfolio.findUnique({ where: { slug }, select: { id: true } })
    if (!hit) return slug
    slug = `${base}-${i}`
  }
  return `${base}-${Date.now().toString(36)}`
}

/** Strip "www." and trailing slash so we can spot a site that's already listed. */
function siteKey(u: string): string {
  try {
    const x = new URL(u)
    return x.hostname.replace(/^www\./, '').toLowerCase() + x.pathname.replace(/\/+$/, '')
  } catch {
    return u
  }
}

/**
 * POST /api/admin/portfolio/import  { url }
 *
 * Scans a website McAforo built and returns a ready-to-review Portfolio draft
 * (nothing is saved to Portfolio here; the admin reviews it and saves through
 * /api/admin/content/portfolio). The screenshot is stored in the Media library.
 */
export async function POST(req: NextRequest) {
  const auth = await requireCan('content.create', 'Portfolio')
  if (!auth.ok) return auth.response

  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Enter a website address.' }, { status: 400 })

  let scan
  try {
    scan = await scanSite(parsed.data.url)
  } catch (err) {
    const message = err instanceof SiteScanError ? err.message : "We couldn't read that site."
    if (!(err instanceof SiteScanError)) console.error('[portfolio/import] scan', err)
    return NextResponse.json({ error: message }, { status: 422 })
  }

  const warnings: string[] = []

  // Screenshot and copywriting run side by side to stay inside the time limit.
  const [shot, { copy, source }] = await Promise.all([
    captureScreenshot(scan.finalUrl, scan.ogImage, 45_000),
    writeCardCopy(scan),
  ])

  let heroImage: string | null = null
  let screenshotSource: string | null = null
  if (shot) {
    screenshotSource = shot.source
    if (shot.source === 'og-image') warnings.push("We couldn't take a live screenshot, so we used the site's own preview image. You can swap it before publishing.")
    try {
      const ext = shot.mimeType === 'image/png' ? 'png' : shot.mimeType === 'image/webp' ? 'webp' : 'jpg'
      const { media } = await uploadMedia({
        buffer: shot.buffer,
        originalName: `${slugify(copy.client)}-website.${ext}`,
        mimeType: shot.mimeType,
        uploadedById: auth.session.id,
        altText: `${copy.client} website`,
        caption: scan.finalUrl,
      })
      const v = (media.variants ?? {}) as { lg?: { url: string }; md?: { url: string }; original?: { url: string } }
      heroImage = v.lg?.url ?? v.md?.url ?? v.original?.url ?? null
    } catch (err) {
      console.error('[portfolio/import] media upload', err)
      if (shot.remoteUrl) {
        heroImage = shot.remoteUrl
        warnings.push("The screenshot couldn't be saved to the Media library, so it links to the screenshot service's copy. Upload your own image before publishing if you can.")
      } else {
        warnings.push("The screenshot couldn't be saved. Add an image before publishing.")
      }
    }
  } else {
    warnings.push("We couldn't capture a screenshot of this site. Add an image before publishing.")
  }

  if (source === 'rules') {
    // Only mention it if AI could help: the copy is still usable.
    warnings.push('Text was written from the page itself. Check the wording before publishing (add an OpenAI key in Integrations for better drafts).')
  }

  // Already on the Projects page?
  let duplicate: { id: string; title: string; status: string } | null = null
  try {
    const key = siteKey(scan.finalUrl)
    const existing = await prisma.portfolio.findMany({ select: { id: true, title: true, status: true, results: true } })
    const hit = existing.find((p) => {
      const url = (p.results as { url?: unknown } | null)?.url
      return typeof url === 'string' && siteKey(url) === key
    })
    if (hit) duplicate = { id: hit.id, title: hit.title, status: hit.status }
  } catch {
    /* non-fatal */
  }

  const slug = await uniqueSlug(slugify(copy.client))

  return NextResponse.json({
    draft: {
      slug,
      client: copy.client,
      title: copy.title,
      description: copy.description,
      heroImage,
      year: scan.suggested.year,
      url: scan.finalUrl,
      icon: copy.icon,
      tags: copy.tags,
      highlights: copy.highlights,
      service: scan.suggested.service,
    },
    scan: {
      finalUrl: scan.finalUrl,
      pageTitle: scan.pageTitle,
      metaDescription: scan.metaDescription,
      industry: scan.industry.label,
      tech: scan.tech,
      payments: scan.payments,
      features: scan.features,
      favicon: scan.favicon,
    },
    screenshotSource,
    copySource: source,
    duplicate,
    warnings,
  })
}
