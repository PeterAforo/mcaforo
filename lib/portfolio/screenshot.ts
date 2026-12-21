import 'server-only'
import { assertPublicUrl } from '@/lib/portfolio/site-scan'

/**
 * Takes a desktop screenshot of a public website.
 *
 * Our server can't run a headless browser, so we ask a screenshot service:
 *   1. Microlink (free tier, no key needed; set MICROLINK_API_KEY for the paid tier)
 *   2. Google PageSpeed Insights (free; set PAGESPEED_API_KEY to raise limits)
 * If both fail the caller falls back to the site's own share image (og:image).
 */

export interface Screenshot {
  buffer: Buffer
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp'
  source: 'microlink' | 'pagespeed' | 'og-image'
  remoteUrl: string | null
}

const UA = 'McAforoPortfolio/1.0 (+https://www.mcaforo.com)'

async function timedFetch(url: string, ms: number, init: RequestInit = {}): Promise<Response> {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), ms)
  try {
    return await fetch(url, { ...init, signal: ctrl.signal, cache: 'no-store' })
  } finally {
    clearTimeout(t)
  }
}

function sniffMime(buf: Buffer): Screenshot['mimeType'] | null {
  if (buf[0] === 0xff && buf[1] === 0xd8) return 'image/jpeg'
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'image/png'
  if (buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP') return 'image/webp'
  return null
}

async function download(url: string, ms = 20_000): Promise<{ buffer: Buffer; mimeType: Screenshot['mimeType'] } | null> {
  const res = await timedFetch(url, ms, { headers: { 'User-Agent': UA } })
  if (!res.ok) return null
  const buffer = Buffer.from(await res.arrayBuffer())
  if (buffer.byteLength < 2000 || buffer.byteLength > 15 * 1024 * 1024) return null
  const mimeType = sniffMime(buffer)
  return mimeType ? { buffer, mimeType } : null
}

async function viaMicrolink(target: string, budget: number): Promise<Screenshot | null> {
  const key = process.env.MICROLINK_API_KEY
  const base = key ? 'https://pro.microlink.io/' : 'https://api.microlink.io/'
  const qs = new URLSearchParams({
    url: target,
    screenshot: 'true',
    meta: 'false',
    'viewport.width': '1440',
    'viewport.height': '900',
    'viewport.deviceScaleFactor': '1',
    'screenshot.type': 'jpeg',
    waitUntil: 'networkidle2',
    waitForTimeout: '1500',
  })
  const res = await timedFetch(`${base}?${qs}`, Math.min(35_000, budget), {
    headers: { 'User-Agent': UA, ...(key ? { 'x-api-key': key } : {}) },
  })
  if (!res.ok) return null
  const json = (await res.json().catch(() => null)) as { status?: string; data?: { screenshot?: { url?: string } } } | null
  const shotUrl = json?.status === 'success' ? json.data?.screenshot?.url : undefined
  if (!shotUrl) return null
  const img = await download(shotUrl)
  return img ? { ...img, source: 'microlink', remoteUrl: shotUrl } : null
}

async function viaPageSpeed(target: string, budget: number): Promise<Screenshot | null> {
  const qs = new URLSearchParams({ url: target, strategy: 'desktop', category: 'performance' })
  if (process.env.PAGESPEED_API_KEY) qs.set('key', process.env.PAGESPEED_API_KEY)
  const res = await timedFetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${qs}`, budget)
  if (!res.ok) return null
  const json = (await res.json().catch(() => null)) as {
    lighthouseResult?: { audits?: Record<string, { details?: { data?: string } }> }
  } | null
  const data = json?.lighthouseResult?.audits?.['final-screenshot']?.details?.data
  const m = data?.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/)
  if (!m) return null
  const buffer = Buffer.from(m[2], 'base64')
  const mimeType = sniffMime(buffer)
  return mimeType ? { buffer, mimeType, source: 'pagespeed', remoteUrl: null } : null
}

/** Tries each service in turn without running past `budgetMs` in total. */
export async function captureScreenshot(target: string, ogImage: string | null, budgetMs = 50_000): Promise<Screenshot | null> {
  const deadline = Date.now() + budgetMs
  for (const attempt of [viaMicrolink, viaPageSpeed]) {
    const left = deadline - Date.now() - 3_000
    if (left < 8_000) break
    try {
      const shot = await attempt(target, left)
      if (shot) return shot
    } catch (err) {
      console.warn('[portfolio/screenshot]', attempt.name, (err as Error)?.message)
    }
  }
  if (ogImage) {
    try {
      // og:image comes from the scanned page, so re-check it isn't internal.
      await assertPublicUrl(new URL(ogImage))
      const img = await download(ogImage, 10_000)
      if (img) return { ...img, source: 'og-image', remoteUrl: ogImage }
    } catch {
      /* ignore */
    }
  }
  return null
}
