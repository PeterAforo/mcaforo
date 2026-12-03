'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Users,
  Building2,
  FolderKanban,
  Ticket,
  FileText,
  ArrowUpRight,
  Plus,
  Mail,
  PenLine,
  ChevronRight,
} from 'lucide-react'

import { cn } from '@/lib/utils'

interface DashboardStats {
  totalCompanies: number
  totalUsers: number
  activeProjects: number
  openTickets: number
  pendingInvoices: number
  monthlyRevenue: number
}

interface RecentTicket {
  id: string
  subject: string
  status: string
  priority: string
  createdAt: string
  company: { name: string }
}

interface RecentProject {
  id: string
  name: string
  status: string
  company: { name: string }
}

const statusStyles: Record<string, string> = {
  OPEN: 'bg-sky-50 text-sky-800 ring-sky-200',
  IN_PROGRESS: 'bg-violet-50 text-violet-800 ring-violet-200',
  WAITING_ON_CLIENT: 'bg-amber-50 text-amber-800 ring-amber-200',
  RESOLVED: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  CLOSED: 'bg-muted text-muted-foreground ring-border',
  PLANNING: 'bg-sky-50 text-sky-800 ring-sky-200',
  ON_HOLD: 'bg-amber-50 text-amber-800 ring-amber-200',
  COMPLETED: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  CANCELLED: 'bg-red-50 text-red-700 ring-red-200',
}

const priorityDot: Record<string, string> = {
  LOW: 'bg-stone-300',
  MEDIUM: 'bg-sky-500',
  HIGH: 'bg-amber-500',
  URGENT: 'bg-red-500',
}

function titleCase(value: string) {
  return value
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function StatusPill({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ring-inset',
        statusStyles[status] ?? 'bg-muted text-muted-foreground ring-border'
      )}
    >
      {titleCase(status)}
    </span>
  )
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalCompanies: 0,
    totalUsers: 0,
    activeProjects: 0,
    openTickets: 0,
    pendingInvoices: 0,
    monthlyRevenue: 0,
  })
  const [firstName, setFirstName] = useState('')
  const [recentTickets, setRecentTickets] = useState<RecentTicket[]>([])
  const [recentProjects, setRecentProjects] = useState<RecentProject[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [statsRes, ticketsRes, projectsRes, meRes] = await Promise.all([
          fetch('/api/admin/stats'),
          fetch('/api/tickets?limit=5'),
          fetch('/api/projects?limit=5'),
          fetch('/api/auth/me'),
        ])

        if (statsRes.ok) setStats(await statsRes.json())
        if (ticketsRes.ok) setRecentTickets((await ticketsRes.json()).tickets || [])
        if (projectsRes.ok) setRecentProjects((await projectsRes.json()).projects || [])
        if (meRes.ok) setFirstName((await meRes.json()).user?.firstName || '')
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const kpis = [
    { title: 'Active projects', value: stats.activeProjects, icon: FolderKanban, href: '/admin/projects' },
    { title: 'Open tickets', value: stats.openTickets, icon: Ticket, href: '/admin/tickets' },
    { title: 'Unpaid invoices', value: stats.pendingInvoices, icon: FileText, href: '/admin/invoices' },
    { title: 'Client companies', value: stats.totalCompanies, icon: Building2, href: '/admin/companies' },
    { title: 'Users', value: stats.totalUsers, icon: Users, href: '/admin/users' },
  ]

  const actions = [
    { label: 'New project', href: '/admin/projects/new', icon: Plus },
    { label: 'Create invoice', href: '/admin/invoices/new', icon: FileText },
    { label: 'Write a blog post', href: '/admin/blog', icon: PenLine },
    { label: 'Check new leads', href: '/admin/leads', icon: Mail },
  ]

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="h-16 w-72 animate-pulse rounded-lg bg-muted" />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className={cn(
                'h-36 animate-pulse rounded-2xl bg-muted',
                i === 0 && 'col-span-2 lg:col-span-2',
                i === 6 && 'col-span-2 lg:col-span-1'
              )}
            />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{today}</p>
          <h1 className="mt-1 font-display text-3xl font-medium tracking-tight text-foreground md:text-4xl">
            {greeting()}
            {firstName ? `, ${firstName}` : ''}.
          </h1>
          <p className="mt-2 text-muted-foreground">Here’s how McAforo is doing today.</p>
        </div>
        <Link
          href="/admin/leads"
          className="inline-flex items-center gap-2 self-start rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 sm:self-auto"
        >
          <Mail className="h-4 w-4" />
          View leads
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {/* Revenue: the headline number */}
        <Link
          href="/admin/payments"
          className="group relative col-span-2 overflow-hidden rounded-2xl bg-[#0F1522] p-6 text-[#FBF9F5] shadow-sm lg:col-span-2"
        >
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#C99A3B]/20 blur-3xl" />
          <div className="relative flex h-full flex-col justify-between gap-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-white/60">Revenue this month</span>
              <ArrowUpRight className="h-4 w-4 text-white/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#C99A3B]" />
            </div>
            <div>
              <div className="font-display text-4xl font-medium tracking-tight md:text-5xl">
                <span className="mr-2 align-top text-lg text-[#C99A3B] md:text-xl">GH₵</span>
                {stats.monthlyRevenue.toLocaleString('en-GH')}
              </div>
              <p className="mt-2 text-sm text-white/50">Payments received since the 1st</p>
            </div>
          </div>
        </Link>

        {kpis.map((kpi) => (
          <Link
            key={kpi.title}
            href={kpi.href}
            className="group rounded-2xl border border-border bg-card p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-gold/40 hover:shadow-md sm:p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{kpi.title}</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-foreground/70 transition-colors group-hover:bg-gold/10 group-hover:text-gold">
                <kpi.icon className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-4 font-display text-3xl sm:mt-6 font-medium tracking-tight text-foreground">
              {kpi.value.toLocaleString()}
            </div>
          </Link>
        ))}

        {/* Quick actions */}
        <div className="col-span-2 rounded-2xl border border-border bg-card p-5 shadow-sm lg:col-span-1">
          <p className="text-sm text-muted-foreground">Quick actions</p>
          <div className="mt-3 space-y-1">
            {actions.map((a) => (
              <Link
                key={a.label}
                href={a.href}
                className="group flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm text-foreground transition-colors hover:bg-muted"
              >
                <a.icon className="h-4 w-4 text-gold" />
                <span className="flex-1">{a.label}</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card shadow-sm">
          <header className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="text-[15px] font-semibold text-foreground">Recent tickets</h2>
              <p className="text-xs text-muted-foreground">Latest support requests from clients</p>
            </div>
            <Link
              href="/admin/tickets"
              className="inline-flex items-center gap-1 text-sm font-medium text-gold hover:text-foreground"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </header>
          {recentTickets.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <Ticket className="mx-auto mb-3 h-8 w-8 text-border" />
              <p className="text-sm font-medium text-foreground">No tickets yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                When a client asks for help, it will show up here.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {recentTickets.map((ticket) => (
                <li key={ticket.id}>
                  <Link
                    href={`/admin/tickets/${ticket.id}`}
                    className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-muted/60"
                  >
                    <span
                      title={`${titleCase(ticket.priority)} priority`}
                      className={cn('h-2 w-2 shrink-0 rounded-full', priorityDot[ticket.priority] ?? 'bg-stone-300')}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{ticket.subject}</p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {[
                          ticket.company?.name,
                          ticket.createdAt &&
                            new Date(ticket.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                    <StatusPill status={ticket.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-card shadow-sm">
          <header className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="text-[15px] font-semibold text-foreground">Recent projects</h2>
              <p className="text-xs text-muted-foreground">Client work in progress</p>
            </div>
            <Link
              href="/admin/projects"
              className="inline-flex items-center gap-1 text-sm font-medium text-gold hover:text-foreground"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </header>
          {recentProjects.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <FolderKanban className="mx-auto mb-3 h-8 w-8 text-border" />
              <p className="text-sm font-medium text-foreground">No projects yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                <Link href="/admin/projects/new" className="text-gold hover:underline">
                  Start your first project
                </Link>{' '}
                to track milestones here.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {recentProjects.map((project) => (
                <li key={project.id}>
                  <Link
                    href={`/admin/projects/${project.id}`}
                    className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-muted/60"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-semibold text-foreground/70">
                      {project.company?.name?.slice(0, 2).toUpperCase() || '—'}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{project.name}</p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">{project.company?.name}</p>
                    </div>
                    <StatusPill status={project.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
