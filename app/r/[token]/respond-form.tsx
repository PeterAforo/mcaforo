'use client'

import { useState } from 'react'

type Action = 'interested' | 'callback' | 'not_now' | 'unsubscribe'

const OPTIONS: { value: Action; label: string; hint: string }[] = [
  { value: 'interested', label: "Yes, I'm interested", hint: 'We will contact you to arrange a short chat or demo.' },
  { value: 'callback', label: 'Please call me', hint: 'Tell us a good time and number if different.' },
  { value: 'not_now', label: 'Not right now', hint: "We'll stop this set of messages." },
  { value: 'unsubscribe', label: 'Unsubscribe', hint: 'We will never contact you again, by email or SMS.' },
]

const DONE: Record<Action, { title: string; body: string }> = {
  interested: { title: 'Thank you!', body: 'Someone from McAforo will be in touch shortly, usually within one working day.' },
  callback: { title: 'Thank you!', body: 'We will call you back, usually within one working day.' },
  not_now: { title: 'No problem', body: "We won't send any more messages about this. Thanks for letting us know." },
  unsubscribe: { title: "You're unsubscribed", body: 'We have removed your details from our outreach list and will not contact you again.' },
}

export function RespondForm({
  token,
  businessName,
  offer,
  initialAction,
  alreadyUnsubscribed,
  whatsapp,
}: {
  token: string
  businessName: string
  offer: string
  initialAction?: string
  alreadyUnsubscribed: boolean
  whatsapp: string
}) {
  const valid = OPTIONS.some((o) => o.value === initialAction)
  const [choice, setChoice] = useState<Action>(valid ? (initialAction as Action) : 'interested')
  const [note, setNote] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>(alreadyUnsubscribed ? 'done' : 'idle')
  const [error, setError] = useState('')
  const doneAction: Action = alreadyUnsubscribed && state === 'done' && !error ? 'unsubscribe' : choice

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setState('sending')
    try {
      const res = await fetch('/api/outreach/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, action: choice, note: note || undefined }),
      })
      const d = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(d.error || 'Something went wrong')
      setState('done')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setState('error')
    }
  }

  if (state === 'done') {
    const d = DONE[doneAction]
    return (
      <div className="mt-10">
        <h1 className="font-display text-3xl font-medium tracking-tight">{d.title}</h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">{d.body}</p>
        {(doneAction === 'interested' || doneAction === 'callback') && (
          <a
            href={whatsapp}
            className="mt-6 inline-block rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-medium"
          >
            Or chat with us now on WhatsApp
          </a>
        )}
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="mt-10">
      <h1 className="font-display text-3xl font-medium tracking-tight">Hello {businessName}</h1>
      <p className="mt-3 leading-relaxed text-muted-foreground">
        Thanks for reading our message about <strong className="text-foreground">{offer}</strong>. Let us know what you&apos;d like
        to do.
      </p>

      <fieldset className="mt-8 space-y-2.5">
        <legend className="sr-only">Your response</legend>
        {OPTIONS.map((o) => (
          <label
            key={o.value}
            className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors ${
              choice === o.value ? 'border-gold bg-gold/5' : 'border-border bg-card hover:bg-muted'
            }`}
          >
            <input
              type="radio"
              name="choice"
              value={o.value}
              checked={choice === o.value}
              onChange={() => setChoice(o.value)}
              className="mt-1 accent-[hsl(var(--gold))]"
            />
            <span>
              <span className="block font-medium">{o.label}</span>
              <span className="block text-sm text-muted-foreground">{o.hint}</span>
            </span>
          </label>
        ))}
      </fieldset>

      {(choice === 'interested' || choice === 'callback') && (
        <div className="mt-5 space-y-1.5">
          <label htmlFor="note" className="text-sm font-medium">
            Anything you&apos;d like us to know? <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <textarea
            id="note"
            rows={3}
            maxLength={1000}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Best time to call, or what you need"
            className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold/40"
          />
        </div>
      )}

      {state === 'error' && <p className="mt-4 text-sm text-red-600">{error}</p>}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={state === 'sending'}
          className="rounded-lg bg-foreground px-6 py-3 text-sm font-medium text-background disabled:opacity-50"
        >
          {state === 'sending' ? 'Sending…' : 'Confirm'}
        </button>
        <a href={whatsapp} className="text-sm font-medium underline underline-offset-4">
          Chat on WhatsApp instead
        </a>
      </div>
    </form>
  )
}
