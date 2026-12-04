'use client'

import { useEffect, useState } from 'react'
import { Loader2, Sparkles, Mail, MessageSquare } from 'lucide-react'

export interface StepForm {
  delayDays: number
  emailSubject: string
  emailBody: string
  smsBody: string
}

export interface CampaignForm {
  name: string
  service: string
  businessType: string
  channels: ('EMAIL' | 'SMS')[]
  dailyLimit: number
  steps: StepForm[]
}

interface Offer {
  slug: string
  title: string
  kind: 'product' | 'service'
  businessTypes: string[]
}

export const emptyForm: CampaignForm = {
  name: '',
  service: '',
  businessType: '',
  channels: ['EMAIL'],
  dailyLimit: 50,
  steps: [
    { delayDays: 0, emailSubject: '', emailBody: '', smsBody: '' },
    { delayDays: 4, emailSubject: '', emailBody: '', smsBody: '' },
    { delayDays: 10, emailSubject: '', emailBody: '', smsBody: '' },
  ],
}

const SMS_LINK_CHARS = 42 // "\nReply or opt out: https://mcaforo.com/r/xxxxxxxxxxxx"

export const field =
  'w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground/20 focus:outline-none focus:ring-1 focus:ring-gold/30 disabled:opacity-60'

const SAMPLE = { business_name: 'Bright Future Academy', city: 'Kumasi', business_type: 'school' }

function fill(t: string) {
  return t
    .replace(/\{\{\s*business_name\s*\}\}/g, SAMPLE.business_name)
    .replace(/\{\{\s*city\s*\}\}/g, SAMPLE.city)
    .replace(/\{\{\s*business_type\s*\}\}/g, SAMPLE.business_type)
}

export function CampaignEditor({
  value,
  onChange,
  offerLocked,
  disabled,
}: {
  value: CampaignForm
  onChange: (v: CampaignForm) => void
  offerLocked?: boolean
  disabled?: boolean
}) {
  const [offers, setOffers] = useState<Offer[]>([])
  const [drafting, setDrafting] = useState(false)
  const [draftNote, setDraftNote] = useState<string | null>(null)
  const [location, setLocation] = useState('')
  const [extra, setExtra] = useState('')
  const [preview, setPreview] = useState(0)

  useEffect(() => {
    fetch('/api/admin/leads/services')
      .then((r) => (r.ok ? r.json() : { services: [] }))
      .then((d) => {
        setOffers(d.services ?? [])
        if (!value.service && d.services?.[0]) onChange({ ...value, service: d.services[0].slug })
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const set = (patch: Partial<CampaignForm>) => onChange({ ...value, ...patch })
  const setStep = (i: number, patch: Partial<StepForm>) =>
    set({ steps: value.steps.map((s, j) => (j === i ? { ...s, ...patch } : s)) })
  const offer = offers.find((o) => o.slug === value.service)
  const hasEmail = value.channels.includes('EMAIL')
  const hasSms = value.channels.includes('SMS')

  function toggleChannel(c: 'EMAIL' | 'SMS') {
    const next = value.channels.includes(c) ? value.channels.filter((x) => x !== c) : [...value.channels, c]
    if (next.length) set({ channels: next })
  }

  async function draft() {
    setDrafting(true)
    setDraftNote(null)
    try {
      const res = await fetch('/api/admin/campaigns/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service: value.service,
          businessType: value.businessType || null,
          location: location || null,
          extra: extra || null,
        }),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.error || 'Could not draft')
      set({ steps: d.steps })
      setDraftNote(
        d.source === 'ai'
          ? 'Drafted by AI. Read every message and edit anything that isn’t right before saving.'
          : 'AI isn’t set up (no OPENAI_API_KEY), so a standard template was used. Edit it to suit.'
      )
    } catch (e) {
      setDraftNote(e instanceof Error ? e.message : 'Could not draft')
    } finally {
      setDrafting(false)
    }
  }

  const step = value.steps[preview]
  let dayTotal = 0

  return (
    <div className="space-y-6">
      <section className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-sm font-medium" htmlFor="c-name">Campaign name</label>
          <input
            id="c-name"
            className={field}
            value={value.name}
            onChange={(e) => set({ name: e.target.value })}
            placeholder="e.g. School system – Kumasi schools – Dec"
            disabled={disabled}
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium" htmlFor="c-offer">What to offer</label>
          <select
            id="c-offer"
            className={field}
            value={value.service}
            onChange={(e) => set({ service: e.target.value })}
            disabled={disabled || offerLocked}
          >
            {(['product', 'service'] as const).map((k) => (
              <optgroup key={k} label={k === 'product' ? 'Products' : 'Services'}>
                {offers
                  .filter((o) => o.kind === k)
                  .map((o) => (
                    <option key={o.slug} value={o.slug}>
                      {o.title}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">Approved leads found for this offer will receive the campaign.</p>
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium" htmlFor="c-type">Only this type of business <span className="font-normal text-muted-foreground">(optional)</span></label>
          <input
            id="c-type"
            className={field}
            list="c-types"
            value={value.businessType}
            onChange={(e) => set({ businessType: e.target.value })}
            placeholder="Leave blank for all"
            disabled={disabled}
          />
          <datalist id="c-types">{offer?.businessTypes.map((t) => <option key={t} value={t} />)}</datalist>
        </div>
        <div className="space-y-1.5">
          <span className="text-sm font-medium">Send by</span>
          <div className="flex gap-2">
            {(['EMAIL', 'SMS'] as const).map((c) => (
              <button
                key={c}
                type="button"
                disabled={disabled}
                onClick={() => toggleChannel(c)}
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm ${
                  value.channels.includes(c) ? 'border-gold bg-gold/10 text-foreground' : 'border-border text-muted-foreground'
                }`}
              >
                {c === 'EMAIL' ? <Mail className="h-3.5 w-3.5" /> : <MessageSquare className="h-3.5 w-3.5" />}
                {c === 'EMAIL' ? 'Email' : 'SMS'}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            WhatsApp is offered as a “Chat on WhatsApp” button in every message, so leads start the chat themselves.
          </p>
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium" htmlFor="c-limit">New leads per day</label>
          <input
            id="c-limit"
            type="number"
            min={1}
            max={500}
            className={field}
            value={value.dailyLimit}
            onChange={(e) => set({ dailyLimit: Number(e.target.value) || 1 })}
            disabled={disabled}
          />
          <p className="text-xs text-muted-foreground">
            Start low (30–50) on a new email domain. Messages only go out 8am–6pm, Monday to Saturday.
          </p>
        </div>
      </section>

      {!disabled && (
        <section className="rounded-xl border border-gold/40 bg-gold/5 p-5">
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[180px] flex-1 space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground" htmlFor="d-loc">Area (helps the AI)</label>
              <input id="d-loc" className={field} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Kumasi" />
            </div>
            <div className="min-w-[240px] flex-[2] space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground" htmlFor="d-extra">Anything to mention</label>
              <input
                id="d-extra"
                className={field}
                value={extra}
                onChange={(e) => setExtra(e.target.value)}
                placeholder="e.g. free demo this month, works offline, mobile money fees"
              />
            </div>
            <button
              type="button"
              onClick={draft}
              disabled={drafting || !value.service}
              className="inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background disabled:opacity-40"
            >
              {drafting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Write messages with AI
            </button>
          </div>
          {draftNote && <p className="mt-3 text-xs text-foreground">{draftNote}</p>}
        </section>
      )}

      <div className="grid gap-6 xl:grid-cols-5">
        <section className="space-y-4 xl:col-span-3">
          {value.steps.map((s, i) => {
            dayTotal += i === 0 ? 0 : s.delayDays
            const smsLen = s.smsBody.length + SMS_LINK_CHARS
            return (
              <div key={i} className="space-y-3 rounded-xl border border-border bg-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg">
                    {i === 0 ? 'First message' : i === 1 ? 'Follow-up' : 'Last follow-up'}
                    <span className="ml-2 text-xs font-normal text-muted-foreground">day {dayTotal}</span>
                  </h3>
                  {i > 0 && (
                    <label className="flex items-center gap-2 text-xs text-muted-foreground">
                      Send
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={s.delayDays}
                        onChange={(e) => setStep(i, { delayDays: Math.max(1, Number(e.target.value) || 1) })}
                        className="w-14 rounded border border-border bg-card px-2 py-1 text-xs"
                        disabled={disabled}
                      />
                      days after the previous one, if no reply
                    </label>
                  )}
                </div>
                {hasEmail && (
                  <>
                    <input
                      className={field}
                      value={s.emailSubject}
                      onChange={(e) => setStep(i, { emailSubject: e.target.value })}
                      placeholder="Email subject"
                      disabled={disabled}
                      onFocus={() => setPreview(i)}
                    />
                    <textarea
                      rows={7}
                      className={field}
                      value={s.emailBody}
                      onChange={(e) => setStep(i, { emailBody: e.target.value })}
                      placeholder="Email text. Use {{business_name}} and {{city}} to personalise."
                      disabled={disabled}
                      onFocus={() => setPreview(i)}
                    />
                  </>
                )}
                {hasSms && (
                  <div className="space-y-1">
                    <textarea
                      rows={2}
                      className={field}
                      value={s.smsBody}
                      onChange={(e) => setStep(i, { smsBody: e.target.value })}
                      placeholder="SMS text (a reply/opt-out link is added automatically)"
                      disabled={disabled}
                      onFocus={() => setPreview(i)}
                    />
                    <p className={`text-right text-[11px] ${smsLen > 160 ? 'text-amber-700' : 'text-muted-foreground'}`}>
                      ~{smsLen} characters with link{smsLen > 160 ? ' (sends as 2 SMS)' : ''}
                    </p>
                  </div>
                )}
              </div>
            )
          })}
        </section>

        <aside className="xl:col-span-2">
          <div className="sticky top-6 space-y-3">
            <div className="flex gap-1">
              {value.steps.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPreview(i)}
                  className={`rounded-md px-2.5 py-1 text-xs ${preview === i ? 'bg-foreground text-background' : 'text-muted-foreground hover:bg-muted'}`}
                >
                  Message {i + 1}
                </button>
              ))}
            </div>
            {hasEmail && step && (
              <div className="overflow-hidden rounded-xl border border-border bg-[#faf7f0] text-[#1a1814]">
                <div className="border-b border-[#e6dfcf] px-4 py-2.5 text-xs">
                  <span className="text-[#6b655a]">Subject: </span>
                  <span className="font-medium">{fill(step.emailSubject) || '—'}</span>
                </div>
                <div className="space-y-3 px-4 py-4 text-[13px] leading-relaxed">
                  {fill(step.emailBody)
                    .split(/\n{2,}/)
                    .filter(Boolean)
                    .map((p, k) => (
                      <p key={k} className="whitespace-pre-line">{p}</p>
                    ))}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="rounded-md bg-[#1a1814] px-3 py-1.5 text-xs font-semibold text-[#faf7f0]">Yes, I&apos;m interested</span>
                    <span className="rounded-md border border-[#d9d2c3] bg-white px-3 py-1.5 text-xs font-semibold">Chat on WhatsApp</span>
                    <span className="rounded-md border border-[#d9d2c3] bg-white px-3 py-1.5 text-xs font-semibold">Not right now</span>
                  </div>
                  <p className="border-t border-[#e6dfcf] pt-3 text-[11px] text-[#6b655a]">
                    You&apos;re receiving this because {SAMPLE.business_name} is publicly listed on Google Maps… · Unsubscribe
                  </p>
                </div>
              </div>
            )}
            {hasSms && step && (
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="mb-1 text-[11px] uppercase tracking-wider text-muted-foreground">SMS</p>
                <p className="whitespace-pre-line text-sm">
                  {fill(step.smsBody) || '—'}
                  {'\n'}Reply or opt out: mcaforo.com/r/…
                </p>
              </div>
            )}
            <p className="text-[11px] text-muted-foreground">Preview uses a sample lead: {SAMPLE.business_name}, {SAMPLE.city}.</p>
          </div>
        </aside>
      </div>
    </div>
  )
}
