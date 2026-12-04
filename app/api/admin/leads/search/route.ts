import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { requireCan } from '@/lib/admin-auth'
import { searchPlaces, PlacesConfigError } from '@/lib/leads/places'
import { normalizePhone } from '@/lib/leads/contact'
import { loadSuppressionSets } from '@/lib/leads/suppression'
import { recordAudit, auditContextFromSession } from '@/lib/cms/audit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const Body = z.object({
  location: z.string().trim().min(2).max(120),
  businessType: z.string().trim().min(2).max(80),
  service: z.string().trim().min(1).max(120),
  pages: z.number().int().min(1).max(3).default(1),
})

export async function GET() {
  const auth = await requireCan('leads.read', 'Lead')
  if (!auth.ok) return auth.response
  const searches = await prisma.leadSearch.findMany({ orderBy: { createdAt: 'desc' }, take: 20 })
  return NextResponse.json({ searches })
}

export async function POST(req: NextRequest) {
  const auth = await requireCan('leads.manage', 'Lead')
  if (!auth.ok) return auth.response

  const parsed = Body.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Enter a location, a business type and a service.' }, { status: 400 })
  }
  const { location, businessType, service, pages } = parsed.data
  const query = `${businessType} in ${location}`

  const search = await prisma.leadSearch.create({
    data: { location, businessType, service, query, createdById: auth.session.id },
  })

  try {
    const places = await searchPlaces(query, pages)

    // Skip anything we already have (same place, phone) or that has opted out.
    const placeIds = places.map((p) => p.placeId)
    const phones = places.map((p) => normalizePhone(p.phone)).filter(Boolean) as string[]
    const [existing, suppressed] = await Promise.all([
      prisma.prospect.findMany({
        where: { OR: [{ googlePlaceId: { in: placeIds } }, { phone: { in: phones } }] },
        select: { googlePlaceId: true, phone: true },
      }),
      loadSuppressionSets(),
    ])
    const seenPlace = new Set(existing.map((e) => e.googlePlaceId))
    const seenPhone = new Set(existing.map((e) => e.phone).filter(Boolean) as string[])

    const rows = []
    for (const p of places) {
      const phone = normalizePhone(p.phone)
      if (seenPlace.has(p.placeId)) continue
      if (phone && (seenPhone.has(phone) || suppressed.phones.has(phone))) continue
      seenPlace.add(p.placeId)
      if (phone) seenPhone.add(phone)
      rows.push({
        name: p.name,
        businessType: p.businessType ?? businessType,
        address: p.address,
        city: p.city,
        region: p.region,
        country: p.country,
        phone,
        website: p.website,
        hasWebsite: !!p.website,
        googlePlaceId: p.placeId,
        googleMapsUrl: p.googleMapsUrl,
        rating: p.rating,
        reviewCount: p.reviewCount,
        service,
        searchId: search.id,
        // No website means nothing to scan for an email.
        emailCheckedAt: p.website ? null : new Date(),
      })
    }

    const created = rows.length
      ? await prisma.prospect.createMany({ data: rows, skipDuplicates: true })
      : { count: 0 }

    const done = await prisma.leadSearch.update({
      where: { id: search.id },
      data: { status: 'DONE', resultCount: places.length, newCount: created.count },
    })

    await recordAudit(auditContextFromSession(auth.session, req), {
      action: 'create',
      entityType: 'LeadSearch',
      entityId: search.id,
      newValues: { query, service, found: places.length, added: created.count },
    })

    const pendingEmail = await prisma.prospect.count({
      where: { searchId: search.id, emailCheckedAt: null },
    })
    return NextResponse.json({ search: done, pendingEmail })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Search failed'
    await prisma.leadSearch.update({ where: { id: search.id }, data: { status: 'FAILED', error: message } })
    const status = err instanceof PlacesConfigError ? 503 : 502
    return NextResponse.json({ error: message, searchId: search.id }, { status })
  }
}
