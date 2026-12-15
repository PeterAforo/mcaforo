'use client'

import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'

type Channels = { email: boolean; sms: boolean; whatsapp: boolean }

const ROWS: { key: keyof Channels; title: string; text: string }[] = [
  { key: 'email', title: 'Email', text: 'Invoices, payment receipts and project milestone updates.' },
  { key: 'sms', title: 'SMS', text: 'Short reminders before an invoice is due and when a milestone is done.' },
  {
    key: 'whatsapp',
    title: 'WhatsApp',
    text: 'The same updates on WhatsApp. By switching this on you agree to receive these messages from McAforo on WhatsApp. You can switch it off any time.',
  },
]

export function NotificationChannels() {
  const { toast } = useToast()
  const [channels, setChannels] = useState<Channels | null>(null)
  const [phone, setPhone] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/portal/notification-channels')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return
        setChannels(d.channels)
        setPhone(d.phone ?? '')
      })
  }, [])

  async function save(next: Partial<Channels> & { phone?: string }) {
    setSaving(true)
    try {
      const res = await fetch('/api/portal/notification-channels', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.error || 'Could not save')
      setChannels(d.channels)
      toast({ title: 'Saved', description: 'Your notification choices were updated.' })
    } catch (e) {
      toast({ title: 'Could not save', description: e instanceof Error ? e.message : '', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  if (!channels) return <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />

  return (
    <div className="space-y-5">
      {ROWS.map((r) => (
        <div key={r.key} className="flex items-start justify-between gap-4">
          <div>
            <p className="font-medium">{r.title}</p>
            <p className="text-sm text-muted-foreground">{r.text}</p>
          </div>
          <Switch
            checked={channels[r.key]}
            disabled={saving || ((r.key === 'sms' || r.key === 'whatsapp') && !phone.trim() && !channels[r.key])}
            onCheckedChange={(v) => save({ [r.key]: v })}
            aria-label={r.title}
          />
        </div>
      ))}
      <div className="space-y-2 border-t pt-4">
        <p className="text-sm font-medium">Mobile number for SMS and WhatsApp</p>
        <div className="flex gap-2">
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+233 24 000 0000" className="max-w-xs" />
          <Button variant="outline" size="sm" disabled={saving} onClick={() => save({ phone })}>
            Save number
          </Button>
        </div>
      </div>
    </div>
  )
}
