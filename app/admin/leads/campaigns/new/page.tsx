'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { CampaignEditor, emptyForm, type CampaignForm } from '../_components/editor'

export default function NewCampaignPage() {
  const router = useRouter()
  const [form, setForm] = useState<CampaignForm>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function save() {
    setSaving(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, businessType: form.businessType || null }),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.error || 'Could not save')
      router.push(`/admin/leads/campaigns/${d.campaign.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save')
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl">New campaign</h2>
        <Link href="/admin/leads/campaigns" className="text-sm text-muted-foreground hover:text-foreground">
          Cancel
        </Link>
      </div>
      <CampaignEditor value={form} onChange={setForm} />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex items-center gap-3">
        <button
          onClick={save}
          disabled={saving}
          className="rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background disabled:opacity-40"
        >
          {saving ? 'Saving…' : 'Save draft'}
        </button>
        <p className="text-xs text-muted-foreground">Nothing is sent until you approve and start the campaign.</p>
      </div>
    </div>
  )
}
