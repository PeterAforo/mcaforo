'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight, FlaskConical } from 'lucide-react'
import { labsFocusAreas } from '@/lib/config/site'

const labColors = ['#0066FF', '#8B5CF6', '#00D4FF', '#10B981', '#EC4899', '#0066FF', '#8B5CF6']

export function LabsSection() {
  return (
    <section className="relative py-24 sm:py-32 overflow-hidden bg-[#030014]">
      {/* Background */}
      <div className="absolute inset-0 bg-grid-pattern bg-grid-80 opacity-20" />
      <div className="absolute top-1/3 left-0 w-[500px] h-[500px] rounded-full bg-[#8B5CF6]/6 blur-[150px]" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full bg-[#00D4FF]/5 blur-[120px]" />

      <div className="container relative z-10">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#0066FF]/30 bg-[#0066FF]/10 mb-6">
            <FlaskConical className="h-4 w-4 text-[#0066FF]" />
            <span className="text-sm font-medium text-[#0066FF]">McAforo Labs</span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-white">
            Where Africa&apos;s Future{' '}
            <span className="bg-gradient-to-r from-[#8B5CF6] to-[#00D4FF] bg-clip-text text-transparent">
              Gets Invented
            </span>
          </h2>
          <p className="mt-6 text-lg text-white/50">
            Our research division explores the frontiers of AI, robotics, and intelligent systems — 
            turning breakthrough ideas into production-ready infrastructure.
          </p>
        </motion.div>

        {/* Labs grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {labsFocusAreas.map((area, index) => {
            const color = labColors[index] || '#0066FF'
            return (
              <motion.div
                key={area.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: index * 0.06 }}
                className="group relative p-6 rounded-2xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/20 transition-all duration-500 overflow-hidden"
              >
                {/* Hover glow */}
                <div
                  className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: `radial-gradient(circle at 30% 0%, ${color}12, transparent 70%)` }}
                />

                <div className="relative z-10">
                  {/* Number */}
                  <div className="text-xs font-mono mb-3" style={{ color: `${color}80` }}>
                    {String(index + 1).padStart(2, '0')}
                  </div>

                  <h3 className="font-heading text-base font-semibold text-white mb-2">
                    {area.title}
                  </h3>
                  <p className="text-sm text-white/40 leading-relaxed">
                    {area.description}
                  </p>
                </div>

                {/* Bottom glow line */}
                <div
                  className="absolute bottom-0 left-6 right-6 h-px opacity-0 group-hover:opacity-100 transition-all duration-500"
                  style={{ background: `linear-gradient(to right, transparent, ${color}60, transparent)` }}
                />
              </motion.div>
            )
          })}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-12 text-center"
        >
          <Link
            href="/labs"
            className="group relative inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white rounded-xl overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-[#8B5CF6]/20"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-[#8B5CF6] to-[#0066FF]" />
            <span className="relative z-10">Explore McAforo Labs</span>
            <ArrowRight className="relative z-10 h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
