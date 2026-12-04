'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Check } from 'lucide-react'
import * as LucideIcons from 'lucide-react'

interface Service {
  id: string
  slug: string
  title: string
  description: string
  icon: string
  features: string[]
}

function getIcon(name: string) {
  const icons = LucideIcons as unknown as Record<string, React.ComponentType<{ className?: string }>>
  return icons[name] || icons.Sparkles
}

export function ServicesGrid({ services, linkLabel = 'Explore Service' }: { services: Service[]; linkLabel?: string }) {
  if (services.length === 0) {
    return (
      <section className="py-20 bg-background">
        <div className="container text-center">
          <p className="text-muted-foreground text-lg">No services published yet. Add services in the CMS.</p>
        </div>
      </section>
    )
  }

  return (
    <section className="relative py-24 bg-background">
      {/* Ambient background effects */}
      <div className="hidden" />
      <div className="hidden" />

      <div className="container relative z-10">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => {
            const Icon = getIcon(service.icon)
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
              >
                <Link
                  href={`/services/${service.slug}`}
                  className="group relative rounded-3xl border border-border bg-card p-8 sm:p-9 overflow-hidden flex flex-col h-full hover:border-border transition-all duration-500 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-[0_24px_60px_-30px_rgba(17,24,39,0.25)]"
                >

                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-sand mb-7">
                    <Icon className="h-6 w-6 text-foreground" />
                  </div>

                  <h3 className="font-display text-2xl tracking-tight text-foreground mb-3 group-hover:text-foreground transition-colors">
                    {service.title}
                  </h3>

                  <p className="text-sm text-muted-foreground mb-6 leading-relaxed group-hover:text-foreground transition-colors">
                    {service.description}
                  </p>

                  {service.features.length > 0 && (
                    <ul className="space-y-2.5 mb-8 flex-1">
                      {service.features.map((feature) => (
                        <li key={feature} className="flex items-center gap-2.5 text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                          <Check className="h-4 w-4 shrink-0 text-gold" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="inline-flex items-center text-sm font-semibold transition-all duration-300 group-hover:gap-3 gap-2" >
                    {linkLabel}
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
