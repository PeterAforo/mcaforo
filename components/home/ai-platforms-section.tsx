'use client'

import { motion } from 'framer-motion'
import { platforms } from '@/lib/config/site'

export function AIPlatformsSection() {
  return (
    <section className="relative py-24 sm:py-32 overflow-hidden bg-[#050520]">
      {/* Background */}
      <div className="absolute inset-0 bg-grid-pattern bg-grid-80 opacity-20" />
      <div className="absolute top-1/4 right-0 w-[500px] h-[500px] rounded-full bg-[#8B5CF6]/8 blur-[150px]" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-[#0066FF]/8 blur-[120px]" />

      <div className="container relative z-10">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#00D4FF]/30 bg-[#00D4FF]/10 mb-6">
            <span className="text-sm font-medium text-[#00D4FF]">AI Operating Systems</span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-white">
            Flagship Platforms Powering{' '}
            <span className="bg-gradient-to-r from-[#00D4FF] to-[#10B981] bg-clip-text text-transparent">
              Industry Intelligence
            </span>
          </h2>
          <p className="mt-6 text-lg text-white/50">
            Purpose-built AI operating systems that transform how entire industries operate — 
            from project planning to patient care.
          </p>
        </motion.div>

        {/* Platform cards */}
        <div className="grid gap-6 md:grid-cols-2">
          {platforms.map((platform, index) => (
            <motion.div
              key={platform.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="group relative rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-sm p-8 hover:border-white/20 transition-all duration-500 overflow-hidden"
            >
              {/* Glow accent */}
              <div
                className="absolute top-0 right-0 w-56 h-56 rounded-full blur-[80px] opacity-10 group-hover:opacity-25 transition-opacity duration-500"
                style={{ backgroundColor: platform.color }}
              />

              {/* Color bar */}
              <div className="h-1 w-16 rounded-full mb-6" style={{ backgroundColor: platform.color }} />

              <h3 className="font-heading text-xl sm:text-2xl font-bold text-white mb-3">
                {platform.title}
              </h3>
              <p className="text-white/50 mb-6 leading-relaxed">
                {platform.description}
              </p>

              {/* Metrics */}
              <div className="flex flex-wrap gap-2">
                {platform.metrics.map((metric) => (
                  <span
                    key={metric}
                    className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium border border-white/[0.08] bg-white/[0.03]"
                    style={{ color: platform.color }}
                  >
                    {metric}
                  </span>
                ))}
              </div>

              {/* Bottom gradient line */}
              <div
                className="absolute bottom-0 left-0 right-0 h-px opacity-0 group-hover:opacity-100 transition-all duration-500"
                style={{ background: `linear-gradient(to right, transparent, ${platform.color}, transparent)` }}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
