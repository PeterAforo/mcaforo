'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/admin/leads', label: 'Lead board' },
  { href: '/admin/leads/find', label: 'Find leads' },
  { href: '/admin/leads/campaigns', label: 'Campaigns' },
  { href: '/admin/leads/inbox', label: 'Website enquiries' },
]

export default function LeadsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium tracking-tight text-foreground">Leads</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Find prospective clients, review them, reach out with campaigns, and keep track of website enquiries.
        </p>
      </div>
      <nav className="flex gap-1 border-b border-border" aria-label="Leads sections">
        {tabs.map((t) => {
          const active = t.href === '/admin/leads' ? pathname === t.href : pathname.startsWith(t.href)
          return (
            <Link
              key={t.href}
              href={t.href}
              className={cn(
                '-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition-colors',
                active
                  ? 'border-gold text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              {t.label}
            </Link>
          )
        })}
      </nav>
      {children}
    </div>
  )
}
