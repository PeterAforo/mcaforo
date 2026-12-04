'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, MessageCircle } from 'lucide-react'
import * as LucideIcons from 'lucide-react'
import { useSiteContent, useContactDetails } from '@/components/providers/site-content-provider'
import { fillContact } from '@/lib/site-content/schema'

interface AboutContentProps {
  stats: { value: string; label: string }[]
  values: { title: string; description: string; icon: string }[]
}

function getIcon(name: string) {
  const icons = LucideIcons as unknown as Record<string, React.ComponentType<{ className?: string }>>
  return icons[name] || icons.Sparkles
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-5 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.18em] text-gold">
      <span className="h-px w-8 bg-gold/60" />
      {children}
    </p>
  )
}

const reveal = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
} as const

export function AboutContent({ stats, values }: AboutContentProps) {
  const c = useSiteContent('about')
  const contact = useContactDetails()
  return (
    <>
      {/* Hero */}
      <section className="pt-32 pb-16 sm:pt-40 sm:pb-24">
        <div className="container grid gap-12 lg:grid-cols-12 lg:items-end">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <Eyebrow>{c.hero.eyebrow}</Eyebrow>
            <h1 className="font-display text-[2.6rem] leading-[1.05] tracking-[-0.02em] sm:text-6xl lg:text-[4.25rem]">
              {c.hero.headline}{c.hero.headlineAccent ? ' ' : ''}
              {c.hero.headlineAccent && <em className="font-normal italic text-gold">{c.hero.headlineAccent}</em>}
            </h1>
          </motion.div>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="text-lg leading-relaxed text-muted-foreground lg:col-span-5"
          >
            {c.hero.intro}
          </motion.p>
        </div>
        {c.hero.image && (
        <motion.div
          initial={{ opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="container mt-14"
        >
          <div className="relative aspect-[16/10] overflow-hidden rounded-[28px] sm:aspect-[21/9]">
            <Image
              src={c.hero.image}
              alt={c.hero.imageAlt}
              fill
              priority
              sizes="100vw"
              className="object-cover"
              style={{ objectPosition: c.hero.imageFocus || 'center' }}
            />
          </div>
        </motion.div>
        )}
      </section>

      {/* Stats */}
      {stats.length > 0 && (
        <section className="border-y border-border">
          <div className="container grid grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                {...reveal}
                transition={{ ...reveal.transition, delay: i * 0.06 }}
                className="border-border py-10 text-center [&:not(:last-child)]:lg:border-r [&:nth-child(odd)]:border-r lg:[&:nth-child(odd)]:border-r"
              >
                <p className="font-display text-4xl tracking-tight text-foreground sm:text-5xl">{stat.value}</p>
                <p className="mt-2 text-sm text-muted-foreground">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Story */}
      <section className="py-24 sm:py-32">
        <div className="container grid gap-14 lg:grid-cols-12 lg:gap-20">
          <motion.div {...reveal} className="lg:col-span-5">
            <Eyebrow>{c.story.eyebrow}</Eyebrow>
            <h2 className="font-display text-4xl leading-[1.1] tracking-[-0.015em] sm:text-5xl">
              {c.story.heading}
            </h2>
          </motion.div>
          <motion.div {...reveal} className="space-y-6 text-lg leading-relaxed text-muted-foreground lg:col-span-7">
            {c.story.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {c.story.highlight && <p className="text-foreground">{c.story.highlight}</p>}
          </motion.div>
        </div>
      </section>

      {/* Focus */}
      <section className="bg-sand/60 py-24 sm:py-32">
        <div className="container">
          <motion.div {...reveal} className="mb-14 max-w-2xl">
            <Eyebrow>{c.focus.eyebrow}</Eyebrow>
            <h2 className="font-display text-4xl leading-[1.1] tracking-[-0.015em] sm:text-5xl">
              {c.focus.heading}
            </h2>
          </motion.div>
          <div className="grid gap-5 md:grid-cols-3">
            {c.focus.items.map((f, i) => (
              <motion.div
                key={i}
                {...reveal}
                transition={{ ...reveal.transition, delay: i * 0.06 }}
                className="rounded-[28px] border border-border bg-background p-8 sm:p-9"
              >
                <p className="font-display text-5xl text-foreground/15">{i + 1}</p>
                <h3 className="mt-8 font-display text-2xl tracking-tight">{f.title}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{f.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      {values.length > 0 && (
        <section className="py-24 sm:py-32">
          <div className="container grid gap-14 lg:grid-cols-12 lg:gap-20">
            <motion.div {...reveal} className="lg:col-span-4">
              <Eyebrow>{c.values.eyebrow}</Eyebrow>
              <h2 className="font-display text-4xl leading-[1.1] tracking-[-0.015em] sm:text-5xl">
                {c.values.heading}
              </h2>
            </motion.div>
            <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-8">
              {values.map((value, i) => {
                const Icon = getIcon(value.icon)
                return (
                  <motion.div key={value.title} {...reveal} transition={{ ...reveal.transition, delay: i * 0.05 }} className="border-t border-border pt-6">
                    <Icon className="h-5 w-5 text-gold" />
                    <h3 className="mt-4 text-lg font-medium text-foreground">{value.title}</h3>
                    <p className="mt-2 leading-relaxed text-muted-foreground">{value.description}</p>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="pb-24 sm:pb-32">
        <div className="container">
          <motion.div {...reveal} className="rounded-[32px] bg-sand px-8 py-14 text-center sm:px-14 sm:py-20">
            <h2 className="mx-auto max-w-2xl font-display text-4xl leading-[1.1] tracking-[-0.015em] sm:text-5xl">
              {c.cta.heading}
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground">
              {fillContact(c.cta.text, contact)}
            </p>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <a
                href={contact.whatsapp}
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-primary px-7 py-4 text-[15px] font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <MessageCircle className="h-[18px] w-[18px]" />
                {c.cta.primaryLabel}
              </a>
              <Link
                href={c.cta.secondaryHref || '/projects'}
                className="group inline-flex items-center justify-center gap-2 rounded-full border border-foreground/15 bg-background px-7 py-4 text-[15px] font-medium transition-colors hover:border-foreground/40"
              >
                {c.cta.secondaryLabel}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  )
}
