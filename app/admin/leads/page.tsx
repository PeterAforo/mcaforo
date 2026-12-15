'use client'

import { Suspense, useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  AlertCircle,
  Ban,
  Check,
  ExternalLink,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Search,
  Star,
  X,
  UserCheck,
} from 'lucide-react'
import { ConvertDialog } from './_components/convert-dialog'

interface Prospect {
  id: string
  name: string
  businessType: string | null
  address: string | null
  city: string | null
  region: string | null
  country: string | null
  phone: string | null
  email: string | null
  emailSourceUrl: string | null
  emailCheckedAt: string | null
  website: string | null
  hasWebsite: boolean
  googleMapsUrl: string | null
  rating: number | null
  reviewCount: number | null
  service: string
  status: string
  notes: string | null
  createdAt: string
}

const STATUS: Record<string, { label: string; cls: string }> = {
  NEW: { label: 'To review', cls: 'bg-muted text-foreground border-border' },
  APPROVED: { label: 'Approved', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  REJECTED: { label: 'Not a fit', cls: 'bg-muted text-muted-foreground border-border' },
  CONTACTED: { label: 'Contacted', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  INTERESTED: { label: 'Interested', cls: 'bg-gold/10 text-foreground border-gold/40' },
  CONVERTED: { label: 'Client', cls: 'bg-emerald-600 text-white border-emerald-600' },
  DO_NOT_CONTACT: { label: 'Do not contact', cls: 'bg-red-500/10 text-red-700 border-red-500/20' },
}

const TABS = ['NEW', 'APPROVED', 'CONTACTED', 'INTERESTED', 'CONVERTED', 'REJECTED', 'DO_NOT_CONTACT', 'ALL']

const FILTERS = [
  { value: '', label: 'Everyone' },
  { value: 'email', label: 'Has email' },
  { value: 'phone', label: 'Has phone' },
  { value: 'no-website', label: 'No website' },
]

function Board() {
  const router = useRouter()
  const params = useSearchParams()
  const searchId = params.get('searchId') || ''

  const [status, setStatus] = useState(() => {
    const s = params.get('status')
    return s && TABS.includes(s) ? s : 'NEW'
  })
  const [has, setHas] = useState('')
  const [q, setQ] = useState('')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [items, setItems] = useState<Prospect[]>([])
  const [total, setTotal] = useState(0)
  const [pageSize, setPageSize] = useState(50)
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [checked, setChecked] = useState<Set<string>>(new Set())
  const [busy, setBusy] = useState(false)
  const [open, setOpen] = useState<Prospect | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const sp = new URLSearchParams()
    if (status !== 'ALL') sp.set('status', status)
    if (has) sp.set('has', has)
    if (query) sp.set('q', query)
    if (searchId) sp.set('searchId', searchId)
    sp.set('page', String(page))
    try {
      const res = await fetch(`/api/admin/leads/prospects?${sp}`)
      if (res.ok) {
        const d = await res.json()
        setItems(d.items)
        setTotal(d.total)
        setPageSize(d.pageSize)
        setCounts(d.counts)
      }
    } finally {
      setLoading(false)
    }
  }, [status, has, query, searchId, page])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(q.trim())
      setPage(1)
    }, 300)
    return () => clearTimeout(t)
  }, [q])

  // If we arrived from a search, show everything that search found.
  useEffect(() => {
    if (searchId) setStatus('ALL')
  }, [searchId])

  const allChecked = items.length > 0 && items.every((p) => checked.has(p.id))

  function toggle(id: string) {
    setChecked((prev) => {
      const n = new Set(prev)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })
  }

  async function bulk(action: 'approve' | 'reject' | 'reset' | 'do_not_contact', ids = Array.from(checked)) {
    if (!ids.length) return
    if (
      action === 'do_not_contact' &&
      !window.confirm(
        `Add ${ids.length} lead${ids.length === 1 ? '' : 's'} to the do-not-contact list? They will never be messaged, and future searches will skip them.`
      )
    )
      return
    setBusy(true)
    try {
      const res = await fetch('/api/admin/leads/prospects', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids, action }),
      })
      if (res.ok) {
        setChecked(new Set())
        setOpen(null)
        await load()
      }
    } finally {
      setBusy(false)
    }
  }

  const pages = Math.max(1, Math.ceil(total / pageSize))

  return (
    <div className="space-y-5">
      {searchId && (
        <div className="flex items-center justify-between rounded-lg border border-gold/40 bg-gold/5 px-4 py-2.5 text-sm">
          <span className="text-foreground">Showing leads from one search.</span>
          <button onClick={() => router.push('/admin/leads')} className="text-xs font-medium underline underline-offset-2">
            Show all leads
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => {
              setStatus(t)
              setPage(1)
              setChecked(new Set())
            }}
            className={`rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-all ${
              status === t
                ? 'border-foreground/20 bg-foreground/[0.06] text-foreground'
                : 'border-border text-muted-foreground hover:bg-muted'
            }`}
          >
            {t === 'ALL' ? 'All' : STATUS[t].label}
            <span className="ml-2 text-[10px] opacity-60">{counts[t] ?? 0}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, email, phone, town or type…"
            className="w-full rounded-lg border border-border bg-card py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground/20 focus:outline-none focus:ring-1 focus:ring-gold/30"
          />
        </div>
        <select
          value={has}
          onChange={(e) => {
            setHas(e.target.value)
            setPage(1)
          }}
          className="rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground"
          aria-label="Filter"
        >
          {FILTERS.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-xs text-muted-foreground">
          {checked.size ? `${checked.size} selected` : `${total} lead${total === 1 ? '' : 's'}`}
        </span>
        <div className="ml-auto flex flex-wrap gap-2">
          <BulkButton disabled={busy || !checked.size} onClick={() => bulk('approve')} icon={<Check className="h-3.5 w-3.5" />}>
            Approve
          </BulkButton>
          <BulkButton disabled={busy || !checked.size} onClick={() => bulk('reject')} icon={<X className="h-3.5 w-3.5" />}>
            Not a fit
          </BulkButton>
          <BulkButton disabled={busy || !checked.size} onClick={() => bulk('reset')} icon={<RotateCcw className="h-3.5 w-3.5" />}>
            Back to review
          </BulkButton>
          <BulkButton
            danger
            disabled={busy || !checked.size}
            onClick={() => bulk('do_not_contact')}
            icon={<Ban className="h-3.5 w-3.5" />}
          >
            Do not contact
          </BulkButton>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label="Select all on this page"
                    checked={allChecked}
                    onChange={() => setChecked(allChecked ? new Set() : new Set(items.map((p) => p.id)))}
                    className="h-4 w-4 accent-[hsl(var(--gold))]"
                  />
                </th>
                <th className="px-4 py-3 font-medium">Business</th>
                <th className="px-4 py-3 font-medium">Contact</th>
                <th className="px-4 py-3 font-medium">Website</th>
                <th className="px-4 py-3 font-medium">Rating</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-muted-foreground">
                    <AlertCircle className="mx-auto mb-2 h-8 w-8 opacity-40" />
                    <p>No leads here yet.</p>
                    <Link href="/admin/leads/find" className="mt-2 inline-block text-xs font-medium text-foreground underline underline-offset-2">
                      Find leads
                    </Link>
                  </td>
                </tr>
              ) : (
                items.map((p) => (
                  <tr key={p.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setOpen(p)}>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        aria-label={`Select ${p.name}`}
                        checked={checked.has(p.id)}
                        onChange={() => toggle(p.id)}
                        className="h-4 w-4 accent-[hsl(var(--gold))]"
                      />
                    </td>
                    <td className="max-w-[260px] px-4 py-3">
                      <p className="truncate font-medium text-foreground">{p.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {[p.businessType, p.city].filter(Boolean).join(' · ')}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {p.email ? (
                        <p className="flex items-center gap-1 text-foreground">
                          <Mail className="h-3 w-3" /> {p.email}
                        </p>
                      ) : (
                        <p className="text-muted-foreground">{p.emailCheckedAt || !p.hasWebsite ? 'No email found' : 'Checking…'}</p>
                      )}
                      {p.phone && (
                        <p className="mt-0.5 flex items-center gap-1 text-muted-foreground">
                          <Phone className="h-3 w-3" /> {p.phone}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {p.hasWebsite ? (
                        <span className="text-muted-foreground">Has website</span>
                      ) : (
                        <span className="rounded-full border border-gold/40 bg-gold/10 px-2 py-0.5 font-medium text-foreground">
                          No website
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {p.rating != null ? (
                        <span className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-gold text-gold" /> {p.rating.toFixed(1)}
                          {p.reviewCount != null && <span className="opacity-60">({p.reviewCount})</span>}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`whitespace-nowrap rounded border px-2 py-0.5 text-[10px] font-medium ${STATUS[p.status]?.cls}`}>
                        {STATUS[p.status]?.label ?? p.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-end gap-2 text-xs">
          <button
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className="rounded-lg border border-border px-3 py-1.5 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-muted-foreground">
            Page {page} of {pages}
          </span>
          <button
            disabled={page >= pages}
            onClick={() => setPage(page + 1)}
            className="rounded-lg border border-border px-3 py-1.5 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {open && <Drawer prospect={open} busy={busy} onClose={() => setOpen(null)} onAction={(a) => bulk(a, [open.id])} onSaved={load} />}
    </div>
  )
}

function BulkButton({
  children,
  icon,
  danger,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { icon: React.ReactNode; danger?: boolean }) {
  return (
    <button
      {...rest}
      className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium disabled:opacity-40 ${
        danger ? 'border-red-500/30 text-red-600 hover:bg-red-500/10' : 'border-border text-foreground hover:bg-muted'
      }`}
    >
      {icon} {children}
    </button>
  )
}

function Drawer({
  prospect,
  busy,
  onClose,
  onAction,
  onSaved,
}: {
  prospect: Prospect
  busy: boolean
  onClose: () => void
  onAction: (a: 'approve' | 'reject' | 'reset' | 'do_not_contact') => void
  onSaved: () => void
}) {
  const [email, setEmail] = useState(prospect.email ?? '')
  const [phone, setPhone] = useState(prospect.phone ?? '')
  const [notes, setNotes] = useState(prospect.notes ?? '')
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const locked = prospect.status === 'DO_NOT_CONTACT' || prospect.status === 'CONVERTED'
  const [converting, setConverting] = useState(false)

  async function save() {
    setSaving(true)
    setErr(null)
    try {
      const res = await fetch(`/api/admin/leads/prospects/${prospect.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email || null, phone: phone || null, notes: notes || null }),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.error || 'Could not save')
      onSaved()
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not save')
    } finally {
      setSaving(false)
    }
  }

  const field =
    'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-foreground/20 focus:outline-none focus:ring-1 focus:ring-gold/30'

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-foreground/20" onClick={onClose}>
      <aside
        className="h-full w-full max-w-md overflow-y-auto border-l border-border bg-card p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={prospect.name}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl text-foreground">{prospect.name}</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">{prospect.businessType}</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-2 text-sm">
          {prospect.address && (
            <p className="flex gap-2 text-muted-foreground">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {prospect.address}
            </p>
          )}
          {prospect.website ? (
            <a href={prospect.website} target="_blank" rel="noopener noreferrer" className="flex gap-2 text-foreground underline-offset-2 hover:underline">
              <Globe className="mt-0.5 h-4 w-4 shrink-0" /> {prospect.website.replace(/^https?:\/\//, '')}
            </a>
          ) : (
            <p className="flex gap-2 font-medium text-foreground">
              <Globe className="mt-0.5 h-4 w-4 shrink-0" /> No website listed
            </p>
          )}
          {prospect.googleMapsUrl && (
            <a href={prospect.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="flex gap-2 text-muted-foreground hover:text-foreground">
              <ExternalLink className="mt-0.5 h-4 w-4 shrink-0" /> View on Google Maps
            </a>
          )}
        </div>

        <div className="mt-6 space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground" htmlFor="p-email">Email</label>
            <input id="p-email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} disabled={locked} />
            {prospect.emailSourceUrl && (
              <p className="text-[11px] text-muted-foreground">Source: {prospect.emailSourceUrl}</p>
            )}
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground" htmlFor="p-phone">Phone</label>
            <input id="p-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className={field} disabled={locked} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground" htmlFor="p-notes">Notes</label>
            <textarea id="p-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className={field} />
          </div>
          {err && <p className="text-xs text-red-600">{err}</p>}
          <button
            onClick={save}
            disabled={saving}
            className="rounded-lg border border-border px-4 py-2 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-40"
          >
            {saving ? 'Saving…' : 'Save details'}
          </button>
        </div>

        <div className="mt-8 border-t border-border pt-5">
          <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">Review</p>
          {locked ? (
            <p className="text-sm text-muted-foreground">
              {prospect.status === 'CONVERTED' ? 'This lead is now a client.' : 'This lead is on the do-not-contact list.'}
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {prospect.status === 'INTERESTED' || prospect.status === 'CONTACTED' ? (
                <button
                  disabled={busy}
                  onClick={() => setConverting(true)}
                  className="flex items-center gap-1.5 rounded-lg bg-foreground px-4 py-2 text-xs font-medium text-background disabled:opacity-40"
                >
                  <UserCheck className="h-3.5 w-3.5" /> Convert to client
                </button>
              ) : (
                <>
                  <button
                    disabled={busy || prospect.status === 'APPROVED'}
                    onClick={() => onAction('approve')}
                    className="flex items-center gap-1.5 rounded-lg bg-foreground px-4 py-2 text-xs font-medium text-background disabled:opacity-40"
                  >
                    <Check className="h-3.5 w-3.5" /> {prospect.status === 'APPROVED' ? 'Approved' : 'Approve for campaigns'}
                  </button>
                  <BulkButton disabled={busy} onClick={() => setConverting(true)} icon={<UserCheck className="h-3.5 w-3.5" />}>
                    Convert to client
                  </BulkButton>
                </>
              )}
              <BulkButton disabled={busy} onClick={() => onAction('reject')} icon={<X className="h-3.5 w-3.5" />}>
                Not a fit
              </BulkButton>
              <BulkButton danger disabled={busy} onClick={() => onAction('do_not_contact')} icon={<Ban className="h-3.5 w-3.5" />}>
                Do not contact
              </BulkButton>
            </div>
          )}
          <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">
            Found via Google Maps{prospect.emailSourceUrl ? ' and the business’s own website' : ''} on{' '}
            {new Date(prospect.createdAt).toLocaleDateString()}. Outreach messages will say where we found these details.
          </p>
        </div>
      </aside>
      {converting && <ConvertDialog prospectId={prospect.id} onClose={() => setConverting(false)} onDone={onSaved} />}
    </div>
  )
}

export default function LeadBoardPage() {
  return (
    <Suspense fallback={<Loader2 className="mx-auto mt-16 h-6 w-6 animate-spin text-muted-foreground" />}>
      <Board />
    </Suspense>
  )
}
