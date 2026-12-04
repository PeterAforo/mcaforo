'use client'

import { use, useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AlertCircle, ArrowLeft, Loader2, Pause, Play, Send, UserPlus } from 'lucide-react'
import { CampaignEditor, type CampaignForm, field } from '../_components/editor'
import { CAMPAIGN_STATUS, RECIPIENT_STATUS } from '../_components/status'

interface Recipient {
  id: string
  status: string
  nextStep: number
  nextSendAt: string | null
  lastSentAt: string | null
  respondedAt: string | null
  response: string | null
  responseNote: string | null
  prospect: { id: string; name: string; email: string | null; phone: string | null; city: string | null }
  messages: { id: string; channel: string; status: string; error: string | null; stepNumber: number; sentAt: string }[]
}

interface Detail {
  campaign: {
    id: string
    name: string
    service: string
    businessType: string | null
    channels: ('EMAIL' | 'SMS')[]
    status: 'DRAFT' | 'RUNNING' | 'PAUSED' | 'COMPLETED'
    dailyLimit: number
    approvedAt: string | null
    steps: { stepNumber: number; delayDays: number; emailSubject: string | null; emailBody: string | null; smsBody: string | null }[]
  }
  recipients: Recipient[]
  stats: Record<string, number>
  sent: Record<string, number>
  eligible: number
  providers: { email: { ok: boolean; reason?: string }; sms: { ok: boolean; reason?: string } }
}

function toForm(d: Detail['campaign']): CampaignForm {
  return {
    name: d.name,
    service: d.service,
    businessType: d.businessType ?? '',
    channels: d.channels,
    dailyLimit: d.dailyLimit,
    steps: d.steps.map((s) => ({
      delayDays: s.delayDays,
      emailSubject: s.emailSubject ?? '',
      emailBody: s.emailBody ?? '',
      smsBody: s.smsBody ?? '',
    })),
  }
}

export default function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [data, setData] = useState<Detail | null>(null)
  const [form, setForm] = useState<CampaignForm | null>(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const [testTo, setTestTo] = useState({ email: '', phone: '', step: 0 })

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/campaigns/${id}`)
    if (!res.ok) return
    const d: Detail = await res.json()
    setData(d)
    setForm((f) => f ?? toForm(d.campaign))
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  async function act(action: string, extra: Record<string, unknown> = {}) {
    setBusy(true)
    setMsg(null)
    try {
      const res = await fetch(`/api/admin/campaigns/${id}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...extra }),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.error || 'Something went wrong')
      return d
    } catch (e) {
      setMsg({ kind: 'error', text: e instanceof Error ? e.message : 'Something went wrong' })
      return null
    } finally {
      setBusy(false)
      load()
    }
  }

  async function save() {
    if (!form) return
    setBusy(true)
    setMsg(null)
    try {
      const res = await fetch(`/api/admin/campaigns/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, businessType: form.businessType || null }),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.error || 'Could not save')
      setMsg({ kind: 'ok', text: 'Saved.' })
      load()
    } catch (e) {
      setMsg({ kind: 'error', text: e instanceof Error ? e.message : 'Could not save' })
    } finally {
      setBusy(false)
    }
  }

  async function start() {
    if (!data) return
    const ok = window.confirm(
      `Approve and start "${data.campaign.name}"?\n\n${data.eligible} approved lead${data.eligible === 1 ? '' : 's'} will get up to ${
        data.campaign.steps.length
      } messages by ${data.campaign.channels.map((c) => (c === 'EMAIL' ? 'email' : 'SMS')).join(' and ')}, at most ${
        data.campaign.dailyLimit
      } new leads a day, 8am–6pm Mon–Sat.`
    )
    if (!ok) return
    await save()
    const d = await act('start')
    if (d) setMsg({ kind: 'ok', text: `Campaign started with ${d.enrolled} leads. Messages go out in the sending window.` })
  }

  async function remove() {
    if (!window.confirm('Delete this draft campaign?')) return
    const res = await fetch(`/api/admin/campaigns/${id}`, { method: 'DELETE' })
    if (res.ok) router.push('/admin/leads/campaigns')
  }

  async function test() {
    const d = await act('test', { stepNumber: testTo.step, email: testTo.email || null, phone: testTo.phone || null })
    if (d) {
      const lines = (d.results as { channel: string; to: string; ok: boolean; error?: string }[]).map(
        (r) => `${r.channel === 'EMAIL' ? 'Email' : 'SMS'} to ${r.to}: ${r.ok ? 'sent' : r.error}`
      )
      setMsg({ kind: d.ok ? 'ok' : 'error', text: lines.join(' · ') || 'Nothing to send for those details.' })
    }
  }

  if (!data || !form) return <Loader2 className="mx-auto mt-16 h-6 w-6 animate-spin text-muted-foreground" />
  const c = data.campaign
  const editable = c.status === 'DRAFT' || c.status === 'PAUSED'
  const total = Object.values(data.stats).reduce((a, b) => a + b, 0)
  const providerIssues = [
    c.channels.includes('EMAIL') && !data.providers.email.ok ? `Email isn't set up: ${data.providers.email.reason}.` : null,
    c.channels.includes('SMS') && !data.providers.sms.ok ? `SMS isn't set up: ${data.providers.sms.reason}.` : null,
  ].filter(Boolean)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href="/admin/leads/campaigns" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3 w-3" /> Campaigns
          </Link>
          <h2 className="mt-1 flex items-center gap-3 font-display text-2xl">
            {c.name}
            <span className={`rounded border px-2 py-0.5 font-sans text-[10px] font-medium ${CAMPAIGN_STATUS[c.status].cls}`}>
              {CAMPAIGN_STATUS[c.status].label}
            </span>
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {c.status === 'DRAFT' && (
            <>
              <button onClick={remove} disabled={busy} className="rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground hover:bg-muted">
                Delete draft
              </button>
              <button onClick={save} disabled={busy} className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted">
                Save draft
              </button>
              <button
                onClick={start}
                disabled={busy || data.eligible === 0 || providerIssues.length > 0}
                className="inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-40"
              >
                <Play className="h-4 w-4" /> Approve &amp; start
              </button>
            </>
          )}
          {c.status === 'RUNNING' && (
            <>
              <button onClick={() => act('enroll').then((d) => d && setMsg({ kind: 'ok', text: `${d.enrolled} newly approved leads added.` }))} disabled={busy} className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted">
                <UserPlus className="h-4 w-4" /> Add newly approved leads ({data.eligible})
              </button>
              <button onClick={() => act('pause')} disabled={busy} className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted">
                <Pause className="h-4 w-4" /> Pause
              </button>
            </>
          )}
          {c.status === 'PAUSED' && (
            <>
              <button onClick={save} disabled={busy} className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted">
                Save changes
              </button>
              <button onClick={() => act('resume')} disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background">
                <Play className="h-4 w-4" /> Resume
              </button>
            </>
          )}
        </div>
      </div>

      {providerIssues.length > 0 && (
        <div className="flex gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{providerIssues.join(' ')} The campaign can be drafted but not started until this is fixed.</span>
        </div>
      )}
      {msg && (
        <div className={`rounded-lg border p-3 text-sm ${msg.kind === 'ok' ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-red-500/20 bg-red-500/10 text-red-700'}`}>
          {msg.text}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          ['Ready to add', data.eligible],
          ['In campaign', total],
          ['Interested', data.stats.INTERESTED ?? 0],
          ['Not now', data.stats.NOT_NOW ?? 0],
          ['Unsubscribed', data.stats.UNSUBSCRIBED ?? 0],
          ['Messages sent', (data.sent.EMAIL_SENT ?? 0) + (data.sent.SMS_SENT ?? 0)],
        ].map(([label, n]) => (
          <div key={label as string} className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="mt-1 font-display text-2xl">{n}</p>
          </div>
        ))}
      </div>

      <section className="rounded-xl border border-border bg-card p-5">
        <h3 className="text-sm font-medium">Send a test to yourself</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">Uses a sample business name. Response links in tests don&apos;t record anything.</p>
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <select className={`${field} w-auto`} value={testTo.step} onChange={(e) => setTestTo({ ...testTo, step: Number(e.target.value) })} aria-label="Which message">
            {c.steps.map((s) => (
              <option key={s.stepNumber} value={s.stepNumber}>
                Message {s.stepNumber + 1}
              </option>
            ))}
          </select>
          {c.channels.includes('EMAIL') && (
            <input className={`${field} w-56`} placeholder="your@email.com" value={testTo.email} onChange={(e) => setTestTo({ ...testTo, email: e.target.value })} />
          )}
          {c.channels.includes('SMS') && (
            <input className={`${field} w-44`} placeholder="024 000 0000" value={testTo.phone} onChange={(e) => setTestTo({ ...testTo, phone: e.target.value })} />
          )}
          <button onClick={test} disabled={busy} className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium hover:bg-muted">
            <Send className="h-4 w-4" /> Send test
          </button>
        </div>
      </section>

      {c.status !== 'DRAFT' && (
        <section className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="border-b border-border px-5 py-3">
            <h3 className="text-sm font-medium">Leads in this campaign</h3>
          </div>
          {data.recipients.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">No leads yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Business</th>
                    <th className="px-4 py-2.5 font-medium">Progress</th>
                    <th className="px-4 py-2.5 font-medium">Response</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.recipients.map((r) => {
                    const failed = r.messages.find((m) => m.status === 'FAILED')
                    return (
                      <tr key={r.id}>
                        <td className="px-4 py-3">
                          <p className="font-medium">{r.prospect.name}</p>
                          <p className="text-xs text-muted-foreground">{[r.prospect.email, r.prospect.phone].filter(Boolean).join(' · ')}</p>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {Math.min(r.nextStep, c.steps.length)} of {c.steps.length} sent
                          {r.status === 'ACTIVE' && r.nextSendAt && <> · next {new Date(r.nextSendAt).toLocaleDateString()}</>}
                          {failed && <p className="text-red-600">{failed.error}</p>}
                        </td>
                        <td className="max-w-[260px] px-4 py-3 text-xs">
                          {r.response ? (
                            <>
                              <p className="font-medium">
                                {r.response === 'CALLBACK' ? 'Asked for a call' : r.response === 'INTERESTED' ? 'Interested' : r.response === 'NOT_NOW' ? 'Not now' : 'Unsubscribed'}
                              </p>
                              {r.responseNote && <p className="text-muted-foreground">“{r.responseNote}”</p>}
                            </>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`whitespace-nowrap rounded border px-2 py-0.5 text-[10px] font-medium ${RECIPIENT_STATUS[r.status]?.cls}`}>
                            {RECIPIENT_STATUS[r.status]?.label ?? r.status}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <section className="space-y-3">
        <h3 className="font-display text-lg">Messages</h3>
        {!editable && <p className="text-xs text-muted-foreground">Pause the campaign to change its messages.</p>}
        <CampaignEditor value={form} onChange={setForm} offerLocked={c.status !== 'DRAFT'} disabled={!editable} />
      </section>
    </div>
  )
}
