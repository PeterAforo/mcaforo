'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import {
  LayoutDashboard,
  Users,
  Building2,
  FolderKanban,
  Ticket,
  FileText,
  CreditCard,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Package,
  Layout,
  Newspaper,
  Plug,
  Repeat,
  Image as ImageIcon,
  Briefcase,
  Users2,
  MessageSquareQuote,
  HelpCircle,
  Heart,
  ListOrdered,
  BarChart3,
  Handshake,
  FolderOpen,
  Mail,
  Search,
  ExternalLink,
  KeyRound,
  Type,
} from 'lucide-react'

import { CommandPalette } from '@/components/admin/CommandPalette'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  roles: string[]
}

interface NavItem {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
}

interface NavGroup {
  id: string
  label: string
  items: NavItem[]
  /** Long groups collapse so the sidebar stays calm. */
  collapsible?: boolean
}

const navGroups: NavGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/admin/leads', label: 'Leads', icon: Mail },
    ],
  },
  {
    id: 'clients',
    label: 'Clients & work',
    items: [
      { href: '/admin/companies', label: 'Companies', icon: Building2 },
      { href: '/admin/users', label: 'Users', icon: Users },
      { href: '/admin/projects', label: 'Projects', icon: FolderKanban },
      { href: '/admin/tickets', label: 'Support tickets', icon: Ticket },
      { href: '/admin/services', label: 'Service plans', icon: Package },
    ],
  },
  {
    id: 'billing',
    label: 'Billing',
    items: [
      { href: '/admin/invoices', label: 'Invoices', icon: FileText },
      { href: '/admin/invoices/recurring', label: 'Recurring', icon: Repeat },
      { href: '/admin/payments', label: 'Payments', icon: CreditCard },
    ],
  },
  {
    id: 'website',
    label: 'Website',
    items: [
      { href: '/admin/site-content', label: 'Page text & images', icon: Type },
      { href: '/admin/cms', label: 'Pages', icon: Layout },
      { href: '/admin/blog', label: 'Blog', icon: Newspaper },
      { href: '/admin/media', label: 'Media library', icon: ImageIcon },
      { href: '/admin/menus', label: 'Menus', icon: ListOrdered },
    ],
  },
  {
    id: 'marketing',
    label: 'Site content',
    collapsible: true,
    items: [
      { href: '/admin/content/services', label: 'Services', icon: Package },
      { href: '/admin/content/products', label: 'Products', icon: FolderOpen },
      { href: '/admin/content/portfolio', label: 'Portfolio', icon: Briefcase },
      { href: '/admin/content/case-studies', label: 'Case studies', icon: FileText },
      { href: '/admin/content/team', label: 'Team', icon: Users2 },
      { href: '/admin/content/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
      { href: '/admin/content/faqs', label: 'FAQs', icon: HelpCircle },
      { href: '/admin/content/values', label: 'Values', icon: Heart },
      { href: '/admin/content/process-steps', label: 'Process', icon: ListOrdered },
      { href: '/admin/content/stats', label: 'Stats', icon: BarChart3 },
      { href: '/admin/content/partners', label: 'Partners', icon: Handshake },
      { href: '/admin/careers', label: 'Job listings', icon: Briefcase },
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    collapsible: true,
    items: [
      { href: '/admin/settings/site', label: 'Site settings', icon: Settings },
      { href: '/admin/redirects', label: 'Redirects', icon: Repeat },
      { href: '/admin/settings/api-keys', label: 'API keys', icon: KeyRound },
      { href: '/admin/integrations', label: 'Integrations', icon: Plug },
    ],
  },
]

const ADMIN_ROLES = ['ADMIN', 'SUPPORT', 'PM', 'FINANCE', 'CONTENT_EDITOR']

const allItems = navGroups.flatMap((g) => g.items.map((it) => ({ ...it, group: g.label })))

function matchesPath(pathname: string, href: string) {
  if (href === '/admin') return pathname === '/admin'
  return pathname === href || pathname.startsWith(href + '/')
}

/** The most specific nav item for the current path (e.g. Recurring over Invoices). */
function activeItemFor(pathname: string) {
  return allItems
    .filter((it) => matchesPath(pathname, it.href))
    .sort((a, b) => b.href.length - a.href.length)[0]
}

function openCommandPalette() {
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({})

  const activeItem = activeItemFor(pathname)

  // Keep the group that holds the current page open, e.g. after Ctrl+K navigation.
  useEffect(() => {
    const match = navGroups.find(
      (g) => g.collapsible && g.items.some((it) => matchesPath(pathname, it.href))
    )
    if (match) setOpenGroups((cur) => ({ ...cur, [match.id]: true }))
  }, [pathname])

  // Apply the admin palette to <html> so portalled dialogs and menus match.
  useEffect(() => {
    const root = document.documentElement
    root.classList.add('theme-admin')
    return () => root.classList.remove('theme-admin')
  }, [])

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch('/api/auth/me')
        if (!res.ok) {
          router.push('/login')
          return
        }
        const data = await res.json()

        const hasAdminRole = data.user.roles?.some((role: string) =>
          ADMIN_ROLES.includes(role)
        )

        if (!hasAdminRole) {
          router.push('/portal')
          return
        }

        setUser(data.user)
      } catch (error) {
        router.push('/login')
      } finally {
        setLoading(false)
      }
    }
    checkAuth()
  }, [router])

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
  }

  if (loading) {
    return (
      <div className="theme-admin flex min-h-dvh items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-border border-t-gold" />
          <p className="text-sm text-muted-foreground">Loading your workspace…</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const initials = `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase()

  return (
    <div className="theme-admin min-h-dvh bg-background text-foreground">
      <CommandPalette />

      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col bg-[#0F1522] text-[#E9E5DC] transition-transform duration-200 lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between px-5">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FBF9F5]">
              <Image src="/logo.png" alt="McAforo" width={22} height={22} className="rounded-sm" />
            </span>
            <span className="leading-tight">
              <span className="block font-display text-[17px] font-medium tracking-tight text-[#FBF9F5]">
                McAforo
              </span>
              <span className="block text-[10.5px] uppercase tracking-[0.16em] text-[#C99A3B]">
                Admin
              </span>
            </span>
          </Link>
          <button
            type="button"
            aria-label="Close menu"
            className="rounded-md p-1.5 text-white/60 hover:bg-white/10 hover:text-white lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="no-scrollbar flex-1 overflow-y-auto px-3 pb-4 pt-2">
          {navGroups.map((group) => {
            const groupHasActive = group.items.some((it) => it.href === activeItem?.href)
            const isOpen = !group.collapsible || openGroups[group.id] || groupHasActive
            return (
              <div key={group.id} className="mt-5 first:mt-1">
                {group.collapsible ? (
                  <button
                    type="button"
                    onClick={() => setOpenGroups((cur) => ({ ...cur, [group.id]: !isOpen }))}
                    className="flex w-full items-center justify-between px-3 pb-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-white/40 hover:text-white/70"
                  >
                    {group.label}
                    <ChevronDown
                      className={cn('h-3.5 w-3.5 transition-transform', !isOpen && '-rotate-90')}
                    />
                  </button>
                ) : (
                  <p className="px-3 pb-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-white/40">
                    {group.label}
                  </p>
                )}
                {isOpen && (
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const active = item.href === activeItem?.href
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setSidebarOpen(false)}
                          className={cn(
                            'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[13.5px] transition-colors',
                            active
                              ? 'bg-white/[0.08] font-medium text-white'
                              : 'text-white/60 hover:bg-white/[0.05] hover:text-white'
                          )}
                        >
                          {active && (
                            <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#C99A3B]" />
                          )}
                          <item.icon
                            className={cn(
                              'h-[18px] w-[18px] shrink-0',
                              active ? 'text-[#C99A3B]' : 'text-white/40 group-hover:text-white/70'
                            )}
                          />
                          {item.label}
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        <div className="shrink-0 border-t border-white/[0.08] p-3">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between rounded-lg px-3 py-2 text-[13px] text-white/60 hover:bg-white/[0.05] hover:text-white"
          >
            View live website
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </aside>

      {/* Main column */}
      <div className="lg:pl-[260px]">
        <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
          <div className="flex h-16 items-center gap-3 px-4 lg:px-8">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="Open menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>

            <div className="min-w-0">
              <p className="truncate text-xs text-muted-foreground">{activeItem?.group ?? 'Admin'}</p>
              <p className="truncate text-sm font-medium text-foreground">
                {activeItem?.label ?? 'Dashboard'}
              </p>
            </div>

            <div className="flex-1" />

            <button
              type="button"
              onClick={openCommandPalette}
              aria-label="Search"
              className="flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-input bg-card px-0 text-sm text-muted-foreground shadow-sm transition-colors hover:border-gold/50 sm:w-full sm:max-w-[280px] sm:justify-start sm:px-3"
            >
              <Search className="h-4 w-4 shrink-0" />
              <span className="hidden flex-1 text-left sm:block">Search…</span>
              <kbd className="hidden rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium sm:inline-block">
                Ctrl K
              </kbd>
            </button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-lg p-1 pr-2 transition-colors hover:bg-muted"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-[13px] font-medium text-primary-foreground">
                    {initials}
                  </span>
                  <ChevronDown className="hidden h-4 w-4 text-muted-foreground md:block" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="font-normal">
                  <p className="text-sm font-medium text-foreground">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/admin/settings/site">
                    <Settings className="mr-2 h-4 w-4" />
                    Site settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/" target="_blank">
                    <ExternalLink className="mr-2 h-4 w-4" />
                    View website
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-red-600 focus:bg-red-50 focus:text-red-700"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] px-4 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  )
}
