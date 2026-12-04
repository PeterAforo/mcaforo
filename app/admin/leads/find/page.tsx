'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AlertCircle, Loader2, MapPin, Search, ArrowRight } from 'lucide-react'

interface ServiceOption {
  slug: string
  title: string
  kind: 'product' | 'service'
  businessTypes: string[]
}

interface LeadSearch {
  id: string
  location: string
  businessType: string
  service: string
  status: 'RUNNING' | 'DONE' | 'FAILED'
  resultCount: number
  newCount: number
  error: string | null
  createdAt: string
}

const DEPTHS = [
  { pages: 1, label: 'Up to 20 businesses' },
  { pages: 2, label: 'Up to 40 businesses' },
  { pages: 3, label: 'Up to 60 businesses' },
]

const inputClass =
  'w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground/20 focus:outline-none focus:ring-1 focus:ring-gold/30'

export default function FindLeadsPage() {
  const [services, setServices] = useState<ServiceOption[]>([])
  const [configured, setConfigured] = useState(true)
  const [service, setService] = useState('')
  const [businessType, setBusinessType] = useState('')
  const [location, setLocation] = useState('')
  const [pages, setPages] = useState(1)
  const [running, setRunning] = useState(false)
  const [progress, setProgress] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<{ searchId: string; found: number; added: number; emails: number } | null>(null)
  const [history, setHistory] = useState<LeadSearch[]>([])

  const current = services.find((s) => s.slug === service)

  async function loadHistory() {
    const res = await fetch('/api/admin/leads/search')
    if (res.ok) setHistory((await res.json()).searches ?? [])
  }

  useEffect(() => {
    fetch('/api/admin/leads/services')
      .then((r) => (r.ok ? r.json() : { services: [], configured: false }))
      .then((d) => {
        setServices(d.services ?? [])
        setConfigured(!!d.configured)
        if (d.services?.[0]) {
          setService(d.services[0].slug)
          setBusinessType(d.services[0].businessTypes[0] ?? '')
        }
      })
    loadHistory()
  }, [])

  function pickService(slug: string) {
    setService(slug)
    const s = services.find((x) => x.slug === slug)
    setBusinessType(s?.businessTypes[0] ?? '')
  }

  async function run(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setResult(null)
    setRunning(true)
    setProgress('Searching for businesses…')
    try {
      const res = await fetch('/api/admin/leads/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service, businessType, location, pages }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Search failed')
      const searchId: string = data.search.id
      const found: number = data.search.resultCount
      const added: number = data.search.newCount

      // Scan websites for contact emails in small batches.
      let remaining: number = data.pendingEmail ?? 0
      let emails = 0
      const total = remaining
      while (remaining > 0) {
        setProgress(`Looking for email addresses on websites… ${total - remaining} of ${total} checked`)
        const r = await fetch('/api/admin/leads/enrich', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ searchId }),
        })
        if (!r.ok) break
        const d = await r.json()
        emails += d.found
        if (d.checked === 0) break
        remaining = d.remaining
      }
      setResult({ searchId, found, added, emails })
      loadHistory()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed')
      loadHistory()
    } finally {
      setRunning(false)
      setProgress(null)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <form onSubmit={run} className="space-y-5 rounded-xl border border-border bg-card p-6 lg:col-span-3">
        <div>
          <h2 className="font-display text-xl text-foreground">Find new leads</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Searches Google Maps for businesses in a place, then checks each business&apos;s website for a public
            contact email. New leads land on the lead board for you to review.
          </p>
        </div>

        {!configured && (
          <div className="flex gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Lead search isn&apos;t switched on yet. It needs a Google Places API key saved as{' '}
              <code className="font-mono text-xs">GOOGLE_PLACES_API_KEY</code> in the site&apos;s environment settings.
            </span>
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="service" className="text-sm font-medium text-foreground">
            What to offer
          </label>
          <select id="service" value={service} onChange={(e) => pickService(e.target.value)} className={inputClass} required>
            {(['product', 'service'] as const).map((kind) => (
              <optgroup key={kind} label={kind === 'product' ? 'Products' : 'Services'}>
                {services
                  .filter((s) => s.kind === kind)
                  .map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.title}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="type" className="text-sm font-medium text-foreground">
            Type of business
          </label>
          <input
            id="type"
            list="business-types"
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
            placeholder="e.g. private schools"
            className={inputClass}
            required
          />
          <datalist id="business-types">
            {current?.businessTypes.map((t) => <option key={t} value={t} />)}
          </datalist>
          {current && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {current.businessTypes.slice(0, 8).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setBusinessType(t)}
                  className={`rounded-full border px-2.5 py-0.5 text-xs transition-colors ${
                    businessType === t
                      ? 'border-gold/50 bg-gold/10 text-foreground'
                      : 'border-border text-muted-foreground hover:bg-muted'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="location" className="text-sm font-medium text-foreground">
            City, region or country
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. East Legon, Accra  ·  Kumasi, Ghana  ·  Lagos, Nigeria"
              className={`${inputClass} pl-9`}
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="depth" className="text-sm font-medium text-foreground">
            How many
          </label>
          <select id="depth" value={pages} onChange={(e) => setPages(Number(e.target.value))} className={inputClass}>
            {DEPTHS.map((d) => (
              <option key={d.pages} value={d.pages}>
                {d.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">
            Each block of 20 costs about US$0.04 in Google fees, after Google&apos;s free monthly allowance.
          </p>
        </div>

        {error && (
          <div className="flex gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
          </div>
        )}

        {result && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            Found {result.found} businesses. {result.added} new lead{result.added === 1 ? '' : 's'} added
            {result.found - result.added > 0 && ` (${result.found - result.added} were already on the board or opted out)`},{' '}
            {result.emails} with an email address.{' '}
            <Link href={`/admin/leads?searchId=${result.searchId}`} className="font-medium underline underline-offset-2">
              Review them
            </Link>
          </div>
        )}

        <button
          type="submit"
          disabled={running || !configured || !service}
          className="inline-flex items-center gap-2 rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          {running ? 'Working…' : 'Find leads'}
        </button>
        {progress && <p className="text-xs text-muted-foreground">{progress}</p>}
      </form>

      <aside className="space-y-3 lg:col-span-2">
        <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Recent searches</h3>
        {history.length === 0 ? (
          <p className="text-sm text-muted-foreground">No searches yet.</p>
        ) : (
          history.map((h) => (
            <Link
              key={h.id}
              href={`/admin/leads?searchId=${h.id}`}
              className="group block rounded-lg border border-border bg-card p-4 transition-colors hover:bg-muted"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {h.businessType} in {h.location}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {h.status === 'FAILED'
                      ? `Failed: ${h.error?.slice(0, 80) ?? 'unknown error'}`
                      : h.status === 'RUNNING'
                        ? 'Running…'
                        : `${h.newCount} new of ${h.resultCount} found`}
                    {' · '}
                    {new Date(h.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
            </Link>
          ))
        )}
      </aside>
    </div>
  )
}
