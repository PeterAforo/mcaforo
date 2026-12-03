'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion'
import { ArrowLeft, ArrowRight, ChevronDown, GraduationCap, HeartPulse, MessageCircle, Globe } from 'lucide-react'
import { siteConfig } from '@/lib/config/site'

const img = (id: string) => `https://images.unsplash.com/photo-${id}?w=1800&q=80&auto=format&fit=crop`

type Slide = {
  key: string
  label: string
  eyebrow: string
  title: string[] // lines; the last line is set in gold italic
  text: string
  image: string
  alt: string
  focus: string
  card?: 'school' | 'hospital' | 'web'
}

const SLIDES: Slide[] = [
  {
    key: 'school',
    label: 'Schools',
    eyebrow: 'School management system',
    title: ['Run your school', 'without the paperwork.'],
    text: 'Admissions, fees, results and parent communication in one simple system your staff will actually use.',
    image: img('1627423896085-e3e694d88e40'),
    alt: 'Students in a Ghanaian classroom raising their hands',
    focus: 'center 35%',
    card: 'school',
  },
  {
    key: 'hospital',
    label: 'Hospitals',
    eyebrow: 'Hospital management system',
    title: ['Better care starts', 'with better records.'],
    text: 'Patient records, appointments, pharmacy and billing for hospitals and clinics across Ghana.',
    image: img('1536064479547-7ee40b74b807'),
    alt: 'A Ghanaian doctor at her desk with a young patient',
    focus: 'center 40%',
    card: 'hospital',
  },
  {
    key: 'web',
    label: 'Websites',
    eyebrow: 'Business websites',
    title: ['A website that makes', 'people trust you.'],
    text: 'Fast, professional websites for businesses and churches, with WhatsApp and call buttons built in.',
    image: img('1620829813573-7c9e1877706f'),
    alt: 'A young Ghanaian developer working on a laptop',
    focus: 'center 30%',
    card: 'web',
  },
  {
    key: 'ghana',
    label: 'Made in Ghana',
    eyebrow: 'Web & software studio · Tema',
    title: ['Built in Ghana,', 'for the people we know.'],
    text: 'A local team, clear quotes in cedis, and real support on WhatsApp and phone.',
    image: img('1584012961505-507d844cc8a0'),
    alt: 'Two smiling young Ghanaian women',
    focus: 'center 30%',
  },
]

const DURATION = 7000
const EASE = [0.77, 0, 0.175, 1] as const

/* ---------------- floating product cards ---------------- */

function GlassCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-[19rem] rounded-[22px] border border-white/40 bg-white/85 p-5 text-foreground shadow-[0_30px_80px_-20px_rgba(0,0,0,0.45)] backdrop-blur-xl">
      {children}
    </div>
  )
}

function CardHeader({ icon: Icon, title, sub }: { icon: React.ComponentType<{ className?: string }>; title: string; sub: string }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sand">
          <Icon className="h-4 w-4 text-foreground" />
        </span>
        <div>
          <p className="text-[13px] font-medium leading-tight">{title}</p>
          <p className="text-[11px] text-muted-foreground">{sub}</p>
        </div>
      </div>
      <span className="flex items-center gap-1.5 rounded-full bg-[#E8F3EC] px-2.5 py-1 text-[11px] font-medium text-[#1F7A47]">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#1F7A47]" />
        Live
      </span>
    </div>
  )
}

function Bars({ values }: { values: number[] }) {
  return (
    <div className="flex h-12 items-end gap-1.5">
      {values.map((h, i) => (
        <motion.span
          key={i}
          initial={{ height: 0 }}
          animate={{ height: `${h}%` }}
          transition={{ duration: 0.8, delay: 0.9 + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="w-2 rounded-full"
          style={{ backgroundColor: i === values.length - 1 ? 'hsl(37 62% 44%)' : 'rgba(17,24,39,0.14)' }}
        />
      ))}
    </div>
  )
}

function ProductCard({ type }: { type: NonNullable<Slide['card']> }) {
  if (type === 'school') {
    return (
      <GlassCard>
        <CardHeader icon={GraduationCap} title="School dashboard" sub="Second term · Week 7" />
        <div className="mt-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Fees collected</p>
            <p className="mt-1 font-display text-[1.8rem] leading-none tracking-tight">GH₵ 184,250</p>
            <p className="mt-1.5 text-[11px] text-[#1F7A47]">↑ 12% vs last term</p>
          </div>
          <Bars values={[42, 58, 51, 70, 64, 82, 92]} />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-4 text-[12px]">
          <div className="rounded-xl bg-sand/70 px-3 py-2"><p className="text-muted-foreground">Attendance</p><p className="font-medium">96.4%</p></div>
          <div className="rounded-xl bg-sand/70 px-3 py-2"><p className="text-muted-foreground">Reports sent</p><p className="font-medium">412 parents</p></div>
        </div>
      </GlassCard>
    )
  }
  if (type === 'hospital') {
    return (
      <GlassCard>
        <CardHeader icon={HeartPulse} title="Clinic today" sub="Outpatients · Morning" />
        <div className="mt-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Patients seen</p>
            <p className="mt-1 font-display text-[1.8rem] leading-none tracking-tight">128</p>
            <p className="mt-1.5 text-[11px] text-[#1F7A47]">Average wait 14 min</p>
          </div>
          <Bars values={[30, 45, 62, 80, 74, 58, 66]} />
        </div>
        <div className="mt-4 space-y-2 border-t border-border pt-4 text-[12px]">
          {[['09:30', 'A. Mensah · Consultation'], ['09:45', 'K. Owusu · Lab results']].map(([t, n]) => (
            <div key={t} className="flex items-center justify-between rounded-xl bg-sand/70 px-3 py-2">
              <span className="font-medium">{t}</span>
              <span className="text-muted-foreground">{n}</span>
            </div>
          ))}
        </div>
      </GlassCard>
    )
  }
  return (
    <GlassCard>
      <CardHeader icon={Globe} title="Your website" sub="This week" />
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Visitors</p>
          <p className="mt-1 font-display text-[1.8rem] leading-none tracking-tight">2,431</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">WhatsApp chats</p>
          <p className="mt-1 font-display text-[1.8rem] leading-none tracking-tight">37</p>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#E8F3EC] px-3 py-2.5 text-[12px] text-[#1F7A47]">
        <MessageCircle className="h-4 w-4" />
        New enquiry: &ldquo;Do you deliver to Kumasi?&rdquo;
      </div>
    </GlassCard>
  )
}

/* ---------------- headline reveal ---------------- */

function RevealTitle({ lines, reduce }: { lines: string[]; reduce: boolean }) {
  let n = 0
  return (
    <h1 className="font-display text-[2.7rem] leading-[1.02] tracking-[-0.025em] text-white sm:text-6xl lg:text-[5.25rem]">
      {lines.map((line, li) => (
        <span key={li} className={`block ${li === lines.length - 1 ? 'italic text-[#E3B567]' : ''}`}>
          {line.split(' ').map((word, wi) => {
            const i = n++
            return (
              <span key={wi} className="inline-block overflow-hidden pb-[0.12em] align-top">
                <motion.span
                  className="inline-block"
                  initial={reduce ? { opacity: 0 } : { y: '110%', rotate: 4 }}
                  animate={reduce ? { opacity: 1 } : { y: '0%', rotate: 0 }}
                  exit={reduce ? { opacity: 0 } : { y: '-110%', rotate: -2, transition: { duration: 0.45, ease: EASE, delay: i * 0.015 } }}
                  transition={reduce ? { duration: 0.4 } : { duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.35 + i * 0.055 }}
                >
                  {word}
                  {wi < line.split(' ').length - 1 ? ' ' : ''}
                </motion.span>
              </span>
            )
          })}
        </span>
      ))}
    </h1>
  )
}

/* ---------------- slider ---------------- */

export function HeroSlider() {
  // Read the motion preference after mount so server and client render the same markup.
  const prefersReduced = useReducedMotion()
  const [reduce, setReduce] = React.useState(false)
  React.useEffect(() => setReduce(!!prefersReduced), [prefersReduced])
  const [[index, dir], setState] = React.useState<[number, number]>([0, 1])
  const [paused, setPaused] = React.useState(false)
  const touchX = React.useRef<number | null>(null)
  const slide = SLIDES[index]

  const go = React.useCallback((next: number, d?: number) => {
    setState(([cur]) => {
      const target = (next + SLIDES.length) % SLIDES.length
      return [target, d ?? (target > cur ? 1 : -1)]
    })
  }, [])

  // autoplay
  React.useEffect(() => {
    if (paused || reduce) return
    const t = setTimeout(() => go(index + 1, 1), DURATION)
    return () => clearTimeout(t)
  }, [index, paused, reduce, go])

  // pause when tab hidden
  React.useEffect(() => {
    const onVis = () => setPaused(document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  // mouse parallax
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 60, damping: 20 })
  const sy = useSpring(my, { stiffness: 60, damping: 20 })
  const imgX = useTransform(sx, (v) => v * -18)
  const imgY = useTransform(sy, (v) => v * -12)
  const cardX = useTransform(sx, (v) => v * 22)
  const cardY = useTransform(sy, (v) => v * 16)

  const onMove = (e: React.MouseEvent) => {
    if (reduce) return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }

  const wipeFrom = dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)'

  return (
    <section
      className="relative h-dvh min-h-[640px] w-full overflow-hidden bg-[#0b0f19] text-white"
      onMouseMove={onMove}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return
        const dx = e.changedTouches[0].clientX - touchX.current
        if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1)
        touchX.current = null
      }}
      aria-roledescription="carousel"
      aria-label="What McAforo builds"
    >
      {/* Slides */}
      <AnimatePresence initial={false} custom={dir}>
        <motion.div
          key={slide.key}
          className="absolute inset-0"
          initial={reduce ? { opacity: 0 } : { clipPath: wipeFrom, zIndex: 2 }}
          animate={reduce ? { opacity: 1 } : { clipPath: 'inset(0 0 0 0%)', zIndex: 2 }}
          exit={reduce ? { opacity: 0 } : { zIndex: 1, transition: { duration: 1.2 } }}
          transition={{ duration: reduce ? 0.6 : 1.25, ease: EASE }}
        >
          <motion.div className="absolute -inset-6" style={{ x: imgX, y: imgY }}>
            <motion.div
              className="absolute inset-0"
              initial={reduce ? false : { scale: 1.18, x: dir > 0 ? '3%' : '-3%' }}
              animate={reduce ? undefined : { scale: 1.04, x: '0%' }}
              exit={reduce ? undefined : { scale: 1.1, filter: 'brightness(0.55)', transition: { duration: 1.25, ease: EASE } }}
              transition={{ duration: DURATION / 1000 + 1.5, ease: 'linear' }}
            >
              <Image
                src={slide.image}
                alt={slide.alt}
                fill
                priority={index === 0}
                sizes="100vw"
                className="object-cover"
                style={{ objectPosition: slide.focus }}
              />
            </motion.div>
          </motion.div>
          {/* legibility */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0b0f19]/85 via-[#0b0f19]/45 to-[#0b0f19]/5" />
          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#0b0f19]/80 to-transparent" />
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#0b0f19]/60 to-transparent" />
          <div className="absolute inset-0 bg-[#0b0f19]/35 sm:hidden" />
        </motion.div>
      </AnimatePresence>

      {/* Preload the other slides so transitions never flash */}
      <div className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0" aria-hidden="true">
        {SLIDES.filter((_, i) => i !== index).map((s) => (
          <Image key={s.key} src={s.image} alt="" width={1} height={1} sizes="100vw" loading="eager" />
        ))}
      </div>

      {/* Content */}
      <div className="container relative z-10 flex h-full flex-col justify-center pb-40 pt-28 sm:pb-36">
        <div className="max-w-3xl">
          <AnimatePresence mode="wait">
            <motion.div key={slide.key} exit={{ opacity: 1 }}>
              <motion.p
                className="mb-6 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.22em] text-[#E3B567]"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12, transition: { duration: 0.3 } }}
                transition={{ duration: 0.6, delay: reduce ? 0 : 0.2 }}
              >
                <motion.span
                  className="h-px bg-[#E3B567]"
                  initial={{ width: 0 }}
                  animate={{ width: 32 }}
                  transition={{ duration: 0.6, delay: 0.25 }}
                />
                {slide.eyebrow}
              </motion.p>
              <RevealTitle lines={slide.title} reduce={reduce} />
              <motion.p
                className="mt-7 max-w-xl text-lg leading-relaxed text-white/80 sm:text-xl"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10, transition: { duration: 0.3 } }}
                transition={{ duration: 0.7, delay: reduce ? 0 : 0.75 }}
              >
                {slide.text}
              </motion.p>
            </motion.div>
          </AnimatePresence>

          <motion.div
            className="mt-10 flex flex-col gap-3 sm:flex-row"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1 }}
          >
            <a
              href={siteConfig.contact.whatsapp}
              className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-white px-7 py-4 text-[15px] font-medium text-[#111827] shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)] transition-transform hover:-translate-y-0.5"
            >
              <MessageCircle className="h-[18px] w-[18px] text-[#1FA855]" />
              Chat with us on WhatsApp
            </a>
            <Link
              href="/projects"
              className="group inline-flex items-center justify-center gap-2 rounded-full border border-white/35 bg-white/10 px-7 py-4 text-[15px] font-medium text-white backdrop-blur-md transition-colors hover:bg-white/20"
            >
              See our work
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Floating product card */}
      <div className="pointer-events-none absolute inset-x-0 bottom-40 z-10 hidden lg:block">
        <div className="container flex justify-end">
        <AnimatePresence mode="wait">
          {slide.card && (
            <motion.div
              key={slide.card}
              style={{ x: cardX, y: cardY }}
              initial={{ opacity: 0, y: 40, rotate: 3, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.96, transition: { duration: 0.35 } }}
              transition={{ duration: 0.9, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <ProductCard type={slide.card} />
            </motion.div>
          )}
        </AnimatePresence>
        </div>
      </div>

      {/* Giant counter */}
      <div className="pointer-events-none absolute inset-x-0 top-28 z-10 hidden font-display text-white/90 md:block">
        <div className="container flex items-baseline justify-end gap-2">
          <span className="relative inline-block h-[4.75rem] w-[6rem] overflow-hidden text-7xl leading-[1.05]">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={index}
                className="absolute inset-0 text-right"
                initial={{ y: dir > 0 ? '100%' : '-100%' }}
                animate={{ y: '0%' }}
                exit={{ y: dir > 0 ? '-100%' : '100%' }}
                transition={{ duration: 0.8, ease: EASE }}
              >
                {String(index + 1).padStart(2, '0')}
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="text-xl text-white/50">/ {String(SLIDES.length).padStart(2, '0')}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="absolute inset-x-0 bottom-0 z-20">
        <div className="container flex items-end gap-6 pb-8 sm:pb-10">
          <div className="grid flex-1 grid-cols-4 gap-3 sm:gap-6">
            {SLIDES.map((s, i) => (
              <button
                key={s.key}
                type="button"
                onClick={() => go(i)}
                className="group text-left"
                aria-label={`Show slide ${i + 1}: ${s.label}`}
                aria-current={i === index}
              >
                <span className="relative block h-[2px] overflow-hidden rounded-full bg-white/25">
                  {i < index && <span className="absolute inset-0 bg-white/80" />}
                  {i === index && (
                    <motion.span
                      key={`${index}-${paused}`}
                      className="absolute inset-y-0 left-0 bg-[#E3B567]"
                      initial={{ width: reduce ? '100%' : '0%' }}
                      animate={{ width: paused ? undefined : '100%' }}
                      transition={{ duration: reduce ? 0 : DURATION / 1000, ease: 'linear' }}
                    />
                  )}
                </span>
                <span className={`mt-3 hidden items-baseline gap-2 overflow-hidden whitespace-nowrap text-sm transition-colors sm:flex ${i === index ? 'text-white' : 'text-white/55 group-hover:text-white/85'}`}>
                  <span className="hidden font-display text-xs text-white/50 lg:inline">{String(i + 1).padStart(2, '0')}</span>
                  {s.label}
                </span>
              </button>
            ))}
          </div>
          <div className="hidden gap-2 sm:flex">
            <button
              type="button"
              onClick={() => go(index - 1, -1)}
              className="hidden h-11 w-11 items-center lg:flex justify-center rounded-full border border-white/30 bg-white/10 backdrop-blur-md transition-colors hover:bg-white hover:text-[#111827]"
              aria-label="Previous slide"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1, 1)}
              className="hidden h-11 w-11 items-center lg:flex justify-center rounded-full border border-white/30 bg-white/10 backdrop-blur-md transition-colors hover:bg-white hover:text-[#111827]"
              aria-label="Next slide"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="flex h-11 items-center justify-center rounded-full border border-white/30 bg-white/10 px-4 text-xs font-medium uppercase tracking-[0.14em] backdrop-blur-md transition-colors hover:bg-white hover:text-[#111827]"
              aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
            >
              {paused ? 'Play' : 'Pause'}
            </button>
          </div>
          {/* Keeps the controls clear of the floating chat button */}
          <span aria-hidden className="w-14 shrink-0" />
        </div>
      </div>

      {/* Scroll cue */}
      <motion.button
        type="button"
        onClick={() => window.scrollTo({ top: window.innerHeight - 60, behavior: 'smooth' })}
        className="absolute bottom-28 left-1/2 z-20 hidden -translate-x-1/2 text-white/60 hover:text-white sm:block"
        animate={reduce ? undefined : { y: [0, 8, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        aria-label="Scroll down"
      >
        <ChevronDown className="h-5 w-5" />
      </motion.button>
    </section>
  )
}
