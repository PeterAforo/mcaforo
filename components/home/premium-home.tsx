'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Globe,
  GraduationCap,
  HeartPulse,
  Layers,
  MessageCircle,
  Store,
  School,
  Church,
  Stethoscope,
} from 'lucide-react'
import { siteConfig } from '@/lib/config/site'

const img = (id: string, w = 1400) => `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`

const PHOTOS = {
  classroom: img('1627423896085-e3e694d88e40', 1600),
  teacher: img('1632215861513-130b66fe97f4'),
  students: img('1584012961505-507d844cc8a0'),
  developer: img('1620829813573-7c9e1877706f'),
  team: img('1531482615713-2afd69097998'),
  smile: img('1744809448493-448812255e4d', 900),
}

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

/* Illustrative product UI so visitors can picture the system. */
function DashboardCard() {
  const bars = [42, 58, 51, 70, 64, 82, 90]
  return (
    <div className="rounded-[22px] border border-border bg-background/95 p-5 shadow-[0_30px_80px_-30px_rgba(17,24,39,0.35)] backdrop-blur-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sand">
            <GraduationCap className="h-4 w-4 text-foreground" />
          </span>
          <div>
            <p className="text-[13px] font-medium leading-tight text-foreground">School dashboard</p>
            <p className="text-[11px] text-muted-foreground">Second term · Week 7</p>
          </div>
        </div>
        <span className="rounded-full bg-[#E8F3EC] px-2.5 py-1 text-[11px] font-medium text-[#1F7A47]">Live</span>
      </div>
      <div className="mt-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Fees collected</p>
          <p className="mt-1 font-display text-[1.9rem] leading-none tracking-tight text-foreground">GH₵ 184,250</p>
          <p className="mt-1.5 text-[11px] text-[#1F7A47]">↑ 12% vs last term</p>
        </div>
        <div className="flex h-14 items-end gap-1.5">
          {bars.map((h, i) => (
            <span
              key={i}
              className="w-2 rounded-full"
              style={{ height: `${h}%`, backgroundColor: i === bars.length - 1 ? 'hsl(37 62% 44%)' : 'rgba(17,24,39,0.12)' }}
            />
          ))}
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2 border-t border-border pt-4 text-[12px]">
        <div className="rounded-xl bg-sand/70 px-3 py-2.5">
          <p className="text-muted-foreground">Attendance today</p>
          <p className="mt-0.5 font-medium text-foreground">96.4%</p>
        </div>
        <div className="rounded-xl bg-sand/70 px-3 py-2.5">
          <p className="text-muted-foreground">Reports sent</p>
          <p className="mt-0.5 font-medium text-foreground">412 parents</p>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */

export function PremiumHero() {
  return (
    <section className="relative overflow-hidden pt-28 pb-24 sm:pt-36 lg:pt-40 lg:pb-28">
      <div className="container grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <Eyebrow>Web &amp; software studio · Tema, Ghana</Eyebrow>
            <h1 className="font-display text-[2.6rem] leading-[1.05] tracking-[-0.02em] text-foreground sm:text-6xl lg:text-[4.25rem]">
              Websites and systems that help your organisation{' '}
              <em className="font-normal italic text-gold">run better.</em>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground">
              We design and build professional websites, school and hospital management systems,
              and custom software for businesses, schools, churches and hospitals across Ghana.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <a
                href={siteConfig.contact.whatsapp}
                className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-primary px-7 py-4 text-[15px] font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <MessageCircle className="h-[18px] w-[18px]" />
                Chat with us on WhatsApp
              </a>
              <Link
                href="/projects"
                className="group inline-flex items-center justify-center gap-2 rounded-full border border-border bg-background px-7 py-4 text-[15px] font-medium text-foreground transition-colors hover:border-foreground/30"
              >
                See our work
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              Or call <a href={`tel:${siteConfig.contact.phone.replace(/\s/g, '')}`} className="font-medium text-foreground underline decoration-gold/50 underline-offset-4">{siteConfig.contact.phone}</a> · Clear quotes in cedis
            </p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="relative lg:col-span-6"
        >
          <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] sm:aspect-[5/5] lg:aspect-[4/5]">
            <Image src={PHOTOS.classroom} alt="Students in a Ghanaian classroom raising their hands" fill priority sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
          </div>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="absolute -bottom-10 left-3 right-3 sm:left-auto sm:-left-10 sm:right-auto sm:w-[22rem]"
          >
            <DashboardCard />
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

const audiences = [
  { icon: Store, label: 'Businesses & SMEs' },
  { icon: School, label: 'Schools' },
  { icon: Church, label: 'Churches' },
  { icon: Stethoscope, label: 'Hospitals & clinics' },
]

export function AudienceStrip() {
  return (
    <section className="border-y border-border bg-background">
      <div className="container flex flex-col items-center gap-6 py-8 lg:flex-row lg:justify-between">
        <p className="text-sm text-muted-foreground">Built for the organisations that keep Ghana running</p>
        <ul className="grid w-full grid-cols-2 gap-x-8 gap-y-4 sm:flex sm:w-auto sm:flex-wrap sm:justify-center">
          {audiences.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-2.5 text-[15px] text-foreground">
              <Icon className="h-[18px] w-[18px] text-gold" strokeWidth={1.6} />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

const offerings = [
  {
    icon: Globe,
    title: 'Business websites',
    text: 'A fast, professional website that makes people trust you and makes it easy to reach you.',
    points: ['Mobile-first design', 'WhatsApp and call buttons', 'Easy to update yourself'],
    href: '/services',
  },
  {
    icon: GraduationCap,
    title: 'School management system',
    text: 'Admissions, fees, results, attendance and parent communication, all in one place.',
    points: ['Report cards in minutes', 'Fee tracking & SMS reminders', 'Parent & teacher portals'],
    href: '/products',
  },
  {
    icon: HeartPulse,
    title: 'Hospital management system',
    text: 'Patient records, appointments, pharmacy and billing for hospitals and clinics.',
    points: ['Digital patient records', 'Billing & insurance claims', 'Pharmacy & lab modules'],
    href: '/products',
  },
  {
    icon: Layers,
    title: 'Custom software',
    text: 'When off-the-shelf tools don’t fit, we build software around the way you already work.',
    points: ['Inventory & sales systems', 'Membership & donations', 'Dashboards & reports'],
    href: '/services',
  },
]

function OfferingCard({ o }: { o: (typeof offerings)[number] }) {
  return (
    <Link
      href={o.href}
      className="group flex h-full flex-col rounded-[28px] border border-border bg-card p-8 transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-[0_24px_60px_-30px_rgba(17,24,39,0.25)] sm:p-9"
    >
      <div className="mb-7 flex items-start justify-between">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sand">
          <o.icon className="h-5 w-5 text-foreground" strokeWidth={1.6} />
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
  return (
    <section className="py-24 sm:py-32">
      <div className="container">
        <Reveal className="mb-16 grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>What we build</Eyebrow>
            <h2 className="font-display text-4xl leading-[1.1] tracking-[-0.015em] sm:text-5xl">
              Four things, done properly.
            </h2>
          </div>
          <p className="text-lg leading-relaxed text-muted-foreground lg:col-span-5">
            We keep our focus narrow so every project gets our full attention, from the first
            conversation to long after launch.
          </p>
        </Reveal>

        <div className="grid gap-5 lg:grid-cols-12">
          {/* Feature: school system */}
          <Reveal className="lg:col-span-7 lg:row-span-2">
            <Link
              href={offerings[1].href}
              className="group relative flex h-full min-h-[560px] flex-col justify-between overflow-hidden rounded-[28px] bg-foreground p-8 text-background sm:p-10"
            >
              <Image src={PHOTOS.teacher} alt="A teacher with students in a Ghanaian classroom" fill sizes="(min-width:1024px) 55vw, 100vw" className="object-cover opacity-55 transition-transform duration-700 group-hover:scale-[1.03]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f19] via-[#0b0f19]/55 to-[#0b0f19]/10" />
              <div className="relative flex items-center justify-between">
                <span className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-white backdrop-blur">Most requested</span>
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
            <Reveal key={o.title} delay={0.06 * (i + 1)} className="lg:col-span-5">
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

const reasons = [
  { title: 'A local team you can meet', text: 'We’re in Tema. Visit us, or we’ll come to you.' },
  { title: 'Clear quotes in cedis', text: 'You know the full price before we start. No surprises.' },
  { title: 'Support on WhatsApp and phone', text: 'Real people who answer, in the channels you already use.' },
  { title: 'We train your staff', text: 'Hands-on training so your team is confident from day one.' },
]

export function WhyUsSection() {
  return (
    <section className="bg-sand/60 py-24 sm:py-32">
      <div className="container grid items-center gap-14 lg:grid-cols-12 lg:gap-20">
        <Reveal className="relative lg:col-span-5">
          <div className="grid grid-cols-5 gap-4">
            <div className="relative col-span-3 aspect-[3/4] overflow-hidden rounded-3xl">
              <Image src={PHOTOS.students} alt="Two smiling young Ghanaian women" fill sizes="(min-width:1024px) 25vw, 60vw" className="object-cover" />
            </div>
            <div className="col-span-2 flex flex-col gap-4 pt-12">
              <div className="relative aspect-[3/4] overflow-hidden rounded-3xl">
                <Image src={PHOTOS.smile} alt="A smiling student" fill sizes="(min-width:1024px) 16vw, 40vw" className="object-cover" />
              </div>
              <div className="relative aspect-square overflow-hidden rounded-3xl">
                <Image src={PHOTOS.developer} alt="A young developer working on a laptop" fill sizes="(min-width:1024px) 16vw, 40vw" className="object-cover" />
              </div>
            </div>
          </div>
        </Reveal>

        <div className="lg:col-span-7">
          <Reveal>
            <Eyebrow>Why McAforo</Eyebrow>
            <h2 className="font-display text-4xl leading-[1.1] tracking-[-0.015em] sm:text-5xl">
              Technology that works the way Ghana works.
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Most of our clients come to us through referrals. That only happens when
              people feel looked after, so that’s how we work.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2">
            {reasons.map((r, i) => (
              <Reveal key={r.title} delay={i * 0.05}>
                <p className="font-display text-sm text-gold">0{i + 1}</p>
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

const steps = [
  { title: 'Talk to us', text: 'A call, a WhatsApp message or a visit. Tell us what you need.' },
  { title: 'Proposal & quote', text: 'A clear plan, timeline and fixed price in cedis.' },
  { title: 'Build & review', text: 'You see progress every week and give feedback as we go.' },
  { title: 'Launch & support', text: 'We go live, train your team and stay on hand afterwards.' },
]

export function ProcessSection() {
  return (
    <section className="py-24 sm:py-32">
      <div className="container">
        <Reveal className="mx-auto mb-16 max-w-2xl text-center">
          <div className="flex justify-center"><Eyebrow>How it works</Eyebrow></div>
          <h2 className="font-display text-4xl leading-[1.1] tracking-[-0.015em] sm:text-5xl">
            Simple from start to finish.
          </h2>
        </Reveal>
        <ol className="grid gap-px overflow-hidden rounded-3xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.06} className="bg-card p-8 sm:p-9">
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
  if (!posts.length) return null
  return (
    <section className="border-t border-border py-24 sm:py-32">
      <div className="container">
        <Reveal className="mb-14 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow>From the blog</Eyebrow>
            <h2 className="font-display text-4xl leading-[1.1] tracking-[-0.015em] sm:text-5xl">
              Practical advice for growing organisations.
            </h2>
          </div>
          <Link href="/blog" className="group inline-flex items-center gap-2 text-[15px] font-medium text-foreground">
            All articles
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
  return (
    <section className="pb-24 sm:pb-32">
      <div className="container">
        <Reveal>
          <div className="relative overflow-hidden rounded-[32px] bg-sand">
            <div className="grid items-center lg:grid-cols-2">
              <div className="p-10 sm:p-14 lg:p-16">
                <Eyebrow>Let’s talk</Eyebrow>
                <h2 className="font-display text-4xl leading-[1.1] tracking-[-0.015em] sm:text-5xl">
                  Tell us what you need. We’ll take it from there.
                </h2>
                <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
                  A friendly first conversation, a clear quote in cedis, and no obligation.
                </p>
                <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                  <a
                    href={siteConfig.contact.whatsapp}
                    className="inline-flex items-center justify-center gap-2.5 rounded-full bg-primary px-7 py-4 text-[15px] font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
                  >
                    <MessageCircle className="h-[18px] w-[18px]" />
                    WhatsApp us
                  </a>
                  <Link
                    href="/contact"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-foreground/15 bg-background px-7 py-4 text-[15px] font-medium hover:border-foreground/40 transition-colors"
                  >
                    Request a quote
                  </Link>
                </div>
              </div>
              <div className="relative hidden h-full min-h-[420px] lg:block">
                <Image src={PHOTOS.team} alt="The team working together at laptops" fill sizes="50vw" className="object-cover" />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
