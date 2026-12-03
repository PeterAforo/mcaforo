'use client'

import Link from 'next/link'
import { ChevronRight, Home } from 'lucide-react'

interface Breadcrumb {
  label: string
  href?: string
}

interface PageHeaderProps {
  title: string
  subtitle?: string
  breadcrumbs?: Breadcrumb[]
  backgroundImage?: string
}

const defaultImages: Record<string, string> = {
  about: 'https://images.unsplash.com/photo-1590402494682-cd3fb53b1f70?w=1920&q=80',
  services: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=1920&q=80',
  blog: 'https://images.unsplash.com/photo-1523365280197-f1783db9fe62?w=1920&q=80',
  'case-studies': 'https://images.unsplash.com/photo-1590402494587-44b71d7772f6?w=1920&q=80',
  contact: 'https://images.unsplash.com/photo-1589156280159-27698a70f29e?w=1920&q=80',
  privacy: 'https://images.unsplash.com/photo-1590402494610-2c378a9114c6?w=1920&q=80',
  terms: 'https://images.unsplash.com/photo-1591115765373-5207764f72e7?w=1920&q=80',
  default: 'https://images.unsplash.com/photo-1590402494682-cd3fb53b1f70?w=1920&q=80',
}

export function PageHeader({ 
  title, 
  subtitle, 
  breadcrumbs = [],
  backgroundImage 
}: PageHeaderProps) {
  const pageKey = breadcrumbs[breadcrumbs.length - 1]?.href?.replace('/', '') || 'default'
  const bgImage = backgroundImage || defaultImages[pageKey] || defaultImages.default

  return (
    <section className="relative border-b border-border bg-background pt-32 pb-14 sm:pt-40 sm:pb-20">
      <div className="container">
        {breadcrumbs.length > 0 && (
          <nav className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
            <Link href="/" className="flex items-center gap-1 hover:text-foreground transition-colors">
              <Home className="h-3.5 w-3.5" />
              <span>Home</span>
            </Link>
            {breadcrumbs.map((crumb, index) => (
              <span key={index} className="flex items-center gap-2">
                <ChevronRight className="h-3.5 w-3.5" />
                {crumb.href ? (
                  <Link href={crumb.href} className="hover:text-foreground transition-colors">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-foreground">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className={bgImage && backgroundImage ? 'lg:col-span-7' : 'lg:col-span-9'}>
            <h1 className="font-display text-4xl leading-[1.05] tracking-[-0.02em] break-words sm:text-5xl lg:text-6xl">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">{subtitle}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
