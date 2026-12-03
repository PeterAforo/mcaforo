import { Metadata } from 'next'
import Link from 'next/link'
import {
  FolderKanban,
  Ticket,
  FileText,
  Clock,
  ArrowRight,
  Plus,
} from 'lucide-react'

export const metadata: Metadata = {
  title: 'Dashboard | McAforo Portal',
  description: 'Manage your projects, tickets, and billing',
}

const stats = [
  {
    title: 'Active Projects',
    value: '3',
    icon: FolderKanban,
    href: '/portal/projects',
    color: '#58585B',
  },
  {
    title: 'Open Tickets',
    value: '2',
    icon: Ticket,
    href: '/portal/tickets',
    color: '#58585B',
  },
  {
    title: 'Pending Invoices',
    value: '1',
    icon: FileText,
    href: '/portal/invoices',
    color: '#FFFFFF',
  },
]

const recentActivity = [
  {
    id: 1,
    type: 'ticket' as const,
    title: 'Website bug fix completed',
    time: '2 hours ago',
    status: 'completed',
  },
  {
    id: 2,
    type: 'project' as const,
    title: 'New milestone reached: Design Phase',
    time: '1 day ago',
    status: 'in_progress',
  },
  {
    id: 3,
    type: 'invoice' as const,
    title: 'Invoice #INV-2024-001 paid',
    time: '3 days ago',
    status: 'paid',
  },
]

const typeIcons = { ticket: Ticket, project: FolderKanban, invoice: FileText }
const typeColors = { ticket: '#58585B', project: '#58585B', invoice: '#FFFFFF' }

export default function PortalDashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Welcome back!</h1>
        <p className="mt-1 text-[#58585B]">
          Here&apos;s an overview of your account
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.title} className="p-5 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-[#58585B]">{stat.title}</span>
              <div className="p-2 rounded-lg" style={{ backgroundColor: `${stat.color}15` }}>
                <stat.icon className="h-4 w-4" style={{ color: stat.color }} />
              </div>
            </div>
            <div className="text-3xl font-bold text-white">{stat.value}</div>
            <Link
              href={stat.href}
              className="mt-2 inline-flex items-center text-sm hover:underline"
              style={{ color: stat.color }}
            >
              View all
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="rounded-xl border border-white/5 bg-white/[0.02] overflow-hidden">
        <div className="p-5 border-b border-white/5">
          <h3 className="text-base font-semibold text-white">Recent Activity</h3>
          <p className="text-xs text-[#58585B] mt-0.5">Your latest updates and notifications</p>
        </div>
        <div className="p-5">
          <div className="space-y-3">
            {recentActivity.map((activity) => {
              const Icon = typeIcons[activity.type]
              const color = typeColors[activity.type]
              const isDone = activity.status === 'completed' || activity.status === 'paid'
              return (
                <div
                  key={activity.id}
                  className="flex items-center justify-between p-3 rounded-lg border border-white/5 bg-white/[0.02]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ backgroundColor: `${color}15` }}>
                      <Icon className="h-4 w-4" style={{ color }} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{activity.title}</p>
                      <p className="flex items-center gap-1 text-xs text-[#58585B]">
                        <Clock className="h-3 w-3" />
                        {activity.time}
                      </p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded border ${isDone ? 'bg-white/[0.08]/10 text-white border-white/[0.12]/20' : 'bg-[#58585B]/20/10 text-white border-[#58585B]/40/20'}`}>
                    {activity.status.replace('_', ' ')}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="rounded-xl border border-white/5 bg-white/[0.02] p-5">
        <h3 className="text-base font-semibold text-white mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/portal/tickets/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#000000] bg-gradient-to-r from-[#FFFFFF] to-[#FFFFFF] rounded-lg hover:shadow-lg hover:shadow-[#FFFFFF]/20 transition-all"
          >
            <Plus className="h-4 w-4" />
            Create Support Ticket
          </Link>
          <Link
            href="/portal/invoices"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white/80 border border-white/10 rounded-lg hover:bg-white/5 transition-all"
          >
            View Invoices
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white/80 border border-white/10 rounded-lg hover:bg-white/5 transition-all"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  )
}
