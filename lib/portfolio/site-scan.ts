import 'server-only'
import dns from 'node:dns/promises'
import net from 'node:net'

/**
 * Reads a public website and pulls out what we need for a Portfolio entry:
 * name, description, likely industry, the tech it is built on and notable
 * features. Pure HTML parsing (no browser), with the same private-host guard
 * as the lead email finder so admins can't point it at internal services.
 */

const MAX_BYTES = 1_500_000
const TIMEOUT_MS = 12_000
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36 McAforoPortfolio/1.0'

export class SiteScanError extends Error {}

function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number)
    return (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    )
  }
  const s = ip.toLowerCase()
  return s === '::1' || s === '::' || s.startsWith('fc') || s.startsWith('fd') || s.startsWith('fe80') || s.startsWith('::ffff:')
}

export async function assertPublicUrl(u: URL) {
  if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new SiteScanError('Only http and https links can be scanned.')
  if (u.port && !['80', '443'].includes(u.port)) throw new SiteScanError('Links with a custom port cannot be scanned.')
  let addrs: { address: string }[]
  try {
    addrs = await dns.lookup(u.hostname, { all: true })
  } catch {
    throw new SiteScanError(`We couldn't find ${u.hostname}. Check the address is spelled correctly.`)
  }
  if (!addrs.length || addrs.some((a) => isPrivateIp(a.address))) throw new SiteScanError('That address points to a private network.')
}

/** Normalise what the admin typed ("school.com.gh", "https://x.com/") into a URL. */
export function normaliseUrl(input: string): URL {
  const raw = input.trim()
  if (!raw) throw new SiteScanError('Enter a website address.')
  try {
    const u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`)
    u.hash = ''
    return u
  } catch {
    throw new SiteScanError('That does not look like a website address.')
  }
}

interface Fetched {
  html: string
  finalUrl: URL
  headers: Headers
}

async function fetchHtml(start: URL): Promise<Fetched> {
  let current = start
  for (let hop = 0; hop < 5; hop++) {
    await assertPublicUrl(current)
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
    try {
      const res = await fetch(current, {
        redirect: 'manual',
        signal: ctrl.signal,
        headers: { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml', 'Accept-Language': 'en' },
        cache: 'no-store',
      })
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('location')
        if (!loc) break
        current = new URL(loc, current)
        continue
      }
      if (!res.ok) throw new SiteScanError(`The site answered with an error (HTTP ${res.status}).`)
      const type = res.headers.get('content-type') || ''
      if (type && !type.includes('html') && !type.includes('text/plain')) {
        throw new SiteScanError('That link is not a web page.')
      }
      const reader = res.body?.getReader()
      if (!reader) throw new SiteScanError('The site sent an empty page.')
      const chunks: Uint8Array[] = []
      let size = 0
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        size += value.byteLength
        chunks.push(value)
        if (size > MAX_BYTES) {
          await reader.cancel()
          break
        }
      }
      return { html: Buffer.concat(chunks).toString('utf8'), finalUrl: current, headers: res.headers }
    } catch (err) {
      if (err instanceof SiteScanError) throw err
      if ((err as Error)?.name === 'AbortError') throw new SiteScanError('The site took too long to respond.')
      throw new SiteScanError("We couldn't reach the site. Is it online?")
    } finally {
      clearTimeout(t)
    }
  }
  throw new SiteScanError('The site redirects too many times.')
}

// ─── HTML helpers ───────────────────────────────────────

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', copy: '©', hellip: '…' }

export function decodeEntities(s: string): string {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
}

function clean(s: string | null | undefined): string {
  return decodeEntities((s ?? '').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim()
}

function attr(tag: string, name: string): string | null {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'))
  return m ? (m[2] ?? m[3] ?? m[4] ?? '') : null
}

function meta(html: string, key: string): string {
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = m[0]
    const k = (attr(tag, 'property') || attr(tag, 'name') || attr(tag, 'itemprop') || '').toLowerCase()
    if (k === key.toLowerCase()) return clean(attr(tag, 'content'))
  }
  return ''
}

function tagTexts(html: string, tag: string, limit = 8): string[] {
  const out: string[] = []
  for (const m of html.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'gi'))) {
    const t = clean(m[1])
    if (t && t.length > 1 && t.length < 200 && !out.includes(t)) out.push(t)
    if (out.length >= limit) break
  }
  return out
}

function visibleText(html: string): string {
  return clean(
    html
      .replace(/<head[\s\S]*?<\/head>/i, ' ')
      .replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
  )
}

function jsonLdNames(html: string): string[] {
  const names: string[] = []
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const data = JSON.parse(m[1].trim())
      const items = ([] as unknown[]).concat(data, (data as { '@graph'?: unknown[] })?.['@graph'] ?? [])
      for (const it of items) {
        const o = it as { '@type'?: string | string[]; name?: string }
        const types = ([] as string[]).concat(o?.['@type'] ?? [])
        if (o?.name && types.some((t) => /Organization|School|Hospital|Church|LocalBusiness|College|University|Corporation|NGO|Store|Hotel|Restaurant|MedicalClinic/i.test(t))) {
          names.push(clean(o.name))
        }
      }
    } catch {
      /* ignore bad JSON-LD */
    }
  }
  return names
}

function absolute(href: string | null, base: URL): string | null {
  if (!href) return null
  try {
    const u = new URL(decodeEntities(href.trim()), base)
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : null
  } catch {
    return null
  }
}

// ─── Detection tables ───────────────────────────────────

const TECH: { name: string; test: (html: string, h: Headers) => boolean }[] = [
  { name: 'WordPress', test: (s) => /wp-content\/|wp-includes\/|<meta[^>]+generator[^>]+WordPress/i.test(s) },
  { name: 'WooCommerce', test: (s) => /woocommerce/i.test(s) },
  { name: 'Elementor', test: (s) => /elementor/i.test(s) },
  { name: 'Next.js', test: (s, h) => /\/_next\/static|__NEXT_DATA__/.test(s) || /next\.js/i.test(h.get('x-powered-by') || '') },
  { name: 'Nuxt', test: (s) => /\/_nuxt\/|window\.__NUXT__/.test(s) },
  { name: 'React', test: (s) => /data-reactroot|react-dom|\/_next\/static/.test(s) },
  { name: 'Vue.js', test: (s) => /data-v-[0-9a-f]{8}|vue(\.runtime)?(\.global)?(\.min)?\.js/i.test(s) },
  { name: 'Angular', test: (s) => /ng-version=|ng-app=/i.test(s) },
  { name: 'Laravel', test: (s, h) => /laravel_session/i.test(h.get('set-cookie') || '') || /csrf-token[^>]+content=/i.test(s) && /laravel/i.test(s) },
  { name: 'PHP', test: (_, h) => /php/i.test(h.get('x-powered-by') || '') || /PHPSESSID/i.test(h.get('set-cookie') || '') },
  { name: 'Shopify', test: (s) => /cdn\.shopify\.com/i.test(s) },
  { name: 'Wix', test: (s) => /static\.wixstatic\.com|wix-bolt|X-Wix/i.test(s) },
  { name: 'Squarespace', test: (s) => /squarespace/i.test(s) },
  { name: 'Webflow', test: (s) => /webflow\.(js|css)|data-wf-page/i.test(s) },
  { name: 'Joomla', test: (s) => /<meta[^>]+generator[^>]+Joomla/i.test(s) },
  { name: 'Moodle', test: (s) => /moodle/i.test(s) },
  { name: 'Bootstrap', test: (s) => /bootstrap(\.bundle)?(\.min)?\.(css|js)/i.test(s) },
  { name: 'Tailwind CSS', test: (s) => /tailwind/i.test(s) },
  { name: 'jQuery', test: (s) => /jquery(-\d[\d.]*)?(\.min)?\.js/i.test(s) },
  { name: 'Google Analytics', test: (s) => /googletagmanager\.com\/gtag|google-analytics\.com/i.test(s) },
  { name: 'Cloudflare', test: (_, h) => /cloudflare/i.test(h.get('server') || '') },
  { name: 'Vercel', test: (_, h) => !!h.get('x-vercel-id') },
]

const PAYMENTS: { name: string; re: RegExp }[] = [
  { name: 'Paystack', re: /paystack/i },
  { name: 'Flutterwave', re: /flutterwave|ravepay/i },
  { name: 'Hubtel', re: /hubtel/i },
  { name: 'theTeller', re: /theteller/i },
  { name: 'Stripe', re: /js\.stripe\.com/i },
  { name: 'PayPal', re: /paypal\.com\/sdk|paypalobjects/i },
  { name: 'Mobile Money', re: /mobile money|momo pay|\bmomo\b/i },
]

export const INDUSTRIES: { key: string; label: string; icon: string; kind: string; re: RegExp }[] = [
  { key: 'education', label: 'Education', icon: 'GraduationCap', kind: 'School website', re: /\b(school|academy|college|universit(y|ies)|students?|pupils?|admissions?|kindergarten|nursery|shs|jhs|basic school|e-?learning|tutors?|campus|alumni)\b/gi },
  { key: 'health', label: 'Healthcare', icon: 'Stethoscope', kind: 'Healthcare website', re: /\b(hospital|clinic|health ?care|medical|patients?|pharmacy|doctors?|nurses?|maternity|diagnostic|laborator(y|ies)|dental)\b/gi },
  { key: 'church', label: 'Church & faith', icon: 'Church', kind: 'Church website', re: /\b(church|ministr(y|ies)|worship|gospel|sermons?|parish|pastor|congregation|chapel|fellowship|mosque|bible)\b/gi },
  { key: 'hospitality', label: 'Hospitality', icon: 'Hotel', kind: 'Hotel & hospitality website', re: /\b(hotel|resort|guest ?house|lodge|restaurant|suites?|rooms?|reservations?|dining|catering)\b/gi },
  { key: 'ecommerce', label: 'Retail & e-commerce', icon: 'ShoppingCart', kind: 'E-commerce website', re: /\b(add to cart|shop now|buy now|checkout|online store|our products|free delivery|cart)\b/gi },
  { key: 'finance', label: 'Finance', icon: 'Landmark', kind: 'Financial services website', re: /\b(bank|microfinance|loans?|savings|insurance|investments?|credit union|susu|fintech|pensions?)\b/gi },
  { key: 'property', label: 'Real estate & construction', icon: 'Building2', kind: 'Real estate & construction website', re: /\b(real estate|properties|property|construction|contractors?|architects?|estates?|apartments?|building materials)\b/gi },
  { key: 'ngo', label: 'NGO & foundation', icon: 'HeartHandshake', kind: 'Foundation website', re: /\b(foundation|ngo|charity|donate|non-?profit|volunteers?|humanitarian|empower(ing|ment)?)\b/gi },
  { key: 'logistics', label: 'Logistics', icon: 'Truck', kind: 'Logistics website', re: /\b(logistics|shipping|freight|courier|haulage|clearing and forwarding|deliver(y|ies)|fleet)\b/gi },
  { key: 'agric', label: 'Agriculture', icon: 'Sprout', kind: 'Agribusiness website', re: /\b(farm(s|ing|ers)?|agri(culture|business)?|agro|poultry|cocoa|crops?|livestock)\b/gi },
  { key: 'government', label: 'Public sector', icon: 'Landmark', kind: 'Public sector website', re: /\b(ministry of|municipal|district assembly|metropolitan|authority|government|commission|council)\b/gi },
  { key: 'tech', label: 'Technology', icon: 'Cpu', kind: 'Technology company website', re: /\b(software|it solutions|digital|tech(nology)?|cloud|cyber ?security|app development|saas)\b/gi },
  { key: 'events', label: 'Events & media', icon: 'CalendarDays', kind: 'Events & media website', re: /\b(events?|tickets?|concerts?|festival|media|radio|tv|magazine|news)\b/gi },
]

export interface SiteScan {
  inputUrl: string
  finalUrl: string
  host: string
  siteName: string
  pageTitle: string
  metaDescription: string
  headings: string[]
  textSample: string
  ogImage: string | null
  favicon: string | null
  client: string
  industry: { key: string; label: string; icon: string; kind: string }
  tech: string[]
  payments: string[]
  features: string[]
  year: number | null
  suggested: {
    client: string
    title: string
    description: string
    icon: string
    tags: string[]
    highlights: string[]
    year: number | null
    service: string
  }
}

const GENERIC_SEGMENTS = /^(home|homepage|welcome|index|official (web)?site|main page|landing)$/i

function prettyHost(host: string): string {
  const base = host.replace(/^www\./, '').split('.')[0]
  return base
    .split(/[-_]/)
    .map((w) => (w.length <= 3 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)))
    .join(' ')
}

function pickClient(siteName: string, ldNames: string[], title: string, host: string): string {
  if (siteName && siteName.length <= 80) return siteName
  if (ldNames[0]) return ldNames[0]
  const segs = title
    .split(/\s[|–—\-·:»]\s|\s[|–—·»]|[|–—·»]\s/)
    .map((s) => s.trim())
    .filter((s) => s && !GENERIC_SEGMENTS.test(s))
  if (segs.length) {
    // The brand is usually the shorter segment ("About us | Acme School").
    const brand = segs.length > 1 ? [...segs].sort((a, b) => a.length - b.length)[0] : segs[0]
    if (brand.length <= 80) return brand
  }
  return prettyHost(host)
}

function truncate(s: string, n: number): string {
  if (s.length <= n) return s
  const cut = s.slice(0, n)
  const lastStop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '))
  if (lastStop > n * 0.5) return cut.slice(0, lastStop + 1)
  return cut.replace(/\s+\S*$/, '') + '…'
}

export async function scanSite(input: string): Promise<SiteScan> {
  const start = normaliseUrl(input)
  const { html, finalUrl, headers } = await fetchHtml(start)
  const head = html.slice(0, 200_000)

  const pageTitle = clean(head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1])
  const siteName = meta(head, 'og:site_name') || meta(head, 'application-name')
  const metaDescription = meta(head, 'description') || meta(head, 'og:description') || meta(head, 'twitter:description')
  const ogImage = absolute(meta(head, 'og:image') || meta(head, 'twitter:image') || null, finalUrl)

  let favicon: string | null = null
  for (const m of head.matchAll(/<link\b[^>]*>/gi)) {
    const rel = (attr(m[0], 'rel') || '').toLowerCase()
    if (rel.includes('apple-touch-icon') || (!favicon && rel.split(/\s+/).includes('icon'))) {
      favicon = absolute(attr(m[0], 'href'), finalUrl) ?? favicon
      if (rel.includes('apple-touch-icon')) break
    }
  }
  favicon = favicon ?? new URL('/favicon.ico', finalUrl).toString()

  const headings = [...tagTexts(html, 'h1', 3), ...tagTexts(html, 'h2', 8)].slice(0, 10)
  const text = visibleText(html)
  const textSample = text.slice(0, 4000)
  const corpus = `${pageTitle} ${siteName} ${metaDescription} ${headings.join(' ')} ${text.slice(0, 15000)}`
  const host = finalUrl.hostname

  // Industry: keyword score, with the title/description weighted heavier.
  const heavy = `${pageTitle} ${siteName} ${metaDescription} ${headings.slice(0, 3).join(' ')}`
  let best = { score: 0, idx: -1 }
  INDUSTRIES.forEach((ind, i) => {
    const score = (corpus.match(ind.re)?.length ?? 0) + 4 * (heavy.match(ind.re)?.length ?? 0)
    if (score > best.score) best = { score, idx: i }
  })
  if (/\.edu(\.gh)?$/i.test(host)) best = { score: 99, idx: 0 }
  if (/\.gov(\.gh)?$/i.test(host)) best = { score: 99, idx: INDUSTRIES.findIndex((x) => x.key === 'government') }
  const industry =
    best.idx >= 0 && best.score >= 3
      ? INDUSTRIES[best.idx]
      : { key: 'business', label: 'Business', icon: 'Globe', kind: 'Company website', re: /$^/ }

  const tech = TECH.filter((t) => {
    try {
      return t.test(html, headers)
    } catch {
      return false
    }
  }).map((t) => t.name)
  // Next.js implies React; don't list both.
  if (tech.includes('Next.js')) tech.splice(tech.indexOf('React'), tech.includes('React') ? 1 : 0)

  const payments = PAYMENTS.filter((p) => p.re.test(html)).map((p) => p.name)

  const features: string[] = []
  const lower = html.toLowerCase()
  if (payments.length) features.push(`Online payments (${payments.filter((p) => p !== 'Mobile Money').join(', ') || 'Mobile Money'})`)
  if (/(\/login|\/portal|\/signin|\/sign-in|\/student|\/parent|\/account|>\s*(log ?in|sign ?in|portal)\s*<)/i.test(html)) features.push('Secure login portal')
  if (/(book (an? )?(appointment|room|table|now)|reservation|schedule a)/i.test(text)) features.push('Online booking')
  if (/(\/blog|\/news|>\s*(blog|news|latest news|events)\s*<)/i.test(html)) features.push('News & blog section')
  if (/(wa\.me\/|api\.whatsapp\.com|whatsapp)/i.test(lower)) features.push('WhatsApp chat')
  if (/<form\b/i.test(html) && /(contact|message|enquiry|inquiry)/i.test(lower)) features.push('Contact & enquiry forms')
  if (/(apply online|online application|admission form|apply now)/i.test(text)) features.push('Online applications')
  if (/(donate|donation)/i.test(text) && industry.key !== 'ecommerce') features.push('Online donations')
  if (/(google\.com\/maps|maps\.google|maps\/embed)/i.test(lower)) features.push('Location map')
  if (/<meta[^>]+name=["']viewport/i.test(head)) features.push('Mobile-friendly design')

  // Year: the newest © year on the page, if plausible.
  const years = Array.from(text.matchAll(/(?:©|&copy;|copyright)\s*(?:\d{4}\s*[-–]\s*)?(\d{4})/gi))
    .map((m) => Number(m[1]))
    .filter((y) => y >= 2005 && y <= new Date().getFullYear() + 1)
  const year = years.length ? Math.max(...years) : null

  const client = pickClient(siteName, jsonLdNames(html), pageTitle, host)

  // Suggested card copy (the AI step may overwrite these).
  const kind = industry.kind
  const title = kind
  const firstPara = tagTexts(html, 'p', 20).find((p) => p.length > 80) ?? ''
  const baseDesc = metaDescription || firstPara
  const description = baseDesc
    ? truncate(`${kind} for ${client}. ${baseDesc}`.replace(/\.\s*\./g, '.'), 300)
    : `${kind} for ${client}, designed and built by McAforo.`
  const platform = tech.find((t) => ['WordPress', 'Next.js', 'Laravel', 'Shopify', 'Nuxt', 'Vue.js', 'Angular', 'React', 'Wix', 'Webflow', 'Joomla', 'Moodle'].includes(t))
  const tags = Array.from(
    new Set(
      [
        industry.key === 'business' ? 'Website' : industry.label,
        platform,
        payments.length ? 'Payments' : undefined,
        features.includes('Secure login portal') ? 'Portal' : undefined,
        features.includes('Online booking') ? 'Booking' : undefined,
        'Responsive',
      ].filter(Boolean) as string[]
    )
  ).slice(0, 5)

  return {
    inputUrl: start.toString(),
    finalUrl: finalUrl.toString(),
    host,
    siteName,
    pageTitle,
    metaDescription,
    headings,
    textSample,
    ogImage,
    favicon,
    client,
    industry: { key: industry.key, label: industry.label, icon: industry.icon, kind: industry.kind },
    tech,
    payments,
    features,
    year,
    suggested: {
      client,
      title,
      description,
      icon: industry.icon,
      tags,
      highlights: features.slice(0, 4),
      year: year ?? new Date().getFullYear(),
      service:
        industry.key === 'ecommerce' || tech.some((t) => t === 'WooCommerce' || t === 'Shopify')
          ? 'E-commerce website'
          : features.includes('Secure login portal')
          ? 'Web portal'
          : 'Website development',
    },
  }
}
