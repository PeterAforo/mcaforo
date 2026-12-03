'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  Building2,
  Heart,
  Network,
  Cpu,
  Landmark,
  Sprout,
  Zap,
  ArrowUpRight,
} from 'lucide-react'
import { industries } from '@/lib/config/site'

const iconMap: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  Building2,
  Heart,
  Network,
  Cpu,
  Landmark,
  Sprout,
  Zap,
}

const industryColors = ['#0066FF', '#10B981', '#8B5CF6', '#00D4FF', '#EC4899', '#10B981', '#0066FF']

export function FutureIndustries() {
  return (
    <section className="relative py-24 sm:py-32 overflow-hidden bg-[#030014]">
      {/* Background effects */}
      <div className="absolute inset-0 bg-grid-pattern bg-grid-80 opacity-30" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-[#0066FF]/8 to-transparent rounded-full blur-[100px]" />

      <div className="container relative z-10">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 mb-6">
            <span className="text-sm font-medium text-[#8B5CF6]">Future Industries</span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-white">
            Transforming the Industries That{' '}
            <span className="bg-gradient-to-r from-[#0066FF] to-[#8B5CF6] bg-clip-text text-transparent">
              Shape Africa
            </span>
          </h2>
          <p className="mt-6 text-lg text-white/50">
            We build intelligent operating systems for the sectors driving continental growth — 
            from construction to healthcare, agriculture to governance.
          </p>
        </motion.div>

        {/* Industry grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {industries.map((industry, index) => {
            const IconComponent = iconMap[industry.icon] || Zap
            const color = industryColors[index] || '#0066FF'
            return (
              <motion.div
                key={industry.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
              >
                <Link
                  href={industry.href}
                  className="group relative flex flex-col h-full p-6 rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-sm hover:border-white/20 transition-all duration-500 overflow-hidden"
                >
                  {/* Hover glow */}
                  <div
                    className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{ background: `radial-gradient(circle at 50% 0%, ${color}15, transparent 70%)` }}
                  />

                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className="h-12 w-12 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:shadow-lg"
                        style={{ backgroundColor: `${color}15`, boxShadow: `0 0 0 0 ${color}00` }}
                      >
                        <IconComponent className="h-6 w-6" style={{ color }} />
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-white/20 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300" />
                    </div>

                    <h3 className="font-heading text-lg font-semibold text-white mb-2">
                      {industry.title}
                    </h3>
                    <p className="text-sm text-white/50 leading-relaxed">
                      {industry.description}
                    </p>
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
