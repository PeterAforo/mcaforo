/**
 * Seed the editable site content with the wording and photos the site uses
 * today, so moving it into the CMS changes nothing visible.
 *
 *   npx tsx scripts/seed-site-content.ts            # dry run: prints what it would do
 *   npx tsx scripts/seed-site-content.ts --apply    # writes
 *
 * Safe to run more than once. It only adds what is missing and never
 * overwrites text someone has already edited in the admin:
 *   - Site content: one saved block per page (home, about, ...), only if absent
 *   - Site settings: WhatsApp link, only if absent
 *   - Process steps: adds the four home-page steps if they are not there, and
 *     switches the six older steps off (isActive = false, nothing deleted)
 *   - Portfolio: fills photo, description, tags and results on the sample
 *     projects that have no photo yet, and adds the two that are missing
 *
 * No tables or columns are created or changed.
 */
import { PrismaClient, Prisma } from '@prisma/client'
import {
  DEFAULTS,
  DEFAULT_PROCESS_STEPS,
  DEFAULT_PROJECTS,
  type SiteContentPage,
} from '../lib/site-content/schema'
import { siteConfig } from '../lib/config/site'

const SITE_CONTENT_SLUG = '__site-content'
const apply = process.argv.includes('--apply')
const prisma = new PrismaClient()

function log(msg: string) {
  console.log(`${apply ? '' : '[dry run] '}${msg}`)
}

async function seedSiteContent() {
  let container = await prisma.page.findUnique({ where: { slug: SITE_CONTENT_SLUG } })
  if (!container) {
    log(`create hidden page "${SITE_CONTENT_SLUG}" (DRAFT) to hold site content`)
    if (apply) {
      container = await prisma.page.create({
        data: {
          slug: SITE_CONTENT_SLUG,
          title: 'Site content (edited in Admin > Page text & images)',
          content: '',
          status: 'DRAFT',
        },
      })
    }
  }
  for (const key of Object.keys(DEFAULTS) as SiteContentPage[]) {
    const existing = container
      ? await prisma.pageSection.findFirst({ where: { pageId: container.id, key } })
      : null
    if (existing) {
      log(`site content "${key}": already saved, left as is`)
      continue
    }
    log(`site content "${key}": save current wording`)
    if (apply && container) {
      await prisma.pageSection.create({
        data: {
          pageId: container.id,
          key,
          title: key,
          blockType: null,
          dataJson: DEFAULTS[key] as unknown as Prisma.InputJsonValue,
        },
      })
    }
  }
}

async function seedWhatsapp() {
  const s = await prisma.siteSettings.findUnique({ where: { id: 'singleton' } })
  const socials = (s?.socials ?? {}) as Record<string, string>
  if (socials.whatsapp) {
    log('site settings: WhatsApp link already set')
    return
  }
  log(`site settings: set WhatsApp link to ${siteConfig.contact.whatsapp}`)
  if (apply) {
    await prisma.siteSettings.upsert({
      where: { id: 'singleton' },
      update: { socials: { ...socials, whatsapp: siteConfig.contact.whatsapp } },
      create: { id: 'singleton', socials: { whatsapp: siteConfig.contact.whatsapp } },
    })
  }
}

async function seedProcessSteps() {
  const all = await prisma.processStep.findMany()
  const wanted = new Set(DEFAULT_PROCESS_STEPS.map((s) => s.title))
  const present = all.filter((s) => wanted.has(s.title))
  if (present.length > 0) {
    log(`process steps: home steps already present (${present.length}), left as is`)
    return
  }
  const old = all.filter((s) => s.isActive)
  log(`process steps: switch off ${old.length} older steps (${old.map((s) => s.title).join(', ') || 'none'})`)
  log(`process steps: add ${DEFAULT_PROCESS_STEPS.map((s) => s.title).join(', ')}`)
  if (!apply) return
  await prisma.$transaction([
    prisma.processStep.updateMany({ where: { id: { in: old.map((s) => s.id) } }, data: { isActive: false } }),
    ...DEFAULT_PROCESS_STEPS.map((s, i) =>
      prisma.processStep.create({
        data: { step: i + 1, order: i + 1, title: s.title, description: s.description, icon: 'Check', isActive: true },
      })
    ),
  ])
}

async function seedPortfolio() {
  for (const [i, p] of DEFAULT_PROJECTS.entries()) {
    const results = { icon: p.icon, tags: p.tags, highlights: p.highlights }
    const existing = await prisma.portfolio.findUnique({ where: { slug: p.slug } })
    if (!existing) {
      log(`portfolio: add "${p.title}" (sample project)`)
      if (apply) {
        await prisma.portfolio.create({
          data: {
            slug: p.slug,
            client: p.client,
            title: p.title,
            description: p.description,
            heroImage: p.heroImage,
            results,
            order: i + 1,
            isActive: true,
            status: 'PUBLISHED',
          },
        })
      }
      continue
    }
    if (existing.heroImage) {
      log(`portfolio: "${existing.title}" already has a photo, left as is`)
      continue
    }
    log(`portfolio: fill photo, description, tags and results for "${existing.title}"`)
    if (apply) {
      await prisma.portfolio.update({
        where: { id: existing.id },
        data: {
          description: p.description,
          heroImage: p.heroImage,
          results: existing.results === null ? results : undefined,
          order: i + 1,
        },
      })
    }
  }
}

async function main() {
  console.log(apply ? 'Seeding site content…' : 'Dry run. Add --apply to write.')
  await seedSiteContent()
  await seedWhatsapp()
  await seedProcessSteps()
  await seedPortfolio()
  console.log('Done.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
