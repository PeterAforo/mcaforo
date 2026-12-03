'use client'

import { motion } from 'framer-motion'
import { whyMcAforo } from '@/lib/config/site'
import { CheckCircle2 } from 'lucide-react'

const pointColors = ['#0066FF', '#8B5CF6', '#10B981', '#00D4FF', '#EC4899', '#0066FF']

export function WhyMcAforoSection() {
  return (
    <section className="relative py-24 sm:py-32 overflow-hidden bg-[#050520]">
      {/* Background */}
      <div className="absolute inset-0 bg-grid-pattern bg-grid-80 opacity-15" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-[#0066FF]/6 blur-[150px]" />
      <div className="absolute top-0 left-[20%] w-[400px] h-[400px] rounded-full bg-[#8B5CF6]/5 blur-[120px]" />

      <div className="container relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          {/* Left - Content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.7 }}
            className="lg:sticky lg:top-32"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#EC4899]/30 bg-[#EC4899]/10 mb-6">
              <span className="text-sm font-medium text-[#EC4899]">Strategic Advantage</span>
            </div>
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
              Why Africa&apos;s Leading Enterprises{' '}
              <span className="bg-gradient-to-r from-[#EC4899] to-[#8B5CF6] bg-clip-text text-transparent">
                Choose McAforo
              </span>
            </h2>
            <p className="text-lg text-white/50 leading-relaxed">
              We combine African operational understanding with AI-first engineering to build
              systems that solve real problems across construction, healthcare, infrastructure
              and enterprise operations.
            </p>
          </motion.div>

          {/* Right - Points */}
          <div className="space-y-4">
            {whyMcAforo.map((point, index) => {
              const color = pointColors[index] || '#0066FF'
              return (
                <motion.div
                  key={point.title}
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="group flex gap-4 p-5 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/20 transition-all duration-300"
                >
                  <div className="flex-shrink-0 mt-0.5">
                    <div
                      className="h-8 w-8 rounded-lg flex items-center justify-center transition-all duration-300 group-hover:shadow-lg"
                      style={{ backgroundColor: `${color}20` }}
                    >
                      <CheckCircle2 className="h-4 w-4" style={{ color }} />
                    </div>
                  </div>
                  <div>
                    <h3 className="font-heading text-base font-semibold text-white mb-1 group-hover:text-white transition-colors">
                      {point.title}
                    </h3>
                    <p className="text-sm text-white/40 leading-relaxed">
                      {point.description}
                    </p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
