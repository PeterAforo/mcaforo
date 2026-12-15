'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Loader2, Plus, Trash2, X } from 'lucide-react'

interface Plan {
  id: string
  label: string
  priceMin: number
  priceMax: number
  oneTime: boolean
}

interface Milestone {
  name: string
  weeks: number
}

const field =
  'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-foreground/20 focus:outline-none focus:ring-1 focus:ring-gold/30'

function today() {
  return new Date().toISOString().slice(0, 10)
}

export function ConvertDialog({
  prospectId,
  onClose,
  onDone,
}: {
  prospectId: string
  onClose: () => void
  onDone: () => void
}) {
  const [loading, setLoading] = useState(true)
  const [plans, setPlans] = useState<Plan[]>([])
  const [notes, setNotes] = useState<string[]>([])
  const [form, setForm] = useState({
    companyName: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    projectName: '',
    projectDescription: '',
    startDate: today(),
    planId: '',
    totalPrice: '',
    depositPercent: '50',
    sendWelcome: true,
  })
  const [milestones, setMilestones] = useState<Milestone[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<{ companyId: string; projectId: string; invoiceId: string | null; emailed: boolean; existingUser: boolean } | null>(null)

  useEffect(() => {
    fetch(`/api/admin/leads/prospects/${prospectId}/convert`)
      .then(async (r) => {
        const d = await r.json()
        if (!r.ok) throw new Error(d.error || 'Could not load')
        setPlans(d.plans)
        setNotes(d.prefill.notes ?? [])
        setMilestones(d.prefill.milestones)
        setForm((f) => ({
          ...f,
          companyName: d.prefill.companyName,
          email: d.prefill.email,
          phone: d.prefill.phone,
          projectName: d.prefill.projectName,
        }))
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Could not load'))
      .finally(() => setLoading(false))
  }, [prospectId])

  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))
  const price = Number(form.totalPrice) || 0
  const pct = Math.min(100, Math.max(0, Number(form.depositPercent) || 0))
  const deposit = Math.round(price * pct) / 100

  function pickPlan(id: string) {
    const p = plans.find((x) => x.id === id)
    set({ planId: id, ...(p && !form.totalPrice ? { totalPrice: String(p.priceMin) } : {}) })
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!window.confirm(
      `Create ${form.companyName} as a client${form.sendWelcome ? ` and email ${form.email} their portal login` : ''}${
        deposit > 0 ? ` with a GH₵ ${deposit.toFixed(2)} deposit invoice` : ''
      }?`
    )) return
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/leads/prospects/${prospectId}/convert`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          phone: form.phone || null,
          projectDescription: form.projectDescription || null,
          planId: form.planId || null,
          totalPrice: price,
          depositPercent: pct,
          milestones: milestones.filter((m) => m.name.trim()),
        }),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.error || 'Could not convert')
      setDone(d)
      onDone()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not convert')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-foreground/30 p-4 sm:p-10" onClick={onClose}>
      <div
        className="w-full max-w-2xl rounded-2xl border border-border bg-card p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Convert to client"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl">Convert to client</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Creates the company, their portal login, the project with milestones and a deposit invoice, all in one go.
            </p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>

        {loading ? (
          <Loader2 className="mx-auto my-16 h-6 w-6 animate-spin text-muted-foreground" />
        ) : done ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              {form.companyName} is now a client.{' '}
              {done.existingUser
                ? `${form.email} already had a portal account, so it was linked to the new company.`
                : form.sendWelcome
                  ? done.emailed
                    ? `A welcome email with their login link${done.invoiceId ? ' and deposit invoice' : ''} went to ${form.email}.`
                    : 'The welcome email could not be sent. Use “Reset password” on their user page to resend a login link.'
                  : 'No email was sent. Send the invoice and a login link when you are ready.'}
            </div>
            <div className="flex flex-wrap gap-2 text-sm">
              <Link href={`/admin/companies/${done.companyId}`} className="rounded-lg border border-border px-4 py-2 hover:bg-muted">Open company</Link>
              <Link href={`/admin/projects/${done.projectId}`} className="rounded-lg border border-border px-4 py-2 hover:bg-muted">Open project</Link>
              {done.invoiceId && (
                <Link href={`/admin/invoices/${done.invoiceId}`} className="rounded-lg border border-border px-4 py-2 hover:bg-muted">Open invoice</Link>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-6">
            {notes.length > 0 && (
              <div className="rounded-lg border border-gold/40 bg-gold/5 p-3 text-sm">
                <p className="text-xs font-medium text-muted-foreground">What they told us</p>
                {notes.map((n, i) => (
                  <p key={i} className="mt-1">“{n}”</p>
                ))}
              </div>
            )}

            <fieldset className="grid gap-3 sm:grid-cols-2">
              <legend className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Client</legend>
              <label className="space-y-1 sm:col-span-2">
                <span className="text-xs text-muted-foreground">Company / organisation name</span>
                <input className={field} value={form.companyName} onChange={(e) => set({ companyName: e.target.value })} required />
              </label>
              <label className="space-y-1">
                <span className="text-xs text-muted-foreground">Contact first name</span>
                <input className={field} value={form.firstName} onChange={(e) => set({ firstName: e.target.value })} required />
              </label>
              <label className="space-y-1">
                <span className="text-xs text-muted-foreground">Contact last name</span>
                <input className={field} value={form.lastName} onChange={(e) => set({ lastName: e.target.value })} required />
              </label>
              <label className="space-y-1">
                <span className="text-xs text-muted-foreground">Email (portal login)</span>
                <input type="email" className={field} value={form.email} onChange={(e) => set({ email: e.target.value })} required />
              </label>
              <label className="space-y-1">
                <span className="text-xs text-muted-foreground">Phone</span>
                <input className={field} value={form.phone} onChange={(e) => set({ phone: e.target.value })} />
              </label>
            </fieldset>

            <fieldset className="space-y-3">
              <legend className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Project</legend>
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="space-y-1 sm:col-span-2">
                  <span className="text-xs text-muted-foreground">Project name</span>
                  <input className={field} value={form.projectName} onChange={(e) => set({ projectName: e.target.value })} required />
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-muted-foreground">Start date</span>
                  <input type="date" className={field} value={form.startDate} onChange={(e) => set({ startDate: e.target.value })} required />
                </label>
              </div>
              <label className="block space-y-1">
                <span className="text-xs text-muted-foreground">Scope / notes for the client (optional)</span>
                <textarea rows={2} className={field} value={form.projectDescription} onChange={(e) => set({ projectDescription: e.target.value })} />
              </label>
              <div className="space-y-2">
                <span className="text-xs text-muted-foreground">Milestones (the client sees these in their portal)</span>
                {milestones.map((m, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      className={field}
                      value={m.name}
                      onChange={(e) => setMilestones(milestones.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))}
                      aria-label={`Milestone ${i + 1}`}
                    />
                    <label className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                      week
                      <input
                        type="number"
                        min={0}
                        max={104}
                        className="w-16 rounded-lg border border-border bg-background px-2 py-2 text-sm"
                        value={m.weeks}
                        onChange={(e) => setMilestones(milestones.map((x, j) => (j === i ? { ...x, weeks: Number(e.target.value) || 0 } : x)))}
                      />
                    </label>
                    <button type="button" onClick={() => setMilestones(milestones.filter((_, j) => j !== i))} className="rounded-lg p-2 text-muted-foreground hover:bg-muted" aria-label="Remove milestone">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setMilestones([...milestones, { name: '', weeks: (milestones.at(-1)?.weeks ?? 0) + 1 }])}
                  className="inline-flex items-center gap-1 text-xs font-medium text-foreground"
                >
                  <Plus className="h-3.5 w-3.5" /> Add milestone
                </button>
              </div>
            </fieldset>

            <fieldset className="space-y-3">
              <legend className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Price and deposit</legend>
              <label className="block space-y-1">
                <span className="text-xs text-muted-foreground">Service plan (optional, fills the price)</span>
                <select className={field} value={form.planId} onChange={(e) => pickPlan(e.target.value)}>
                  <option value="">— None —</option>
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label} (GH₵ {p.priceMin.toLocaleString()}
                      {p.priceMax > p.priceMin ? `–${p.priceMax.toLocaleString()}` : ''})
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="space-y-1">
                  <span className="text-xs text-muted-foreground">Agreed price (GH₵)</span>
                  <input type="number" min={0} step="0.01" className={field} value={form.totalPrice} onChange={(e) => set({ totalPrice: e.target.value })} required />
                </label>
                <label className="space-y-1">
                  <span className="text-xs text-muted-foreground">Deposit %</span>
                  <input type="number" min={0} max={100} className={field} value={form.depositPercent} onChange={(e) => set({ depositPercent: e.target.value })} />
                </label>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">Deposit invoice</span>
                  <p className="py-2 font-display text-lg">{deposit > 0 ? `GH₵ ${deposit.toFixed(2)}` : 'None'}</p>
                </div>
              </div>
            </fieldset>

            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" checked={form.sendWelcome} onChange={(e) => set({ sendWelcome: e.target.checked })} className="mt-1 h-4 w-4 accent-[hsl(var(--gold))]" />
              <span>
                Email the client now: welcome, a link to set their portal password, and the deposit invoice with a pay button (plus a short SMS).
              </span>
            </label>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex justify-end gap-2">
              <button type="button" onClick={onClose} className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-muted">Cancel</button>
              <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-foreground px-5 py-2 text-sm font-medium text-background disabled:opacity-40">
                {saving && <Loader2 className="h-4 w-4 animate-spin" />} Create client
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
