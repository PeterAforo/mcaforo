'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Check, MessageCircle } from 'lucide-react'
import { useSiteContent, useContactDetails, getLucideIcon } from '@/components/providers/site-content-provider'
import { fillContact } from '@/lib/site-content/schema'

function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-5 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.18em] text-gold">
      <span className="h-px w-8 bg-gold/60" />
      {children}
    </p>
  )
}

export function AudienceStrip() {
  const { audience } = useSiteContent('home')
  return (
    <section className="border-y border-border bg-background">
      <div className="container flex flex-col items-center gap-6 py-8 lg:flex-row lg:justify-between">
        <p className="text-sm text-muted-foreground">{audience.intro}</p>
        <ul className="grid w-full grid-cols-2 gap-x-8 gap-y-4 sm:flex sm:w-auto sm:flex-wrap sm:justify-center">
          {audience.items.map(({ icon, label }) => {
            const Icon = getLucideIcon(icon, 'Circle')
            return (
              <li key={label} className="flex items-center gap-2.5 text-[15px] text-foreground">
                <Icon className="h-[18px] w-[18px] text-gold" strokeWidth={1.6} />
                {label}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

interface Offering {
  icon: string
  title: string
  text: string
  points: string[]
  href: string
}

function OfferingCard({ o }: { o: Offering }) {
  const Icon = getLucideIcon(o.icon)
  return (
    <Link
      href={o.href}
      className="group flex h-full flex-col rounded-[28px] border border-border bg-card p-8 transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-[0_24px_60px_-30px_rgba(17,24,39,0.25)] sm:p-9"
    >
      <div className="mb-7 flex items-start justify-between">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sand">
          <Icon className="h-5 w-5 text-foreground" strokeWidth={1.6} />
        </span>
        <ArrowUpRight className="h-5 w-5 text-muted-foreground transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
      </div>
      <h3 className="font-display text-2xl tracking-tight">{o.title}</h3>
      <p className="mt-2.5 leading-relaxed text-muted-foreground">{o.text}</p>
      <ul className="mt-6 space-y-2 border-t border-border pt-5">
        {o.points.map((p) => (
          <li key={p} className="flex items-center gap-3 text-[15px] text-foreground/85">
            <Check className="h-4 w-4 text-gold" />
            {p}
          </li>
        ))}
      </ul>
    </Link>
  )
}

export function OfferingsSection() {
  const c = useSiteContent('home').offerings
  const empty: Offering = { icon: 'Sparkles', title: '', text: '', points: [], href: '/services' }
  const offerings: Offering[] = [0, 1, 2, 3].map((i) => c.items[i] ?? empty)
  return (
    <section className="py-24 sm:py-32">
      <div className="container">
        <Reveal className="mb-16 grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>{c.eyebrow}</Eyebrow>
            <h2 className="font-display text-4xl leading-[1.1] tracking-[-0.015em] sm:text-5xl">
              {c.heading}
            </h2>
          </div>
          <p className="text-lg leading-relaxed text-muted-foreground lg:col-span-5">
            {c.intro}
          </p>
        </Reveal>

        <div className="grid gap-5 lg:grid-cols-12">
          {/* Feature: school system */}
          <Reveal className="lg:col-span-7 lg:row-span-2">
            <Link
              href={offerings[1].href}
              className="group relative flex h-full min-h-[560px] flex-col justify-between overflow-hidden rounded-[28px] bg-foreground p-8 text-background sm:p-10"
            >
              <Image src={c.featureImage} alt={c.featureImageAlt} fill sizes="(min-width:1024px) 55vw, 100vw" className="object-cover opacity-55 transition-transform duration-700 group-hover:scale-[1.03]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f19] via-[#0b0f19]/55 to-[#0b0f19]/10" />
              <div className="relative flex items-center justify-between">
                <span className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-white backdrop-blur">{c.featureBadge}</span>
                <ArrowUpRight className="h-5 w-5 text-white/70 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
              </div>
              <div className="relative">
                <h3 className="font-display text-3xl tracking-tight text-white sm:text-[2.6rem] sm:leading-[1.1]">{offerings[1].title}</h3>
                <p className="mt-4 max-w-md text-[17px] leading-relaxed text-white/75">{offerings[1].text}</p>
                <ul className="mt-7 flex flex-wrap gap-2">
                  {offerings[1].points.map((p) => (
                    <li key={p} className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-sm text-white backdrop-blur">{p}</li>
                  ))}
                </ul>
              </div>
            </Link>
          </Reveal>

          {[offerings[0], offerings[2]].map((o, i) => (
            <Reveal key={i} delay={0.06 * (i + 1)} className="lg:col-span-5">
              <OfferingCard o={o} />
            </Reveal>
          ))}

          {/* Wide: custom software */}
          <Reveal delay={0.18} className="lg:col-span-12">
            <Link
              href={offerings[3].href}
              className="group grid gap-8 rounded-[28px] border border-border bg-sand/60 p-8 transition-colors hover:border-foreground/20 sm:p-10 lg:grid-cols-12 lg:items-center"
            >
              <div className="lg:col-span-5">
                <h3 className="font-display text-2xl tracking-tight sm:text-[1.9rem]">{offerings[3].title}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{offerings[3].text}</p>
              </div>
              <ul className="grid gap-3 sm:grid-cols-3 lg:col-span-6">
                {offerings[3].points.map((p) => (
                  <li key={p} className="rounded-2xl border border-border bg-background px-4 py-4 text-[15px] text-foreground">{p}</li>
                ))}
              </ul>
              <div className="lg:col-span-1 lg:flex lg:justify-end">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="h-5 w-5" />
                </span>
              </div>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

export function WhyUsSection() {
  const c = useSiteContent('home').why
  return (
    <section className="bg-sand/60 py-24 sm:py-32">
      <div className="container grid items-center gap-14 lg:grid-cols-12 lg:gap-20">
        <Reveal className="relative lg:col-span-5">
          <div className="grid grid-cols-5 gap-4">
            <div className="relative col-span-3 aspect-[3/4] overflow-hidden rounded-3xl">
              <Image src={c.image1} alt={c.image1Alt} fill sizes="(min-width:1024px) 25vw, 60vw" className="object-cover" />
            </div>
            <div className="col-span-2 flex flex-col gap-4 pt-12">
              <div className="relative aspect-[3/4] overflow-hidden rounded-3xl">
                <Image src={c.image2} alt={c.image2Alt} fill sizes="(min-width:1024px) 16vw, 40vw" className="object-cover" />
              </div>
              <div className="relative aspect-square overflow-hidden rounded-3xl">
                <Image src={c.image3} alt={c.image3Alt} fill sizes="(min-width:1024px) 16vw, 40vw" className="object-cover" />
              </div>
            </div>
          </div>
        </Reveal>

        <div className="lg:col-span-7">
          <Reveal>
            <Eyebrow>{c.eyebrow}</Eyebrow>
            <h2 className="font-display text-4xl leading-[1.1] tracking-[-0.015em] sm:text-5xl">
              {c.heading}
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              {c.text}
            </p>
          </Reveal>
          <div className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2">
            {c.reasons.map((r, i) => (
              <Reveal key={i} delay={i * 0.05}>
                <p className="font-display text-sm text-gold">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-2 text-lg font-medium text-foreground">{r.title}</h3>
                <p className="mt-1.5 leading-relaxed text-muted-foreground">{r.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

export interface HomeProcessStep {
  title: string
  text: string
}

export function ProcessSection({ steps }: { steps: HomeProcessStep[] }) {
  const c = useSiteContent('home').process
  return (
    <section className="py-24 sm:py-32">
      <div className="container">
        <Reveal className="mx-auto mb-16 max-w-2xl text-center">
          <div className="flex justify-center"><Eyebrow>{c.eyebrow}</Eyebrow></div>
          <h2 className="font-display text-4xl leading-[1.1] tracking-[-0.015em] sm:text-5xl">
            {c.heading}
          </h2>
        </Reveal>
        <ol className="grid gap-px overflow-hidden rounded-3xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal key={i} delay={i * 0.06} className="bg-card p-8 sm:p-9">
              <li className="list-none">
                <span className="font-display text-5xl text-foreground/15">{i + 1}</span>
                <h3 className="mt-6 text-lg font-medium">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{s.text}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

export interface HomeBlogPost {
  slug: string
  title: string
  description?: string
  date?: string
  category?: string
}

export function BlogPreview({ posts }: { posts: HomeBlogPost[] }) {
  const c = useSiteContent('home').blog
  if (!posts.length) return null
  return (
    <section className="border-t border-border py-24 sm:py-32">
      <div className="container">
        <Reveal className="mb-14 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow>{c.eyebrow}</Eyebrow>
            <h2 className="font-display text-4xl leading-[1.1] tracking-[-0.015em] sm:text-5xl">
              {c.heading}
            </h2>
          </div>
          <Link href="/blog" className="group inline-flex items-center gap-2 text-[15px] font-medium text-foreground">
            {c.linkLabel}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </Reveal>
        <div className={posts.length === 1 ? 'grid gap-10' : 'grid gap-10 md:grid-cols-3 md:gap-8'}>
          {posts.slice(0, 3).map((post, i) => (
            <Reveal key={post.slug} delay={i * 0.06}>
              <Link href={`/blog/${post.slug}`} className="group block border-t border-foreground/80 pt-6">
                <div className="flex items-center gap-3 text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  {post.category && <span className="text-gold">{post.category}</span>}
                  {post.date && (
                    <span>
                      {new Date(post.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  )}
                </div>
                <h3 className={`mt-4 font-display leading-snug tracking-tight transition-colors group-hover:text-gold ${posts.length === 1 ? 'max-w-3xl text-3xl sm:text-4xl' : 'text-2xl'}`}>
                  {post.title}
                </h3>
                {post.description && (
                  <p className="mt-3 line-clamp-3 leading-relaxed text-muted-foreground">{post.description}</p>
                )}
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

export function ClosingCTA() {
  const c = useSiteContent('home').cta
  const contact = useContactDetails()
  return (
    <section className="pb-24 sm:pb-32">
      <div className="container">
        <Reveal>
          <div className="relative overflow-hidden rounded-[32px] bg-sand">
            <div className="grid items-center lg:grid-cols-2">
              <div className="p-10 sm:p-14 lg:p-16">
                <Eyebrow>{c.eyebrow}</Eyebrow>
                <h2 className="font-display text-4xl leading-[1.1] tracking-[-0.015em] sm:text-5xl">
                  {c.heading}
                </h2>
                <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
                  {fillContact(c.text, contact)}
                </p>
                <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                  <a
                    href={contact.whatsapp}
                    className="inline-flex items-center justify-center gap-2.5 rounded-full bg-primary px-7 py-4 text-[15px] font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
                  >
                    <MessageCircle className="h-[18px] w-[18px]" />
                    {c.primaryLabel}
                  </a>
                  <Link
                    href={c.secondaryHref || '/contact'}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-foreground/15 bg-background px-7 py-4 text-[15px] font-medium hover:border-foreground/40 transition-colors"
                  >
                    {c.secondaryLabel}
                  </Link>
                </div>
              </div>
              {c.image && (
                <div className="relative hidden h-full min-h-[420px] lg:block">
                  <Image src={c.image} alt={c.imageAlt} fill sizes="50vw" className="object-cover" />
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
