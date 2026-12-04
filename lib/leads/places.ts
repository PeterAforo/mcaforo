/**
 * Google Places API (New) — Text Search.
 * https://developers.google.com/maps/documentation/places/web-service/text-search
 *
 * Asking for phone + website puts each call on the "Enterprise" SKU
 * (~US$35 per 1,000 calls at the time of writing; each call returns up to 20
 * places). We fetch at most `maxPages` pages (20 results each, 60 max).
 */

const ENDPOINT = 'https://places.googleapis.com/v1/places:searchText'

const FIELD_MASK = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.addressComponents',
  'places.internationalPhoneNumber',
  'places.nationalPhoneNumber',
  'places.websiteUri',
  'places.googleMapsUri',
  'places.rating',
  'places.userRatingCount',
  'places.primaryTypeDisplayName',
  'places.businessStatus',
  'nextPageToken',
].join(',')

export interface FoundPlace {
  placeId: string
  name: string
  businessType: string | null
  address: string | null
  city: string | null
  region: string | null
  country: string | null
  phone: string | null
  website: string | null
  googleMapsUrl: string | null
  rating: number | null
  reviewCount: number | null
}

interface RawAddressComponent {
  longText?: string
  shortText?: string
  types?: string[]
}

interface RawPlace {
  id: string
  displayName?: { text?: string }
  formattedAddress?: string
  addressComponents?: RawAddressComponent[]
  internationalPhoneNumber?: string
  nationalPhoneNumber?: string
  websiteUri?: string
  googleMapsUri?: string
  rating?: number
  userRatingCount?: number
  primaryTypeDisplayName?: { text?: string }
  businessStatus?: string
}

export class PlacesConfigError extends Error {}

export async function getPlacesApiKey(): Promise<string> {
  const { getSecret } = await import('@/lib/integrations')
  const key = await getSecret('OTHER', 'google_places', 'apiKey')
  if (!key) {
    throw new PlacesConfigError(
      'Lead search is not set up yet: add a Google Places API key in Admin → Integrations (or GOOGLE_PLACES_API_KEY env).'
    )
  }
  return key
}

function component(c: RawAddressComponent[] | undefined, type: string) {
  return c?.find((x) => x.types?.includes(type))?.longText ?? null
}

function mapPlace(p: RawPlace): FoundPlace | null {
  if (!p.id || !p.displayName?.text) return null
  if (p.businessStatus && p.businessStatus !== 'OPERATIONAL') return null
  return {
    placeId: p.id,
    name: p.displayName.text,
    businessType: p.primaryTypeDisplayName?.text ?? null,
    address: p.formattedAddress ?? null,
    city:
      component(p.addressComponents, 'locality') ??
      component(p.addressComponents, 'administrative_area_level_2'),
    region: component(p.addressComponents, 'administrative_area_level_1'),
    country: component(p.addressComponents, 'country'),
    phone: p.internationalPhoneNumber ?? p.nationalPhoneNumber ?? null,
    website: p.websiteUri ?? null,
    googleMapsUrl: p.googleMapsUri ?? null,
    rating: typeof p.rating === 'number' ? p.rating : null,
    reviewCount: typeof p.userRatingCount === 'number' ? p.userRatingCount : null,
  }
}

export async function searchPlaces(textQuery: string, maxPages = 1): Promise<FoundPlace[]> {
  const key = await getPlacesApiKey()
  const out: FoundPlace[] = []
  let pageToken: string | undefined
  const pages = Math.min(Math.max(maxPages, 1), 3)

  for (let i = 0; i < pages; i++) {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': key,
        'X-Goog-FieldMask': FIELD_MASK,
      },
      body: JSON.stringify({ textQuery, pageSize: 20, ...(pageToken ? { pageToken } : {}) }),
      cache: 'no-store',
    })
    if (!res.ok) {
      const body = await res.text().catch(() => '')
      throw new Error(`Google Places error ${res.status}: ${body.slice(0, 300)}`)
    }
    const data = (await res.json()) as { places?: RawPlace[]; nextPageToken?: string }
    for (const p of data.places ?? []) {
      const m = mapPlace(p)
      if (m) out.push(m)
    }
    pageToken = data.nextPageToken
    if (!pageToken) break
  }
  return out
}
