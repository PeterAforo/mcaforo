'use client'

import { MotionNavbar } from '@/components/layout/motion-navbar'
import { FooterEcosystem } from '@/components/layout/footer-ecosystem'
import { ChatWidget } from '@/components/chatbot/chat-widget'
import { LenisProvider } from '@/components/providers/lenis-provider'
import { PageTransition } from '@/components/providers/page-transition'

interface NavItem {
  name: string
  href: string
}

interface MarketingShellProps {
  headerNav: NavItem[]
  footerNav: NavItem[]
  children: React.ReactNode
}

export function MarketingShell({ headerNav, footerNav, children }: MarketingShellProps) {
  return (
    <LenisProvider>
      <div className="theme-light flex min-h-dvh flex-col bg-background text-foreground">
        <MotionNavbar navItems={headerNav} />
        <PageTransition>
          <main className="flex-1">{children}</main>
        </PageTransition>
        <FooterEcosystem footerNav={footerNav} />
        <ChatWidget />
      </div>
    </LenisProvider>
  )
}
