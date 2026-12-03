'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Zap } from 'lucide-react'

export function PremiumCTA() {
  return (
    <section className="relative py-24 sm:py-32 overflow-hidden bg-[#050520]">
      {/* Animated background */}
      <div className="absolute inset-0 bg-grid-pattern bg-grid-80 opacity-10" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] rounded-full bg-[#0066FF]/5 blur-[200px]" />
      <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-[#8B5CF6]/8 blur-[150px] animate-pulse-glow" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-[#00D4FF]/6 blur-[150px] animate-pulse-glow [animation-delay:2s]" />

      <div className="container relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.8 }}
          className="relative max-w-4xl mx-auto text-center"
        >
          {/* Glowing card */}
          <div className="relative p-12 sm:p-16 rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-sm overflow-hidden">
            {/* Animated border gradient */}
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-[#0066FF]/20 via-[#8B5CF6]/20 to-[#00D4FF]/20 opacity-0 hover:opacity-100 transition-opacity duration-700" />

            {/* Corner glows */}
            <div className="absolute top-0 left-0 w-32 h-32 bg-[#0066FF]/10 rounded-full blur-[60px]" />
            <div className="absolute bottom-0 right-0 w-32 h-32 bg-[#8B5CF6]/10 rounded-full blur-[60px]" />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#00D4FF]/30 bg-[#00D4FF]/10 mb-8">
                <Zap className="h-4 w-4 text-[#00D4FF]" />
                <span className="text-sm font-medium text-[#00D4FF]">Get Started</span>
              </div>

              <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold text-white mb-6">
                The Future Is{' '}
                <span className="bg-gradient-to-r from-[#0066FF] via-[#8B5CF6] to-[#00D4FF] bg-clip-text text-transparent bg-[size:200%] animate-text-gradient">
                  Intelligent Infrastructure.
                </span>
              </h2>

              <p className="text-lg sm:text-xl text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed">
                Whether you&apos;re building hospitals, cities, farms, or enterprises — 
                McAforo provides the intelligent systems layer that makes everything work smarter.
              </p>

              {/* CTA buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/contact"
                  className="group relative inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-white rounded-xl overflow-hidden transition-all duration-300 hover:scale-[1.03] hover:shadow-xl hover:shadow-[#0066FF]/25"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0066FF] to-[#8B5CF6] animate-gradient-shift bg-[size:200%]" />
                  <span className="relative z-10">Build The Future With McAforo</span>
                  <ArrowRight className="relative z-10 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/case-studies"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-white border border-white/20 bg-white/5 rounded-xl hover:bg-white/10 hover:border-[#8B5CF6]/40 transition-all duration-300"
                >
                  View Case Studies
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
