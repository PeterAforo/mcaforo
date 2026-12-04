/**
 * Finds a public contact email on a business's own website.
 * Looks at the home page and a few common contact pages, preferring addresses
 * on the site's own domain. Guards against requests to private/internal hosts.
 */
import dns from 'node:dns/promises'
import net from 'node:net'

const CONTACT_PATHS = ['', '/contact', '/contact-us', '/about', '/about-us']
const MAX_BYTES = 800_000
const TIMEOUT_MS = 7000
const UA = 'Mozilla/5.0 (compatible; McAforoLeadFinder/1.0; +https://mcaforo.com)'

const JUNK = [
  /\.(png|jpe?g|gif|svg|webp|css|js)$/i,
  /@(example|domain|email|yourdomain|sentry|wixpress|sentry-next)\./i,
  /^(name|user|your|email|info@example)@/i,
  /@\d+x\./i,
]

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

async function assertPublicUrl(u: URL) {
  if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error('bad protocol')
  if (u.port && !['80', '443'].includes(u.port)) throw new Error('bad port')
  const addrs = await dns.lookup(u.hostname, { all: true })
  if (!addrs.length || addrs.some((a) => isPrivateIp(a.address))) throw new Error('private host')
}

/** Fetch a page as text, following up to 3 redirects, each one re-checked. */
async function fetchPage(url: string): Promise<{ html: string; finalUrl: string } | null> {
  let current = new URL(url)
  for (let hop = 0; hop < 4; hop++) {
    await assertPublicUrl(current)
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
    try {
      const res = await fetch(current, {
        redirect: 'manual',
        signal: ctrl.signal,
        headers: { 'User-Agent': UA, Accept: 'text/html' },
        cache: 'no-store',
      })
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('location')
        if (!loc) return null
        current = new URL(loc, current)
        continue
      }
      if (!res.ok) return null
      const type = res.headers.get('content-type') || ''
      if (!type.includes('text/html') && !type.includes('text/plain')) return null
      const reader = res.body?.getReader()
      if (!reader) return null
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
      return { html: Buffer.concat(chunks).toString('utf8'), finalUrl: current.toString() }
    } catch {
      return null
    } finally {
      clearTimeout(t)
    }
  }
  return null
}

function decodeCfEmail(hex: string): string {
  const key = parseInt(hex.slice(0, 2), 16)
  let out = ''
  for (let i = 2; i < hex.length; i += 2) out += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16) ^ key)
  return out
}

export function extractEmails(html: string): string[] {
  const found = new Set<string>()
  const text = html.replace(/&#64;|&commat;|\[at\]|\(at\)/gi, '@').replace(/&#46;|\[dot\]|\(dot\)/gi, '.')
  for (const m of text.matchAll(/mailto:([^"'?\s>]+)/gi)) found.add(decodeURIComponent(m[1]))
  for (const m of text.matchAll(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,24}/gi)) found.add(m[0])
  for (const m of html.matchAll(/data-cfemail="([0-9a-f]+)"/gi)) found.add(decodeCfEmail(m[1]))
  return Array.from(found)
    .map((e) => e.trim().toLowerCase().replace(/^[.\-]+|[.\-]+$/g, ''))
    .filter((e) => /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,24}$/.test(e) && !JUNK.some((r) => r.test(e)))
}

function rootDomain(host: string) {
  return host.replace(/^www\./, '').split('.').slice(-2).join('.')
}

function score(email: string, siteHost: string): number {
  let s = 0
  if (email.endsWith('@' + rootDomain(siteHost)) || email.split('@')[1].endsWith('.' + rootDomain(siteHost))) s += 10
  if (/^(info|hello|contact|enquir|inquir|admin|office|sales)/.test(email)) s += 3
  if (/^(no-?reply|donotreply|privacy|abuse|webmaster)/.test(email)) s -= 8
  return s
}

export interface EmailFinding {
  email: string | null
  sourceUrl: string | null
}

export async function findEmailOnWebsite(website: string): Promise<EmailFinding> {
  let base: URL
  try {
    base = new URL(website.startsWith('http') ? website : `https://${website}`)
  } catch {
    return { email: null, sourceUrl: null }
  }
  const candidates = new Map<string, string>() // email -> page it was found on
  for (const path of CONTACT_PATHS) {
    const page = await fetchPage(new URL(path || '/', base.origin).toString())
    if (!page) {
      if (path === '') break // site is down; skip the rest
      continue
    }
    for (const e of extractEmails(page.html)) if (!candidates.has(e)) candidates.set(e, page.finalUrl)
    // Stop early once we have an address on the site's own domain.
    if (Array.from(candidates.keys()).some((e) => score(e, base.hostname) >= 10)) break
  }
  if (!candidates.size) return { email: null, sourceUrl: null }
  const best = Array.from(candidates.keys()).sort((a, b) => score(b, base.hostname) - score(a, base.hostname))[0]
  return { email: best, sourceUrl: candidates.get(best) ?? null }
}
