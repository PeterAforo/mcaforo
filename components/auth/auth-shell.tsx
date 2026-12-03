'use client'

import type { ComponentType, ReactNode } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, useReducedMotion, type Variants } from 'framer-motion'

export const AUTH_PHOTOS = {
  classroom: {
    src: 'https://images.unsplash.com/photo-1627423896085-e3e694d88e40?w=2000&q=80&auto=format&fit=crop',
    alt: 'Students in a Ghanaian classroom raising their hands',
    position: 'object-center',
    mobilePosition: 'object-[center_35%]',
  },
  friends: {
    src: 'https://images.unsplash.com/photo-1584012961505-507d844cc8a0?w=2000&q=80&auto=format&fit=crop',
    alt: 'Two smiling young Ghanaian women',
    position: 'object-[56%_center]',
    mobilePosition: 'object-[center_30%]',
  },
  student: {
    src: 'https://images.unsplash.com/photo-1744809448493-448812255e4d?w=1600&q=80&auto=format&fit=crop',
    alt: 'A smiling Ghanaian schoolboy in uniform',
    position: 'object-[center_30%]',
    mobilePosition: 'object-[center_25%]',
  },
} as const

export type AuthPhoto = keyof typeof AUTH_PHOTOS

export interface AuthChip {
  label: string
  Icon: ComponentType<{ className?: string }>
}

const OVERLAY =
  'bg-[linear-gradient(to_top_right,rgba(15,21,34,0.92)_0%,rgba(15,21,34,0.7)_45%,rgba(15,21,34,0.35)_100%)]'
const EASE = [0.22, 1, 0.36, 1] as const

const CHIP_SLOTS = [
  { className: 'right-12 top-[22%]', duration: 5.5, delay: 0 },
  { className: 'right-28 top-[38%]', duration: 6.5, delay: 0.8 },
  { className: 'right-14 top-[54%]', duration: 7, delay: 1.6 },
]

export const authInputClass =
  'h-11 rounded-lg bg-card transition-[border-color,box-shadow] duration-200 focus-visible:border-gold focus-visible:ring-gold/40 focus-visible:ring-offset-0'

export const authButtonClass =
  'group h-11 rounded-lg text-sm font-medium transition-[transform,box-shadow,background-color] duration-200 motion-safe:hover:-translate-y-px hover:shadow-lg hover:shadow-black/15 disabled:translate-y-0 disabled:shadow-none'

export const authArrowClass =
  'h-4 w-4 transition-transform duration-200 motion-safe:group-hover:translate-x-1'

function stagger(delayChildren: number, staggerChildren: number): Variants {
  return { hidden: {}, show: { transition: { delayChildren, staggerChildren } } }
}

export const authRise: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
}

/** A block on the form side that fades and rises in with the stagger. */
export function AuthItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div variants={authRise} className={className}>
      {children}
    </motion.div>
  )
}

function KenBurns({ reduce, children }: { reduce: boolean | null; children: ReactNode }) {
  return (
    <motion.div
      className="absolute inset-0"
      initial={reduce ? false : { scale: 1.08 }}
      animate={{ scale: 1 }}
      transition={{ duration: 12, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

interface AuthShellProps {
  eyebrow: string
  headline: string
  description: string
  /** Short line shown on the mobile photo banner. */
  mobileHeadline: string
  photo?: AuthPhoto
  chips?: AuthChip[]
  /** Link shown at the top right of the form column. */
  topRight?: ReactNode
  children: ReactNode
}

export function AuthShell({
  eyebrow,
  headline,
  description,
  mobileHeadline,
  photo = 'classroom',
  chips = [],
  topRight,
  children,
}: AuthShellProps) {
  const reduce = useReducedMotion()
  const p = AUTH_PHOTOS[photo]

  return (
    <div className="theme-light grid min-h-dvh bg-background text-foreground lg:h-dvh lg:grid-cols-[1.05fr_1fr] lg:overflow-hidden">
      {/* Brand panel (stays put; on lg the form column scrolls on its own) */}
      <aside className="relative hidden overflow-hidden bg-[#0F1522] p-12 text-[#FBF9F5] lg:flex lg:flex-col lg:justify-between">
        <KenBurns reduce={reduce}>
          <Image src={p.src} alt={p.alt} fill priority sizes="50vw" className={`object-cover ${p.position}`} />
        </KenBurns>
        <div className={`pointer-events-none absolute inset-0 ${OVERLAY}`} />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -left-24 bottom-[-120px] h-[420px] w-[420px] rounded-full bg-[#C99A3B]/25 blur-[110px]"
          animate={reduce ? undefined : { x: [0, 90, 30], y: [0, -70, -20] }}
          transition={{ duration: 19, ease: 'easeInOut', repeat: Infinity, repeatType: 'mirror' }}
        />

        {chips.length > 0 && (
          <div aria-hidden className="pointer-events-none absolute inset-0 hidden xl:block">
            {chips.slice(0, CHIP_SLOTS.length).map(({ label, Icon }, i) => {
              const slot = CHIP_SLOTS[i]
              return (
                <motion.div
                  key={label}
                  className={`absolute ${slot.className}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.7 + i * 0.15, ease: EASE }}
                >
                  <motion.div
                    className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-sm text-white shadow-lg shadow-black/20 backdrop-blur-md"
                    animate={reduce ? undefined : { y: [-6, 6] }}
                    transition={{ duration: slot.duration, delay: slot.delay, ease: 'easeInOut', repeat: Infinity, repeatType: 'mirror' }}
                  >
                    <Icon className="h-4 w-4 text-[#C99A3B]" />
                    {label}
                  </motion.div>
                </motion.div>
              )
            })}
          </div>
        )}

        <motion.div
          className="relative flex h-full flex-col justify-between"
          variants={stagger(0.1, 0.1)}
          initial={reduce ? 'show' : 'hidden'}
          animate="show"
        >
          <motion.div variants={authRise}>
            <Link href="/" className="flex w-fit items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FBF9F5]">
                <Image src="/logo.png" alt="McAforo" width={24} height={24} />
              </span>
              <span className="font-display text-xl font-medium tracking-tight">McAforo</span>
            </Link>
          </motion.div>
          <div className="max-w-md">
            <motion.p variants={authRise} className="text-[11px] uppercase tracking-[0.18em] text-[#C99A3B]">
              {eyebrow}
            </motion.p>
            <motion.h2 variants={authRise} className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight">
              {headline}
            </motion.h2>
            <motion.p variants={authRise} className="mt-4 text-white/70">
              {description}
            </motion.p>
            <motion.p variants={authRise} className="mt-10 text-xs text-white/40">
              &copy; {new Date().getFullYear()} McAforo
            </motion.p>
          </div>
        </motion.div>
      </aside>

      {/* Form column */}
      <main className="flex flex-col px-6 py-8 sm:px-10 lg:overflow-y-auto">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 lg:invisible">
            <Image src="/logo.png" alt="McAforo" width={32} height={32} />
            <span className="font-display text-lg font-medium">McAforo</span>
          </Link>
          {topRight}
        </div>

        <motion.div
          className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-10 lg:py-12"
          variants={stagger(0.35, 0.08)}
          initial={reduce ? 'show' : 'hidden'}
          animate="show"
        >
          {/* Mobile photo banner */}
          <motion.div variants={authRise} className="relative mb-8 h-40 overflow-hidden rounded-2xl bg-[#0F1522] lg:hidden">
            <KenBurns reduce={reduce}>
              <Image
                src={p.src}
                alt={p.alt}
                fill
                priority
                sizes="(min-width: 640px) 400px, 100vw"
                className={`object-cover ${p.mobilePosition}`}
              />
            </KenBurns>
            <div className={`absolute inset-0 ${OVERLAY}`} />
            <div className="absolute inset-x-5 bottom-4 text-[#FBF9F5]">
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#C99A3B]">{eyebrow}</p>
              <p className="mt-1 font-display text-lg leading-snug">{mobileHeadline}</p>
            </div>
          </motion.div>

          {children}
        </motion.div>
      </main>
    </div>
  )
}

/** Round icon badge used on success / status screens. */
export function AuthStatusIcon({ children, tone = 'success' }: { children: ReactNode; tone?: 'success' | 'neutral' }) {
  return (
    <div
      className={
        tone === 'success'
          ? 'mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
          : 'mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-gold/10 text-gold ring-1 ring-gold/30'
      }
    >
      {children}
    </div>
  )
}
