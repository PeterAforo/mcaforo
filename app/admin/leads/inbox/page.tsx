'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Mail,
  Phone,
  Building2,
  Clock,
  Filter,
  Search,
  Eye,
  Archive,
  MessageSquare,
  AlertCircle,
  ShieldAlert,
  Trash2,
} from 'lucide-react'

interface Lead {
  id: string
  name: string
  email: string
  phone: string | null
  company: string | null
  service: string | null
  message: string
  status: string
  createdAt: string
}

const statusConfig: Record<string, { label: string; color: string; bg: string; border: string }> = {
  NEW: { label: 'New', color: 'text-foreground', bg: 'bg-muted', border: 'border-border' },
  READ: { label: 'Read', color: 'text-foreground', bg: 'bg-muted', border: 'border-border' },
  REPLIED: { label: 'Replied', color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200' },
  ARCHIVED: { label: 'Archived', color: 'text-muted-foreground', bg: 'bg-muted', border: 'border-border' },
  SPAM: { label: 'Spam', color: 'text-red-600', bg: 'bg-red-500/10', border: 'border-red-500/20' },
}

export default function EnquiriesPage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [checked, setChecked] = useState<Set<string>>(new Set())
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    async function fetchLeads() {
      try {
        const res = await fetch('/api/admin/contact-submissions')
        if (res.ok) {
          const data = await res.json()
          setLeads(Array.isArray(data.items) ? data.items : Array.isArray(data.submissions) ? data.submissions : Array.isArray(data) ? data : [])
        }
      } catch (error) {
        console.error('Failed to fetch leads:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchLeads()
  }, [])

  const filtered = leads.filter((lead) => {
    // "All" hides spam so real enquiries are easy to see.
    if (filter === 'ALL' ? lead.status === 'SPAM' : lead.status !== filter) return false
    if (search) {
      const q = search.toLowerCase()
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        lead.company?.toLowerCase().includes(q) ||
        lead.service?.toLowerCase().includes(q)
      )
    }
    return true
  })

  const counts = {
    ALL: leads.filter((l) => l.status !== 'SPAM').length,
    NEW: leads.filter((l) => l.status === 'NEW').length,
    READ: leads.filter((l) => l.status === 'READ').length,
    REPLIED: leads.filter((l) => l.status === 'REPLIED').length,
    ARCHIVED: leads.filter((l) => l.status === 'ARCHIVED').length,
    SPAM: leads.filter((l) => l.status === 'SPAM').length,
  }

  const allFilteredChecked = filtered.length > 0 && filtered.every((l) => checked.has(l.id))

  function toggle(id: string) {
    setChecked((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleAll() {
    setChecked(allFilteredChecked ? new Set() : new Set(filtered.map((l) => l.id)))
  }

  async function bulkStatus(status: string) {
    const ids = Array.from(checked)
    if (!ids.length) return
    setBusy(true)
    try {
      const res = await fetch('/api/admin/contact-submissions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids, status }),
      })
      if (res.ok) {
        setLeads((prev) => prev.map((l) => (checked.has(l.id) ? { ...l, status } : l)))
        setChecked(new Set())
      }
    } finally {
      setBusy(false)
    }
  }

  async function deleteSpam() {
    const ids = leads.filter((l) => l.status === 'SPAM' && (checked.size === 0 || checked.has(l.id))).map((l) => l.id)
    if (!ids.length) return
    if (!window.confirm(`Permanently delete ${ids.length} spam enquir${ids.length === 1 ? 'y' : 'ies'}? This cannot be undone.`)) return
    setBusy(true)
    try {
      const res = await fetch('/api/admin/contact-submissions', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids }),
      })
      if (res.ok) {
        const gone = new Set(ids)
        setLeads((prev) => prev.filter((l) => !gone.has(l.id)))
        setChecked(new Set())
        if (selectedLead && gone.has(selectedLead.id)) setSelectedLead(null)
      }
    } finally {
      setBusy(false)
    }
  }

  async function updateStatus(id: string, status: string) {
    try {
      await fetch('/api/admin/contact-submissions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      })
      setLeads((prev) =>
        prev.map((l) => (l.id === id ? { ...l, status } : l))
      )
      if (selectedLead?.id === id) {
        setSelectedLead((prev) => prev ? { ...prev, status } : null)
      }
    } catch (error) {
      console.error('Failed to update status:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-foreground"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">

      {/* Pipeline Tabs */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(counts).map(([key, count]) => (
          <button
            key={key}
            onClick={() => {
              setFilter(key)
              setChecked(new Set())
            }}
            className={`px-4 py-2 text-xs font-medium rounded-lg border transition-all ${
              filter === key
                ? 'bg-foreground/[0.06] text-foreground border-foreground/20'
                : 'text-muted-foreground border-border hover:bg-muted'
            }`}
          >
            {key === 'ALL' ? 'All' : statusConfig[key]?.label || key}
            <span className="ml-2 text-[10px] opacity-60">{count}</span>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search enquiries by name, email, company..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 text-sm bg-card border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground/20 focus:ring-1 focus:ring-gold/30"
        />
      </div>

      {/* Bulk actions */}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <label className="flex items-center gap-2 text-muted-foreground">
          <input type="checkbox" checked={allFilteredChecked} onChange={toggleAll} className="h-4 w-4 accent-[hsl(var(--gold))]" />
          Select all shown
        </label>
        <span className="text-xs text-muted-foreground">{checked.size} selected</span>
        <div className="ml-auto flex flex-wrap gap-2">
          {filter !== 'SPAM' && (
            <button
              disabled={busy || checked.size === 0}
              onClick={() => bulkStatus('SPAM')}
              className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-40"
            >
              <ShieldAlert className="h-3.5 w-3.5" /> Mark as spam
            </button>
          )}
          {filter === 'SPAM' && (
            <button
              disabled={busy || checked.size === 0}
              onClick={() => bulkStatus('NEW')}
              className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-40"
            >
              Not spam
            </button>
          )}
          <button
            disabled={busy || checked.size === 0}
            onClick={() => bulkStatus('ARCHIVED')}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-40"
          >
            <Archive className="h-3.5 w-3.5" /> Archive
          </button>
          {filter === 'SPAM' && counts.SPAM > 0 && (
            <button
              disabled={busy}
              onClick={deleteSpam}
              className="flex items-center gap-1.5 rounded-lg border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-500/10 disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" /> {checked.size ? 'Delete selected spam' : 'Delete all spam'}
            </button>
          )}
        </div>
      </div>

      {/* Layout: List + Detail */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Leads List */}
        <div className="lg:col-span-2 space-y-2 max-h-[70vh] overflow-y-auto pr-1">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-40" />
              <p>No enquiries here</p>
            </div>
          ) : (
            filtered.map((lead) => {
              const sc = statusConfig[lead.status] || statusConfig.NEW
              const isSelected = selectedLead?.id === lead.id
              return (
                <div key={lead.id} className="flex items-start gap-2">
                <input
                  type="checkbox"
                  aria-label={`Select ${lead.name}`}
                  checked={checked.has(lead.id)}
                  onChange={() => toggle(lead.id)}
                  className="mt-4 h-4 w-4 shrink-0 accent-[hsl(var(--gold))]"
                />
                <button
                  onClick={() => setSelectedLead(lead)}
                  className={`flex-1 min-w-0 text-left p-4 rounded-lg border transition-all ${
                    isSelected
                      ? 'border-foreground/20 bg-foreground/[0.03]'
                      : 'border-border bg-card hover:bg-muted'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground truncate">{lead.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{lead.email}</p>
                      {lead.company && (
                        <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                          <Building2 className="h-3 w-3" /> {lead.company}
                        </p>
                      )}
                    </div>
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded border ${sc.bg} ${sc.color} ${sc.border}`}>
                      {sc.label}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(lead.createdAt).toLocaleDateString()}
                  </p>
                </button>
                </div>
              )
            })
          )}
        </div>

        {/* Detail Panel */}
        <div className="lg:col-span-3">
          {selectedLead ? (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="p-5 border-b border-border">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">{selectedLead.name}</h3>
                    <div className="flex flex-wrap gap-3 mt-2 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5" /> {selectedLead.email}
                      </span>
                      {selectedLead.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5" /> {selectedLead.phone}
                        </span>
                      )}
                      {selectedLead.company && (
                        <span className="flex items-center gap-1">
                          <Building2 className="h-3.5 w-3.5" /> {selectedLead.company}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {selectedLead.status === 'NEW' && (
                      <button
                        onClick={() => updateStatus(selectedLead.id, 'READ')}
                        className="p-2 text-muted-foreground hover:text-foreground border border-border rounded-lg hover:bg-muted transition-all"
                        title="Mark as Read"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      onClick={() => updateStatus(selectedLead.id, 'REPLIED')}
                      className="p-2 text-muted-foreground hover:text-muted-foreground border border-border rounded-lg hover:bg-emerald-50 transition-all"
                      title="Mark as Replied"
                    >
                      <MessageSquare className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => updateStatus(selectedLead.id, 'ARCHIVED')}
                      className="p-2 text-muted-foreground hover:text-foreground/80 border border-border rounded-lg hover:bg-muted transition-all"
                      title="Archive"
                    >
                      <Archive className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              {selectedLead.service && (
                <div className="px-5 py-3 border-b border-border bg-card">
                  <span className="text-xs text-muted-foreground">Service Interest:</span>
                  <span className="text-sm text-foreground ml-2">{selectedLead.service}</span>
                </div>
              )}

              <div className="p-5">
                <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Message</h4>
                <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">{selectedLead.message}</p>
              </div>

              <div className="px-5 py-3 border-t border-border bg-card">
                <span className="text-xs text-muted-foreground">
                  Submitted {new Date(selectedLead.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-card flex items-center justify-center min-h-[400px]">
              <div className="text-center text-muted-foreground">
                <Mail className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">Select an enquiry to view details</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
