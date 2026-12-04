'use client'

import * as React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { Menu, X, ArrowRight, User } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { navigation } from '@/lib/config/site'
import { useSiteContent, useContactDetails } from '@/components/providers/site-content-provider'

interface NavItem {
  name: string
  href: string
}

interface MotionNavbarProps {
  navItems?: NavItem[]
}

export function MotionNavbar({ navItems }: MotionNavbarProps = {}) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)
  const [scrolled, setScrolled] = React.useState(false)
  const pathname = usePathname()
  const h = useSiteContent('global').header
  const contact = useContactDetails()
  const quoteHref = h.quoteHref || '/contact'
  const items = navItems && navItems.length > 0 ? navItems : navigation.main
  // On the home page the header floats over the full-screen photo hero until you scroll.
  const onDark = pathname === '/' && !scrolled && !mobileMenuOpen

  React.useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  React.useEffect(() => {
    setMobileMenuOpen(false)
  }, [pathname])

  return (
    <header
      className={cn(
        'fixed top-0 z-50 w-full transition-all duration-300 safe-top',
        scrolled || mobileMenuOpen
          ? 'bg-background/85 backdrop-blur-xl border-b border-border'
          : 'bg-transparent border-b border-transparent'
      )}
    >
      <nav className="container flex h-[72px] items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/logo.png" alt="McAforo" width={38} height={38} className="rounded-[10px]" />
          <span className={cn('hidden sm:block font-display text-xl font-medium tracking-tight transition-colors', onDark ? 'text-white' : 'text-foreground')}>
            McAforo
          </span>
        </Link>

        <div className="hidden lg:flex lg:items-center lg:gap-1">
          {items.map((item) => {
            const active = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'relative px-3.5 py-2 text-[15px] transition-colors',
                  onDark
                    ? active ? 'text-white font-medium' : 'text-white/75 hover:text-white'
                    : active ? 'text-foreground font-medium' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {item.name}
                {active && (
                  <motion.span
                    layoutId="navbar-indicator"
                    className="absolute left-3.5 right-3.5 -bottom-0.5 h-px bg-gold"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                  />
                )}
              </Link>
            )
          })}
        </div>

        <div className="hidden lg:flex lg:items-center lg:gap-2">
          <Link
            href="/login"
            className={cn('flex h-10 w-10 items-center justify-center rounded-full transition-colors', onDark ? 'text-white/80 hover:text-white hover:bg-white/10' : 'text-muted-foreground hover:text-foreground hover:bg-secondary')}
            title={h.loginLabel}
            aria-label={h.loginLabel}
          >
            <User className="h-[18px] w-[18px]" />
          </Link>
          <Link
            href={quoteHref}
            className={cn('group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors', onDark ? 'bg-white text-[#111827] hover:bg-white/90' : 'bg-primary text-primary-foreground hover:bg-primary/90')}
          >
            {h.quoteLabel}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <button
          type="button"
          className={cn('lg:hidden flex h-10 w-10 items-center justify-center rounded-full transition-colors', onDark ? 'text-white hover:bg-white/10' : 'text-foreground hover:bg-secondary')}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-expanded={mobileMenuOpen}
        >
          <span className="sr-only">Toggle menu</span>
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden bg-background border-t border-border"
          >
            <div className="container py-4">
              {items.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    'block border-b border-border py-3.5 text-lg',
                    pathname === item.href ? 'text-foreground font-medium' : 'text-muted-foreground'
                  )}
                >
                  {item.name}
                </Link>
              ))}
              <div className="grid gap-2 pt-5 pb-2">
                <Link
                  href={quoteHref}
                  className="block w-full rounded-full bg-primary px-5 py-3 text-center text-sm font-medium text-primary-foreground"
                >
                  {h.quoteLabel}
                </Link>
                <a
                  href={contact.whatsapp}
                  className="block w-full rounded-full border border-border px-5 py-3 text-center text-sm font-medium text-foreground"
                >
                  {h.whatsappLabel}
                </a>
                <Link href="/login" className="block py-2 text-center text-sm text-muted-foreground">
                  {h.loginLabel}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
