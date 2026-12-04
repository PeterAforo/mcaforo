'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Check, ArrowRight } from 'lucide-react'
import * as LucideIcons from 'lucide-react'

interface Product {
  id: string
  slug: string
  title: string
  tagline: string | null
  description: string
  icon: string
  heroImage: string | null
  features: string[]
  demoUrl?: string | null
}

function getIcon(name: string) {
  const icons = LucideIcons as unknown as Record<string, React.ComponentType<{ className?: string }>>
  return icons[name] || icons.Package
}

export function ProductsList({
  products,
  demoLabel = 'Request Demo',
  liveDemoLabel = 'Live Demo',
}: {
  products: Product[]
  demoLabel?: string
  liveDemoLabel?: string
}) {
  if (products.length === 0) {
    return (
      <section className="py-20 bg-background">
        <div className="container text-center">
          <p className="text-muted-foreground text-lg">No products published yet. Add products in the CMS.</p>
        </div>
      </section>
    )
  }

  return (
    <div>
      {products.map((product, index) => {
        const Icon = getIcon(product.icon)
        const isReversed = index % 2 === 1

        return (
          <section
            key={product.id}
            className="group relative py-20 overflow-hidden bg-background"
          >

            <div className="container relative z-10">
              <div className={`grid lg:grid-cols-2 gap-12 items-center ${isReversed ? 'direction-rtl' : ''}`}>
                {/* Image */}
                <motion.div
                  initial={{ opacity: 0, x: isReversed ? 30 : -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7 }}
                  className={isReversed ? 'lg:order-2' : ''}
                >
                  {product.heroImage ? (
                    <div className="relative h-[400px] rounded-[28px] overflow-hidden transition-all duration-500">
                      <Image
                        src={product.heroImage}
                        alt={product.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className={`absolute bottom-4 ${isReversed ? 'left-4' : 'right-4'} p-3.5 rounded-2xl bg-background shadow-lg`}>
                        <Icon className="h-7 w-7 text-foreground" />
                      </div>
                    </div>
                  ) : (
                    <div className="relative flex h-[340px] sm:h-[400px] items-center justify-center overflow-hidden rounded-[28px] bg-sand">
                      <div className="absolute inset-8 rounded-[20px] border border-foreground/10" />
                      <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-background shadow-[0_20px_50px_-20px_rgba(17,24,39,0.3)] transition-transform duration-500 group-hover:scale-105">
                        <Icon className="h-12 w-12 text-foreground [&_*]:[stroke-width:1.4]" />
                      </div>
                      <span className="absolute bottom-14 left-1/2 -translate-x-1/2 whitespace-nowrap font-display text-sm italic text-gold">McAforo {product.title.replace(/ Management System$/, '')}</span>
                    </div>
                  )}
                </motion.div>

                {/* Content */}
                <motion.div
                  initial={{ opacity: 0, x: isReversed ? -30 : 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: 0.15 }}
                  className={`space-y-6 ${isReversed ? 'lg:order-1' : ''}`}
                >
                  {product.tagline && (
                    <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border bg-card`}>
                      <span className="text-xs font-medium text-muted-foreground">{product.tagline}</span>
                    </div>
                  )}

                  <h2 className="font-display text-3xl sm:text-[2.6rem] leading-tight tracking-tight text-foreground">
                    {product.title}
                  </h2>

                  <p className="text-base text-muted-foreground leading-relaxed">
                    {product.description}
                  </p>

                  {product.features.length > 0 && (
                    <div className="grid sm:grid-cols-2 gap-3">
                      {product.features.map((feature) => (
                        <div key={feature} className="flex items-center gap-3">
                          <Check className="h-4 w-4 shrink-0 text-gold" />
                          <span className="text-[15px] text-foreground/80">{feature}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-4 pt-2">
                    <Link
                      href="/contact"
                      className="group relative inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-primary-foreground rounded-full overflow-hidden transition-all hover:shadow-lg"
                    >
                      <div className="absolute inset-0 bg-primary" />
                      <span className="relative z-10">{demoLabel}</span>
                      <ArrowRight className="relative z-10 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                    {product.demoUrl && (
                      <Link
                        href={product.demoUrl}
                        target="_blank"
                        className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-foreground border border-border bg-secondary rounded-full hover:bg-secondary transition-all"
                      >
                        {liveDemoLabel}
                      </Link>
                    )}
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Section divider */}
            {index < products.length - 1 && (
              <div className="container mt-20">
                <div className="h-px bg-border" />
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}
