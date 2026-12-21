'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ExternalLink,
  Globe,
  Loader2,
  Plus,
  ScanSearch,
  Send,
  Sparkles,
  X,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { ImageField } from '@/components/admin/site-content/FieldEditor'
import { getLucideIcon } from '@/components/providers/site-content-provider'
import { PROJECT_SERVICES } from '@/lib/portfolio/services'

interface Draft {
  slug: string
  client: string
  title: string
  description: string
  heroImage: string | null
  year: number | null
  url: string
  icon: string
  tags: string[]
  highlights: string[]
  service: string
}

interface ScanInfo {
  finalUrl: string
  pageTitle: string
  metaDescription: string
  industry: string
  tech: string[]
  payments: string[]
  features: string[]
  favicon: string | null
}

interface ImportResult {
  draft: Draft
  scan: ScanInfo
  screenshotSource: string | null
  copySource: 'ai' | 'rules'
  duplicate: { id: string; title: string; status: string } | null
  warnings: string[]
}

const STEPS = ['Opening the website', 'Reading the content', 'Taking a screenshot', 'Writing the project card']

const ICON_CHOICES = ['Globe', 'GraduationCap', 'Stethoscope', 'Church', 'Hotel', 'ShoppingCart', 'Landmark', 'Building2', 'HeartHandshake', 'Truck', 'Sprout', 'Cpu', 'CalendarDays', 'Smartphone', 'Database', 'LayoutDashboard']

export default function ImportProjectPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [url, setUrl] = useState('')
  const [scanning, setScanning] = useState(false)
  const [step, setStep] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<ImportResult | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [saving, setSaving] = useState<'DRAFT' | 'PUBLISHED' | null>(null)
  const [newTag, setNewTag] = useState('')

  // Cosmetic progress while the server works (it usually takes 15–40s).
  useEffect(() => {
    if (!scanning) return
    setStep(0)
    const timers = [2500, 6000, 14000].map((ms, i) => setTimeout(() => setStep(i + 1), ms))
    return () => timers.forEach(clearTimeout)
  }, [scanning])

  async function scan(e?: React.FormEvent) {
    e?.preventDefault()
    if (!url.trim() || scanning) return
    setScanning(true)
    setError(null)
    setResult(null)
    setDraft(null)
    try {
      const res = await fetch('/api/admin/portfolio/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'The scan failed. Try again.')
      setResult(data as ImportResult)
      setDraft((data as ImportResult).draft)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setScanning(false)
    }
  }

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d))

  async function save(status: 'DRAFT' | 'PUBLISHED') {
    if (!draft) return
    if (!draft.client.trim() || !draft.title.trim() || !draft.description.trim()) {
      toast({ title: 'Client, title and description are required', variant: 'destructive' })
      return
    }
    setSaving(status)
    const payload = (slug: string) => ({
      slug,
      client: draft.client.trim(),
      title: draft.title.trim(),
      description: draft.description.trim().slice(0, 1000),
      heroImage: draft.heroImage || null,
      gallery: [],
      results: {
        icon: draft.icon,
        tags: draft.tags.filter(Boolean),
        highlights: draft.highlights.map((h) => h.trim()).filter(Boolean),
        url: draft.url,
        service: draft.service,
        importedAt: new Date().toISOString(),
      },
      year: draft.year || null,
      isFeatured: false,
      order: 0,
      isActive: true,
      status,
    })
    try {
      let res = await fetch('/api/admin/content/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload(draft.slug)),
      })
      if (res.status === 409) {
        res = await fetch('/api/admin/content/portfolio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload(`${draft.slug}-${Date.now().toString(36).slice(-4)}`)),
        })
      }
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Save failed')
      toast({
        title: status === 'PUBLISHED' ? 'Published to the Projects page' : 'Saved as a draft',
        description: status === 'PUBLISHED' ? undefined : 'Review it, then press Publish when you are happy.',
      })
      router.push(`/admin/content/portfolio/${data.item.id}`)
    } catch (err) {
      toast({ title: 'Save failed', description: err instanceof Error ? err.message : String(err), variant: 'destructive' })
      setSaving(null)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/admin/content/portfolio">
              <ArrowLeft className="mr-1 h-4 w-4" /> Portfolio
            </Link>
          </Button>
        </div>
      </div>

      {/* URL bar */}
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="mb-5 flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold/10 text-gold">
            <ScanSearch className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl tracking-tight text-foreground">Add a project from its website</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Paste the address of a site we built. We&apos;ll read it, take a screenshot and draft the project card for you to check.
            </p>
          </div>
        </div>
        <form onSubmit={scan} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Globe className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="e.g. www.clientschool.edu.gh"
              inputMode="url"
              autoFocus
              disabled={scanning}
              className="w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground/20 focus:outline-none focus:ring-1 focus:ring-gold/30"
            />
          </div>
          <Button type="submit" disabled={scanning || !url.trim()} className="sm:w-40">
            {scanning ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ScanSearch className="mr-2 h-4 w-4" />}
            {scanning ? 'Scanning…' : 'Scan website'}
          </Button>
        </form>

        {scanning && (
          <ol className="mt-5 grid gap-2 sm:grid-cols-4">
            {STEPS.map((s, i) => (
              <li
                key={s}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs transition-colors ${
                  i < step ? 'border-gold/40 bg-gold/5 text-foreground' : i === step ? 'border-foreground/20 text-foreground' : 'border-border text-muted-foreground'
                }`}
              >
                {i < step ? <Check className="h-3.5 w-3.5 text-gold" /> : i === step ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <span className="h-3.5 w-3.5" />}
                {s}
              </li>
            ))}
          </ol>
        )}

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </div>
        )}
      </section>

      {result && draft && (
        <>
          {result.duplicate && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <span>
                This site is already in the portfolio as “{result.duplicate.title}” ({result.duplicate.status.toLowerCase()}).
              </span>
              <Link href={`/admin/content/portfolio/${result.duplicate.id}`} className="font-medium underline underline-offset-2">
                Open existing entry
              </Link>
            </div>
          )}
          {result.warnings.length > 0 && (
            <ul className="space-y-1.5 rounded-lg border border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
              {result.warnings.map((w) => (
                <li key={w} className="flex gap-2">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {w}
                </li>
              ))}
            </ul>
          )}

          <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
            {/* Editable fields */}
            <section className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-foreground">Review the project card</h2>
                <span className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                  <Sparkles className="h-3 w-3 text-gold" /> {result.copySource === 'ai' ? 'Drafted with AI' : 'Drafted from the page'}
                </span>
              </div>

              <ImageField
                field={{ kind: 'image', key: 'heroImage', label: 'Screenshot' }}
                id="field-heroImage"
                value={draft.heroImage ?? ''}
                onChange={(v) => set('heroImage', (v as string) || null)}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Client name (card heading)" required>
                  <Input value={draft.client} onChange={(e) => set('client', e.target.value)} maxLength={120} />
                </Field>
                <Field label="Type of work">
                  <select
                    value={draft.service}
                    onChange={(e) => set('service', e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    {Array.from(new Set([draft.service, ...PROJECT_SERVICES])).map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field label="Project title" required hint="Used in image text and search">
                <Input value={draft.title} onChange={(e) => set('title', e.target.value)} maxLength={160} />
              </Field>

              <Field label="Description" required hint={`${draft.description.length}/1000`}>
                <Textarea rows={4} value={draft.description} onChange={(e) => set('description', e.target.value)} maxLength={1000} />
              </Field>

              <Field label="Tags on the card">
                <div className="flex flex-wrap gap-1.5">
                  {draft.tags.map((t) => (
                    <span key={t} className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs">
                      {t}
                      <button type="button" aria-label={`Remove ${t}`} onClick={() => set('tags', draft.tags.filter((x) => x !== t))}>
                        <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                      </button>
                    </span>
                  ))}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      const t = newTag.trim()
                      if (t && !draft.tags.includes(t)) set('tags', [...draft.tags, t])
                      setNewTag('')
                    }}
                    className="flex items-center"
                  >
                    <input
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      placeholder="Add tag"
                      className="w-24 rounded-md border border-dashed border-border bg-transparent px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-gold/30"
                    />
                  </form>
                </div>
                {result.scan.tech.length > 0 && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span>Detected:</span>
                    {result.scan.tech.map((t) => (
                      <button
                        key={t}
                        type="button"
                        disabled={draft.tags.includes(t)}
                        onClick={() => set('tags', [...draft.tags, t])}
                        className="inline-flex items-center gap-0.5 rounded border border-border px-1.5 py-0.5 hover:border-gold/50 disabled:opacity-40"
                      >
                        <Plus className="h-2.5 w-2.5" /> {t}
                      </button>
                    ))}
                  </div>
                )}
              </Field>

              <Field label="Key results / features" hint="One per line">
                <Textarea
                  rows={4}
                  value={draft.highlights.join('\n')}
                  onChange={(e) => set('highlights', e.target.value.split('\n'))}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Card icon">
                  <select
                    value={draft.icon}
                    onChange={(e) => set('icon', e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    {Array.from(new Set([draft.icon, ...ICON_CHOICES])).map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Year">
                  <Input type="number" value={draft.year ?? ''} onChange={(e) => set('year', e.target.value ? Number(e.target.value) : null)} />
                </Field>
                <Field label="Slug">
                  <Input value={draft.slug} onChange={(e) => set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))} />
                </Field>
              </div>

              <Field label="Website">
                <Input value={draft.url} onChange={(e) => set('url', e.target.value)} />
              </Field>

              <div className="flex flex-col-reverse gap-2 border-t border-border pt-5 sm:flex-row sm:justify-end">
                <Button variant="outline" onClick={() => save('PUBLISHED')} disabled={!!saving}>
                  {saving === 'PUBLISHED' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                  Publish now
                </Button>
                <Button onClick={() => save('DRAFT')} disabled={!!saving}>
                  {saving === 'DRAFT' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
                  Save as draft
                </Button>
              </div>
            </section>

            {/* Live preview + what we found */}
            <aside className="space-y-4">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-gold">Preview on the Projects page</p>
              <PreviewCard draft={draft} />

              <div className="rounded-2xl border border-border bg-card p-5 text-sm shadow-sm">
                <h3 className="mb-3 font-semibold text-foreground">What we found</h3>
                <dl className="space-y-2.5 text-xs">
                  <Row label="Address">
                    <a href={result.scan.finalUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 break-all text-foreground underline-offset-2 hover:underline">
                      {result.scan.finalUrl} <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  </Row>
                  {result.scan.pageTitle && <Row label="Page title">{result.scan.pageTitle}</Row>}
                  <Row label="Industry">{result.scan.industry}</Row>
                  {result.scan.tech.length > 0 && <Row label="Built with">{result.scan.tech.join(', ')}</Row>}
                  {result.scan.payments.length > 0 && <Row label="Payments">{result.scan.payments.join(', ')}</Row>}
                  {result.scan.features.length > 0 && <Row label="Features">{result.scan.features.join(', ')}</Row>}
                </dl>
              </div>
            </aside>
          </div>
        </>
      )}
    </div>
  )
}

function Field({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <Label>
          {label}
          {required && <span className="ml-1 text-rose-600">*</span>}
        </Label>
        {hint && <span className="text-[11px] text-muted-foreground">{hint}</span>}
      </div>
      {children}
    </div>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[84px_1fr] gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-foreground">{children}</dd>
    </div>
  )
}

/** Mirrors the public card in components/marketing/projects-content.tsx. */
function PreviewCard({ draft }: { draft: Draft }) {
  const Icon = getLucideIcon(draft.icon, 'Globe')
  const highlights = draft.highlights.map((h) => h.trim()).filter(Boolean)
  return (
    <div className="relative flex flex-col overflow-hidden rounded-3xl border border-border bg-card">
      <div className="relative h-52 overflow-hidden bg-sand">
        {draft.heroImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={draft.heroImage} alt="" className="absolute inset-0 h-full w-full object-cover object-top" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
        <div className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-background/95 shadow-sm">
          <Icon className="h-5 w-5 text-foreground" />
        </div>
        <div className="absolute bottom-4 left-4 right-4">
          <span className="text-xs font-medium uppercase tracking-wider text-white/80">{draft.service}</span>
          <h3 className="mt-1 font-display text-xl text-white">{draft.client || 'Client name'}</h3>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="mb-4 text-sm leading-relaxed text-muted-foreground">{draft.description}</p>
        <div className="mb-4 flex flex-wrap gap-1.5">
          {draft.tags.map((t) => (
            <span key={t} className="rounded-md border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
              {t}
            </span>
          ))}
        </div>
        {highlights.length > 0 && (
          <ul className="space-y-1.5 border-t border-border pt-4">
            {highlights.map((h) => (
              <li key={h} className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" /> {h}
              </li>
            ))}
          </ul>
        )}
        {draft.url && (
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-foreground">
            Visit {draft.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
            <ExternalLink className="h-3.5 w-3.5 text-gold" />
          </span>
        )}
      </div>
    </div>
  )
}
