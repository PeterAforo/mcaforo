'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Briefcase,
  Plus,
  Eye,
  Users,
  Clock,
  MapPin,
  Building2,
  AlertCircle,
} from 'lucide-react'

interface Job {
  id: string
  slug: string
  title: string
  department: string
  location: string
  type: string
  status: string
  isFeatured: boolean
  publishedAt: string | null
  closesAt: string | null
  _count: { applications: number }
}

const statusColors: Record<string, string> = {
  DRAFT: 'bg-muted text-muted-foreground border-border',
  OPEN: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CLOSED: 'bg-red-500/10 text-red-600 border-red-500/20',
  FILLED: 'bg-gold/10 text-gold border-gold/40',
}

const typeLabels: Record<string, string> = {
  FULL_TIME: 'Full Time',
  PART_TIME: 'Part Time',
  CONTRACT: 'Contract',
  INTERNSHIP: 'Internship',
  REMOTE: 'Remote',
}

export default function AdminCareersPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('ALL')

  useEffect(() => {
    async function fetchJobs() {
      try {
        const res = await fetch('/api/admin/careers')
        if (res.ok) {
          const data = await res.json()
          setJobs(data.jobs || [])
        }
      } catch (error) {
        console.error('Failed to fetch jobs:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchJobs()
  }, [])

  const filtered = filter === 'ALL' ? jobs : jobs.filter((j) => j.status === filter)

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-foreground"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Careers Management</h1>
          <p className="text-muted-foreground mt-1">Manage job listings and applications</p>
        </div>
        <Link
          href="/admin/careers/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:shadow-lg hover:shadow-black/10 transition-all"
        >
          <Plus className="h-4 w-4" />
          New Position
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {['ALL', 'DRAFT', 'OPEN', 'CLOSED', 'FILLED'].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-2 text-xs font-medium rounded-lg border transition-all ${
              filter === s
                ? 'bg-foreground/[0.06] text-foreground border-foreground/20'
                : 'text-muted-foreground border-border hover:bg-muted'
            }`}
          >
            {s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
            <span className="ml-2 text-[10px] opacity-60">
              {s === 'ALL' ? jobs.length : jobs.filter((j) => j.status === s).length}
            </span>
          </button>
        ))}
      </div>

      {/* Jobs Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Briefcase className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p>No job listings found</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((job) => (
            <div
              key={job.id}
              className="p-5 rounded-xl border border-border bg-card hover:bg-muted transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-semibold text-foreground truncate">{job.title}</h3>
                  <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Building2 className="h-3 w-3" /> {job.department}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {job.location}
                    </span>
                    <span>{typeLabels[job.type] || job.type}</span>
                  </div>
                </div>
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded border ${statusColors[job.status] || ''}`}>
                  {job.status}
                </span>
              </div>

              <div className="flex items-center justify-between mt-4">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Users className="h-3 w-3" /> {job._count.applications} applicants
                </span>
                <div className="flex gap-2">
                  <Link
                    href={`/admin/careers/${job.id}`}
                    className="p-2 text-muted-foreground hover:text-foreground border border-border rounded-lg hover:bg-muted transition-all"
                    title="View Details"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
