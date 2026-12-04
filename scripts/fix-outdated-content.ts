/**
 * Replace outdated CMS wording that the redesign no longer matches.
 * These rows are shown on the live site, so this is a visible change.
 *
 *   npx tsx scripts/fix-outdated-content.ts            # dry run
 *   npx tsx scripts/fix-outdated-content.ts --apply    # writes
 *
 * Only touches a row while it still has the old wording, so it never
 * overwrites something edited in the admin since. Nothing is deleted.
 */
import { PrismaClient } from '@prisma/client'

const apply = process.argv.includes('--apply')
const prisma = new PrismaClient()
const log = (m: string) => console.log(`${apply ? '' : '[dry run] '}${m}`)

async function main() {
  // About page figures: "Uptime SLA 99.9%" is a hosting claim, not a fit for the
  // studio. The redesign's fallback used "Sectors we serve: 4" in its place.
  const uptime = await prisma.stat.findFirst({ where: { label: 'Uptime SLA', value: '99.9' } })
  if (uptime) {
    log('stats: "Uptime SLA 99.9%" -> "Sectors we serve 4"')
    if (apply) {
      await prisma.stat.update({
        where: { id: uptime.id },
        data: { label: 'Sectors we serve', value: '4', suffix: null },
      })
    }
  }

  // About page values: the redesign's promises in place of generic ones.
  const values = [
    { from: 'Client-Focused', title: 'Client-focused', description: 'We listen first, then build what you actually need.', icon: 'Users' },
    { from: 'Excellence', title: 'Clear pricing', description: 'Quotes in cedis, agreed before we start. No surprises.', icon: 'Receipt' },
    { from: 'Innovation', title: 'Real support', description: 'Reach us on WhatsApp or phone, and we answer.', icon: 'MessageCircle' },
    { from: 'Integrity', title: 'Built to last', description: 'Reliable systems with training, so your team is confident.', icon: 'Shield' },
  ]
  for (const v of values) {
    const row = await prisma.value.findFirst({ where: { title: v.from } })
    if (!row) continue
    log(`values: "${v.from}" -> "${v.title}"`)
    if (apply) {
      await prisma.value.update({
        where: { id: row.id },
        data: { title: v.title, description: v.description, icon: v.icon },
      })
    }
  }

  // Products: drop the "AI-powered" / "intelligent automation" wording.
  const products = [
    {
      slug: 'school-management',
      old: 'AI-powered automation',
      description: 'Admissions, fees, results, attendance and parent portals, all in one simple system your staff will actually use.',
    },
    {
      slug: 'hospital-management',
      old: 'intelligent automation',
      description: 'Patient records, appointments, billing and pharmacy management for hospitals and clinics.',
    },
  ]
  for (const p of products) {
    const row = await prisma.marketingProduct.findUnique({ where: { slug: p.slug } })
    if (!row || !row.description.includes(p.old)) continue
    log(`products: "${row.title}" description -> "${p.description}"`)
    if (apply) {
      await prisma.marketingProduct.update({ where: { id: row.id }, data: { description: p.description } })
    }
  }
  console.log(apply ? 'Done.' : 'Dry run done. Add --apply to write.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
