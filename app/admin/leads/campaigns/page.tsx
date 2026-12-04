'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Loader2, Plus, Send } from 'lucide-react'
import { CAMPAIGN_STATUS } from './_components/status'

interface CampaignRow {
  id: string
  name: string
  service: string
  channels: string[]
  status: 'DRAFT' | 'RUNNING' | 'PAUSED' | 'COMPLETED'
  createdAt: string
  stats: Record<string, number>
}

export default function CampaignsPage() {
  const [rows, setRows] = useState<CampaignRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/campaigns')
      .then((r) => (r.ok ? r.json() : { campaigns: [] }))
      .then((d) => setRows(d.campaigns ?? []))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-sm text-muted-foreground">
          A campaign sends up to three messages over about two weeks to approved leads. It stops for anyone who responds or
          unsubscribes.
        </p>
        <Link
          href="/admin/leads/campaigns/new"
          className="inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background"
        >
          <Plus className="h-4 w-4" /> New campaign
        </Link>
      </div>

      {loading ? (
        <Loader2 className="mx-auto mt-12 h-6 w-6 animate-spin text-muted-foreground" />
      ) : rows.length === 0 ? (
        <div className="rounded-xl border border-border bg-card py-16 text-center text-muted-foreground">
          <Send className="mx-auto mb-3 h-8 w-8 opacity-40" />
          <p>No campaigns yet.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Campaign</th>
                <th className="px-4 py-3 font-medium">Leads</th>
                <th className="px-4 py-3 font-medium">Interested</th>
                <th className="px-4 py-3 font-medium">Unsubscribed</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((c) => {
                const total = Object.values(c.stats).reduce((a, b) => a + b, 0)
                return (
                  <tr key={c.id} className="hover:bg-muted/50">
                    <td className="px-4 py-3">
                      <Link href={`/admin/leads/campaigns/${c.id}`} className="font-medium text-foreground hover:underline">
                        {c.name}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {c.channels.map((x) => (x === 'EMAIL' ? 'Email' : 'SMS')).join(' + ')} ·{' '}
                        {new Date(c.createdAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{total}</td>
                    <td className="px-4 py-3 font-medium text-foreground">{c.stats.INTERESTED ?? 0}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.stats.UNSUBSCRIBED ?? 0}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded border px-2 py-0.5 text-[10px] font-medium ${CAMPAIGN_STATUS[c.status].cls}`}>
                        {CAMPAIGN_STATUS[c.status].label}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
