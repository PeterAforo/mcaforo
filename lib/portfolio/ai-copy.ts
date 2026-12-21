import 'server-only'
import { getSecret } from '@/lib/integrations'
import { INDUSTRIES, type SiteScan } from '@/lib/portfolio/site-scan'

/**
 * Optional: when an OpenAI key is set in Admin → Integrations, ask it to write
 * the Projects-page card copy from what the scanner found. Without a key (or if
 * the call fails) the scanner's own suggestions are used unchanged.
 */

const ICONS = Array.from(new Set(['Globe', ...INDUSTRIES.map((i) => i.icon), 'Smartphone', 'Database', 'LayoutDashboard']))

export interface CardCopy {
  client: string
  title: string
  description: string
  icon: string
  tags: string[]
  highlights: string[]
}

export async function writeCardCopy(scan: SiteScan): Promise<{ copy: CardCopy; source: 'ai' | 'rules' }> {
  const sg = scan.suggested
  const fallback = {
    copy: { client: sg.client, title: sg.title, description: sg.description, icon: sg.icon, tags: sg.tags, highlights: sg.highlights },
    source: 'rules' as const,
  }
  const apiKey = await getSecret('OTHER', 'openai', 'apiKey').catch(() => '')
  if (!apiKey) return fallback
  const model = (await getSecret('OTHER', 'openai', 'model').catch(() => '')) || 'gpt-4o-mini'

  const facts = {
    url: scan.finalUrl,
    pageTitle: scan.pageTitle,
    siteName: scan.siteName,
    metaDescription: scan.metaDescription,
    headings: scan.headings,
    guessedClient: scan.client,
    guessedIndustry: scan.industry.label,
    builtWith: scan.tech,
    payments: scan.payments,
    features: scan.features,
    pageText: scan.textSample.slice(0, 2500),
  }

  const system = `You write portfolio cards for McAforo, a Ghanaian software company that builds websites, school and hospital management systems and custom software.
Given facts scraped from a website McAforo built for a client, return JSON with:
- client: the client organisation's proper name (not a slogan, max 60 chars)
- title: what McAforo built, 2-6 words, e.g. "School website & admissions portal"
- description: 1-2 plain sentences, max 260 characters, saying what we built and what it does for the client. No hype words like "cutting-edge" or "revolutionary". British spelling.
- icon: one of ${ICONS.join(', ')}
- tags: 3-5 short tags (industry, main platform, key capability)
- highlights: 2-4 short factual feature bullets based only on the facts (no invented numbers)
Only use facts given. Return JSON only.`

  try {
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), 20_000)
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        max_tokens: 600,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: JSON.stringify(facts) },
        ],
      }),
    }).finally(() => clearTimeout(t))
    if (!res.ok) {
      console.warn('[portfolio/ai-copy] OpenAI error', res.status)
      return fallback
    }
    const data = await res.json()
    const parsed = JSON.parse(data.choices?.[0]?.message?.content ?? '{}') as Partial<CardCopy>
    const strs = (v: unknown, max: number) =>
      Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && !!x.trim()).map((x) => x.trim().slice(0, 80)).slice(0, max) : []
    const s = scan.suggested
    return {
      source: 'ai',
      copy: {
        client: (typeof parsed.client === 'string' && parsed.client.trim().slice(0, 120)) || s.client,
        title: (typeof parsed.title === 'string' && parsed.title.trim().slice(0, 160)) || s.title,
        description: (typeof parsed.description === 'string' && parsed.description.trim().slice(0, 1000)) || s.description,
        icon: typeof parsed.icon === 'string' && ICONS.includes(parsed.icon) ? parsed.icon : s.icon,
        tags: strs(parsed.tags, 5).length ? strs(parsed.tags, 5) : s.tags,
        highlights: strs(parsed.highlights, 4).length ? strs(parsed.highlights, 4) : s.highlights,
      },
    }
  } catch (err) {
    console.warn('[portfolio/ai-copy]', (err as Error)?.message)
    return fallback
  }
}
