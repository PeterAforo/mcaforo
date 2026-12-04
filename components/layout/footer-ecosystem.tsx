'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Mail, Phone, MapPin, MessageCircle } from 'lucide-react'
import { navigation } from '@/lib/config/site'
import { useSiteContent, useContactDetails } from '@/components/providers/site-content-provider'
import { telHref } from '@/lib/site-content/schema'

interface FooterNavItem {
  name: string
  href: string
}

interface FooterEcosystemProps {
  footerNav?: FooterNavItem[]
}

export function FooterEcosystem({ footerNav }: FooterEcosystemProps = {}) {
  const quickLinks = footerNav && footerNav.length > 0 ? footerNav : navigation.footer.company
  const f = useSiteContent('global').footer
  const contact = useContactDetails()

  return (
    <footer className="border-t border-border bg-sand/60">
      <div className="container py-16 md:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href="/" className="mb-5 flex items-center gap-3">
              <Image src="/logo.png" alt="McAforo" width={40} height={40} className="rounded-[10px]" />
              <span className="font-display text-2xl font-medium tracking-tight">McAforo</span>
            </Link>
            <p className="max-w-xs text-[15px] leading-relaxed text-muted-foreground">
              {f.blurb}
            </p>
            <a
              href={contact.whatsapp}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium hover:border-foreground/30 transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-[#1FA855]" />
              {f.whatsappLabel}
            </a>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="mb-4 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">{f.buildHeading}</h3>
              <ul className="space-y-3">
                {f.buildLinks.map((item, i) => (
                  <li key={i}>
                    <Link href={item.href || '/'} className="text-[15px] text-foreground/80 hover:text-foreground transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mb-4 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">{f.companyHeading}</h3>
              <ul className="space-y-3">
                {quickLinks.map((item) => (
                  <li key={item.name}>
                    <Link href={item.href} className="text-[15px] text-foreground/80 hover:text-foreground transition-colors">
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <h3 className="mb-4 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">{f.contactHeading}</h3>
              <ul className="space-y-3 text-[15px] text-foreground/80">
                <li>
                  <a href={telHref(contact.phone)} className="flex items-center gap-2.5 hover:text-foreground">
                    <Phone className="h-4 w-4 text-gold" />
                    {contact.phone}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${contact.email}`} className="flex items-center gap-2.5 hover:text-foreground">
                    <Mail className="h-4 w-4 text-gold" />
                    {contact.email}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-gold" />
                  <span>{contact.address}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row">
          <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} {f.copyright}</p>
          <div className="flex gap-6">
            {navigation.footer.legal.map((item) => (
              <Link key={item.name} href={item.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
