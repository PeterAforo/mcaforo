/**
 * Swap the site's photos for tech-company ones (young African professionals,
 * developers, laptops, modern offices) in place of the earlier classroom /
 * charity-style shots. These rows are shown on the live site.
 *
 *   npx tsx scripts/update-site-images.ts            # dry run, shows changes
 *   npx tsx scripts/update-site-images.ts --apply    # backs up, then writes
 *
 * A photo is only replaced while it is still the old picture, so anything
 * changed in Admin > Page text & images since is left alone. The new photo,
 * its description and focus point are taken from the code defaults in
 * lib/site-content/schema.ts. Nothing is deleted.
 */
import { mkdirSync, writeFileSync } from 'fs'
import { join } from 'path'
import { PrismaClient, Prisma } from '@prisma/client'
import { DEFAULTS, DEFAULT_PROJECTS } from '../lib/site-content/schema'

const apply = process.argv.includes('--apply')
const prisma = new PrismaClient()
const log = (m: string) => console.log(`${apply ? '' : '[dry run] '}${m}`)

type Path = (string | number)[]
/** Site content photos: where they live, and the old photo id there. */
const PHOTOS: { page: string; path: Path; old: string; siblings: string[] }[] = [
  { page: 'home', path: ['hero', 'slides', 0, 'image'], old: '1627423896085-e3e694d88e40', siblings: ['alt', 'focus'] },
  { page: 'home', path: ['hero', 'slides', 1, 'image'], old: '1536064479547-7ee40b74b807', siblings: ['alt', 'focus'] },
  { page: 'home', path: ['hero', 'slides', 2, 'image'], old: '1620829813573-7c9e1877706f', siblings: ['alt', 'focus'] },
  { page: 'home', path: ['hero', 'slides', 3, 'image'], old: '1584012961505-507d844cc8a0', siblings: ['alt', 'focus'] },
  { page: 'home', path: ['offerings', 'featureImage'], old: '1632215861513-130b66fe97f4', siblings: ['featureImageAlt'] },
  { page: 'home', path: ['why', 'image1'], old: '1584012961505-507d844cc8a0', siblings: ['image1Alt'] },
  { page: 'home', path: ['why', 'image2'], old: '1744809448493-448812255e4d', siblings: ['image2Alt'] },
  { page: 'home', path: ['why', 'image3'], old: '1620829813573-7c9e1877706f', siblings: ['image3Alt'] },
  { page: 'home', path: ['cta', 'image'], old: '1531482615713-2afd69097998', siblings: ['imageAlt'] },
  { page: 'about', path: ['hero', 'image'], old: '1584012961505-507d844cc8a0', siblings: ['imageAlt', 'imageFocus'] },
  { page: 'auth', path: ['login', 'image'], old: '1627423896085-e3e694d88e40', siblings: ['imageAlt', 'imageFocus'] },
  { page: 'auth', path: ['signup', 'image'], old: '1584012961505-507d844cc8a0', siblings: ['imageAlt', 'imageFocus'] },
  { page: 'auth', path: ['forgot', 'image'], old: '1744809448493-448812255e4d', siblings: ['imageAlt', 'imageFocus'] },
  { page: 'auth', path: ['reset', 'image'], old: '1744809448493-448812255e4d', siblings: ['imageAlt', 'imageFocus'] },
]

/** Sample projects whose photo changes: slug -> old photo id. */
const PROJECT_PHOTOS: Record<string, string> = {
  'farmconnect-mobile': '1574943320219-553eb213f72d',
  'edufirst-lms': '1744809482817-9a9d4fc280af',
  'tema-logistics-tracking': '1494412574643-ff11b0a5c1c3',
  'grace-church-platform': '1438232992991-995b7058bbb3',
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function get(obj: any, path: Path) {
  return path.reduce((o, k) => (o == null ? undefined : o[k]), obj)
}

async function main() {
  const page = await prisma.page.findUnique({
    where: { slug: '__site-content' },
    select: { sections: { select: { id: true, key: true, dataJson: true } } },
  })
  const sections = page?.sections ?? []
  const backup: unknown[] = []
  const writes: (() => Promise<unknown>)[] = []
  let changes = 0

  for (const section of sections) {
    const rules = PHOTOS.filter((p) => p.page === section.key)
    if (!rules.length || !section.dataJson) continue
    const data = JSON.parse(JSON.stringify(section.dataJson))
    let touched = false
    for (const r of rules) {
      const current = get(data, r.path)
      if (typeof current !== 'string' || !current.includes(r.old)) continue
      const parent = get(data, r.path.slice(0, -1))
      const defParent = get(DEFAULTS, [r.page, ...r.path.slice(0, -1)])
      const key = r.path[r.path.length - 1] as string
      parent[key] = defParent[key]
      for (const s of r.siblings) if (defParent[s] !== undefined) parent[s] = defParent[s]
      log(`${r.page}.${r.path.join('.')}: ${r.old} -> ${String(defParent[key]).match(/photo-([\w-]+)/)?.[1]}`)
      touched = true
      changes++
    }
    if (touched) {
      backup.push({ table: 'PageSection', id: section.id, key: section.key, dataJson: section.dataJson })
      writes.push(() =>
        prisma.pageSection.update({
          where: { id: section.id },
          data: { dataJson: data as Prisma.InputJsonValue },
        })
      )
    }
  }

  for (const [slug, old] of Object.entries(PROJECT_PHOTOS)) {
    const row = await prisma.portfolio.findUnique({ where: { slug }, select: { id: true, heroImage: true } })
    if (!row?.heroImage?.includes(old)) continue
    const next = DEFAULT_PROJECTS.find((p) => p.slug === slug)!.heroImage
    log(`portfolio ${slug}: ${old} -> ${next.match(/photo-([\w-]+)/)?.[1]}`)
    backup.push({ table: 'Portfolio', id: row.id, slug, heroImage: row.heroImage })
    writes.push(() => prisma.portfolio.update({ where: { id: row.id }, data: { heroImage: next } }))
    changes++
  }

  if (apply && backup.length) {
    const dir = join(__dirname, 'backups')
    mkdirSync(dir, { recursive: true })
    const file = join(dir, `site-images-${new Date().toISOString().replace(/[:.]/g, '-')}.json`)
    writeFileSync(file, JSON.stringify(backup, null, 2))
    console.log(`Backup of the previous values: ${file}`)
    for (const w of writes) await w()
  }
  console.log(`${changes} photo(s) ${apply ? 'updated' : 'would change'}.`)
  if (apply && changes) console.log('The site picks this up within 5 minutes, or at once after a save in the admin.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
