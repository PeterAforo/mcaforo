'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface Stat {
  value: string
  label: string
}

interface MonochromeStatsPanelProps {
  stats: Stat[]
  variant?: 'light' | 'dark'
  className?: string
}

export function MonochromeStatsPanel({
  stats,
  variant = 'light',
  className,
}: MonochromeStatsPanelProps) {
  const isDark = variant === 'dark'

  return (
    <div className={cn('grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8', className)}>
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: i * 0.1 }}
          className={cn(
            'text-center p-6 rounded-xl border',
            isDark
              ? 'border-white/10 bg-white/[0.03]'
              : 'border-[#0066FF]/30/10 bg-white'
          )}
        >
          <div
            className={cn(
              'text-3xl sm:text-4xl font-heading font-bold mb-1',
              isDark ? 'text-white' : 'text-black'
            )}
          >
            {stat.value}
          </div>
          <div className="text-sm text-white/40">{stat.label}</div>
        </motion.div>
      ))}
    </div>
  )
}
