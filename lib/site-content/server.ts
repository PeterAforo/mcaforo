import 'server-only'
import { unstable_cache as cache } from 'next/cache'
import { prisma } from '@/lib/db'
import { siteConfig } from '@/lib/config/site'
import {
  DEFAULTS,
  mergeContent,
  type ContactDetails,
  type SiteContent,
  type SiteContentPage,
} from './schema'

/**
 * Storage for site content, using the existing CMS tables (no schema change):
 *
 *   Page        slug "__site-content", status DRAFT (never public, hidden in
 *               the admin Pages list)
 *   PageSection one row per site page: key = page key ("home", "about"...),
 *               dataJson = that page's saved values, blockType = null so the
 *               /p/[slug] block renderer ignores it
 */
export const SITE_CONTENT_SLUG = '__site-content'
export const SITE_CONTENT_TAG = 'site-content'

async function readStored(): Promise<Record<string, unknown>> {
  try {
    const page = await prisma.page.findUnique({
      where: { slug: SITE_CONTENT_SLUG },
      select: { sections: { select: { key: true, dataJson: true } } },
    })
    const out: Record<string, unknown> = {}
    for (const s of page?.sections ?? []) {
      if (s.key) out[s.key] = s.dataJson
    }
    return out
  } catch (err) {
    console.error('[site-content] read failed, using defaults', err)
    return {}
  }
}

const getStored = cache(readStored, ['site-content-v1'], {
  tags: [SITE_CONTENT_TAG],
  revalidate: 300,
})

/** All site content, saved values merged over the defaults. */
export async function getSiteContent(): Promise<SiteContent> {
  return mergeContent(DEFAULTS, await getStored())
}

/** Uncached read of one page's saved values (for the admin editor). */
export async function readSitePage(page: SiteContentPage) {
  const stored = await readStored()
  return {
    stored: (stored[page] ?? null) as unknown,
    merged: mergeContent(DEFAULTS[page], stored[page]),
  }
}

export async function saveSitePage(page: SiteContentPage, data: unknown) {
  const container = await prisma.page.upsert({
    where: { slug: SITE_CONTENT_SLUG },
    update: {},
    create: {
      slug: SITE_CONTENT_SLUG,
      title: 'Site content (edited in Admin > Page text & images)',
      content: '',
      status: 'DRAFT',
    },
  })
  const existing = await prisma.pageSection.findFirst({
    where: { pageId: container.id, key: page },
    select: { id: true },
  })
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const json = data as any
  if (existing) {
    await prisma.pageSection.update({ where: { id: existing.id }, data: { dataJson: json } })
  } else {
    await prisma.pageSection.create({
      data: { pageId: container.id, key: page, title: page, dataJson: json, blockType: null },
    })
  }
}

const getSettings = cache(
  async () => {
    try {
      return await prisma.siteSettings.findUnique({ where: { id: 'singleton' } })
    } catch {
      return null
    }
  },
  ['site-content-settings'],
  { tags: ['site-settings'], revalidate: 300 }
)

/** Phone, email, address and WhatsApp link from Site settings. */
export async function getContactDetails(): Promise<ContactDetails> {
  const s = await getSettings()
  const socials = (s?.socials ?? {}) as Record<string, string | undefined>
  return {
    phone: s?.contactPhone || siteConfig.contact.phone,
    email: s?.contactEmail || siteConfig.contact.email,
    address: s?.address || siteConfig.contact.address,
    whatsapp: socials.whatsapp || siteConfig.contact.whatsapp,
  }
}
