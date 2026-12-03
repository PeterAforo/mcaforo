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

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)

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
    if (filter !== 'ALL' && lead.status !== filter) return false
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
    ALL: leads.length,
    NEW: leads.filter((l) => l.status === 'NEW').length,
    READ: leads.filter((l) => l.status === 'READ').length,
    REPLIED: leads.filter((l) => l.status === 'REPLIED').length,
    ARCHIVED: leads.filter((l) => l.status === 'ARCHIVED').length,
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
      <div>
        <h1 className="text-2xl font-bold text-foreground">CRM &mdash; Leads</h1>
        <p className="text-muted-foreground mt-1">Manage contact submissions and lead pipeline</p>
      </div>

      {/* Pipeline Tabs */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(counts).map(([key, count]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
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
          placeholder="Search leads by name, email, company..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 text-sm bg-card border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground/20 focus:ring-1 focus:ring-gold/30"
        />
      </div>

      {/* Layout: List + Detail */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Leads List */}
        <div className="lg:col-span-2 space-y-2 max-h-[70vh] overflow-y-auto pr-1">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-40" />
              <p>No leads found</p>
            </div>
          ) : (
            filtered.map((lead) => {
              const sc = statusConfig[lead.status] || statusConfig.NEW
              const isSelected = selectedLead?.id === lead.id
              return (
                <button
                  key={lead.id}
                  onClick={() => setSelectedLead(lead)}
                  className={`w-full text-left p-4 rounded-lg border transition-all ${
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
                <p className="text-sm">Select a lead to view details</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
