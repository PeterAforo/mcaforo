'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Check, Loader2, RotateCcw, Save } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { FieldEditor } from '@/components/admin/site-content/FieldEditor'
import { DEFAULTS, PAGES, type PageDef, type SectionDef } from '@/lib/site-content/schema'
import { cn } from '@/lib/utils'

type Obj = Record<string, unknown>

function readPageParam(): string {
  if (typeof window === 'undefined') return PAGES[0].key
  const p = new URLSearchParams(window.location.search).get('page')
  return PAGES.some((x) => x.key === p) ? (p as string) : PAGES[0].key
}

export default function SiteContentPage() {
  const { toast } = useToast()
  const [pageKey, setPageKey] = useState<string>(PAGES[0].key)
  const [content, setContent] = useState<Obj | null>(null)
  const [savedJson, setSavedJson] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const page = PAGES.find((p) => p.key === pageKey) as PageDef
  const dirty = content !== null && JSON.stringify(content) !== savedJson

  const load = useCallback(async (key: string) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/admin/site-content/${key}`, { cache: 'no-store' })
      const j = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(j.error ?? `HTTP ${res.status}`)
      setContent(j.content)
      setSavedJson(JSON.stringify(j.content))
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
      setContent(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const key = readPageParam()
    setPageKey(key)
    load(key)
  }, [load])

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  function switchPage(key: string) {
    if (key === pageKey) return
    if (dirty && !window.confirm('You have unsaved changes on this page. Leave without saving?')) return
    setPageKey(key)
    const url = new URL(window.location.href)
    url.searchParams.set('page', key)
    window.history.replaceState(null, '', url.toString())
    load(key)
  }

  async function save() {
    if (!content) return
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/site-content/${pageKey}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })
      const j = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(j.error ?? `HTTP ${res.status}`)
      setContent(j.content)
      setSavedJson(JSON.stringify(j.content))
      toast({ title: 'Saved', description: `${page.title} is updated on the live site.` })
    } catch (err) {
      toast({
        title: 'Save failed',
        description: err instanceof Error ? err.message : String(err),
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  function setSection(sectionKey: string, value: Obj) {
    setContent((c) => (c ? { ...c, [sectionKey]: value } : c))
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-gold">
            <span className="h-px w-6 bg-gold/60" />
            Website
          </p>
          <h1 className="text-3xl text-foreground">Page text &amp; images</h1>
          <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">
            Edit the headlines, paragraphs, buttons and photos on each page of the public website.
            Changes go live as soon as you save.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        {/* Page list */}
        <nav aria-label="Pages" className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:block lg:space-y-0.5 lg:overflow-visible lg:px-0">
          {PAGES.map((p) => {
            const active = p.key === pageKey
            return (
              <button
                key={p.key}
                type="button"
                onClick={() => switchPage(p.key)}
                className={cn(
                  'relative shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-left text-sm transition-colors lg:block lg:w-full',
                  active ? 'bg-card font-medium text-foreground shadow-sm ring-1 ring-border' : 'text-muted-foreground hover:bg-card/70 hover:text-foreground'
                )}
              >
                {active && <span className="absolute left-0 top-1/2 hidden h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-gold lg:block" />}
                {p.title}
              </button>
            )
          })}
        </nav>

        {/* Editor */}
        <div className="min-w-0 space-y-5">
          <div className="sticky top-16 z-20 -mx-1 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background/90 px-4 py-3 backdrop-blur-md">
            <div className="min-w-0">
              <h2 className="font-display text-xl text-foreground">{page.title}</h2>
              <p className="truncate text-xs text-muted-foreground">{page.description}</p>
            </div>
            <div className="flex items-center gap-2">
              {dirty ? (
                <span className="flex items-center gap-1.5 text-xs text-gold">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                  Unsaved changes
                </span>
              ) : (
                content && (
                  <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
                    <Check className="h-3.5 w-3.5" />
                    Saved
                  </span>
                )
              )}
              {page.path && (
                <Button variant="outline" size="sm" asChild>
                  <Link href={page.path} target="_blank">
                    View page
                    <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                  </Link>
                </Button>
              )}
              <Button size="sm" onClick={save} disabled={!dirty || saving || loading}>
                {saving ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Save className="mr-1.5 h-4 w-4" />}
                Save
              </Button>
            </div>
          </div>

          {loading && (
            <div className="flex h-48 items-center justify-center rounded-2xl border border-border bg-card">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          )}

          {!loading && error && (
            <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm">
              <p className="font-medium text-destructive">Couldn’t load this page’s content.</p>
              <p className="mt-1 text-muted-foreground">{error}</p>
              <Button variant="outline" size="sm" className="mt-4" onClick={() => load(pageKey)}>
                Try again
              </Button>
            </div>
          )}

          {!loading &&
            content &&
            page.sections.map((section) => (
              <SectionCard
                key={`${pageKey}-${section.key}`}
                pageKey={pageKey}
                section={section}
                value={(content[section.key] as Obj) ?? {}}
                onChange={(v) => setSection(section.key, v)}
              />
            ))}
        </div>
      </div>
    </div>
  )
}

function SectionCard({
  pageKey,
  section,
  value,
  onChange,
}: {
  pageKey: string
  section: SectionDef
  value: Obj
  onChange: (v: Obj) => void
}) {
  const original = useMemo(
    () => ((DEFAULTS as unknown as Record<string, Obj>)[pageKey]?.[section.key] ?? {}) as Obj,
    [pageKey, section.key]
  )
  const differsFromOriginal = section.fields.length > 0 && JSON.stringify(value) !== JSON.stringify(original)

  return (
    <section className="rounded-2xl border border-border bg-card">
      <header className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
        <div>
          <h3 className="font-display text-lg text-foreground">{section.title}</h3>
          {section.description && <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{section.description}</p>}
        </div>
        {differsFromOriginal && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="shrink-0 text-xs text-muted-foreground"
            onClick={() => {
              if (window.confirm(`Put "${section.title}" back to the original launch wording and photos? Nothing changes on the site until you press Save.`)) {
                onChange(structuredClone(original))
              }
            }}
          >
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
            Original wording
          </Button>
        )}
      </header>

      {section.fields.length > 0 && (
        <div className="space-y-5 px-5 py-5 sm:px-6">
          {section.fields.map((field) => (
            <FieldEditor
              key={field.key}
              field={field}
              idPrefix={`${pageKey}-${section.key}`}
              value={value[field.key]}
              onChange={(v) => onChange({ ...value, [field.key]: v })}
            />
          ))}
        </div>
      )}

      {section.elsewhere && section.elsewhere.length > 0 && (
        <div className={cn('space-y-2 px-5 pb-5 sm:px-6', section.fields.length === 0 && 'pt-5')}>
          {section.elsewhere.map((e) => (
            <Link
              key={e.href}
              href={e.href}
              className="group flex items-center justify-between gap-4 rounded-xl bg-sand/60 px-4 py-3 text-sm transition-colors hover:bg-sand"
            >
              <span>
                <span className="font-medium text-foreground">{e.note}</span>{' '}
                <span className="text-muted-foreground">Edited under {e.label}.</span>
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold" />
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
