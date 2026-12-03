'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  FolderKanban,
  Ticket,
  FileText,
  CreditCard,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { useState } from 'react'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

const navigation = [
  { name: 'Dashboard', href: '/portal', icon: LayoutDashboard },
  { name: 'Projects', href: '/portal/projects', icon: FolderKanban },
  { name: 'Tickets', href: '/portal/tickets', icon: Ticket },
  { name: 'Invoices', href: '/portal/invoices', icon: FileText },
  { name: 'Billing', href: '/portal/billing', icon: CreditCard },
  { name: 'Settings', href: '/portal/settings', icon: Settings },
]

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-black">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 transform bg-[#0a0a0a] border-r border-white/[0.08] transition-transform duration-200 lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-6">
          <Link href="/portal" className="flex items-center gap-2">
            <Image 
              src="/logo.png" 
              alt="McAforo" 
              width={36} 
              height={36}
              className="rounded-full"
            />
            <span className="text-xl font-bold text-white"><span className="text-white">McAforo</span> <span className="text-[#58585B]">Portal</span></span>
          </Link>
          <button
            className="lg:hidden text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col p-4">
          <ul className="space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-white/[0.06] text-white border border-white/[0.12]'
                        : 'text-[#58585B] hover:bg-white/5 hover:text-white'
                    )}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.name}
                  </Link>
                </li>
              )
            })}
          </ul>

          <div className="mt-auto pt-4 border-t border-white/[0.08]">
            <Link
              href="/"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[#58585B] hover:bg-white/5 hover:text-white transition-colors"
            >
              <LogOut className="h-5 w-5" />
              Sign out
            </Link>
          </div>
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center gap-4 border-b border-white/[0.08] bg-black/80 backdrop-blur-xl px-6">
          <button
            className="lg:hidden text-white"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1" />
          <Link href="/" className="text-xs font-medium text-[#58585B] hover:text-white border border-white/[0.1] px-3 py-1.5 rounded-lg hover:bg-white/5 transition-all">
            Back to Website
          </Link>
        </header>

        <main className="flex-1 p-6 text-white/80">{children}</main>
      </div>
    </div>
  )
}
