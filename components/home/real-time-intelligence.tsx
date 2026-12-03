'use client'

import { motion } from 'framer-motion'
import { Activity, Brain, AlertTriangle, TrendingUp, Gauge, BarChart3 } from 'lucide-react'

const metrics = [
  { label: 'Active AI Models', value: '24', change: '+3 this month', icon: Brain, color: '#0066FF' },
  { label: 'System Uptime', value: '99.97%', change: 'Last 90 days', icon: Activity, color: '#10B981' },
  { label: 'Predictions Made', value: '1.2M', change: '+18% accuracy', icon: TrendingUp, color: '#8B5CF6' },
  { label: 'Anomalies Detected', value: '847', change: 'Auto-resolved 94%', icon: AlertTriangle, color: '#EC4899' },
  { label: 'Response Time', value: '<50ms', change: 'P99 latency', icon: Gauge, color: '#00D4FF' },
  { label: 'Data Processed', value: '4.8TB', change: 'Daily throughput', icon: BarChart3, color: '#10B981' },
]

function AnimatedBar({ delay, color }: { delay: number; color: string }) {
  return (
    <motion.div
      initial={{ scaleY: 0.3 }}
      animate={{ scaleY: [0.3, 1, 0.5, 0.8, 0.4, 0.9, 0.6] }}
      transition={{ duration: 4, delay, repeat: Infinity, ease: 'easeInOut' }}
      className="w-1 h-8 rounded-full origin-bottom"
      style={{ backgroundColor: color, opacity: 0.5 }}
    />
  )
}

export function RealTimeIntelligence() {
  return (
    <section className="relative py-24 sm:py-32 overflow-hidden bg-[#030014]">
      {/* Background */}
      <div className="absolute inset-0 bg-grid-pattern bg-grid-80 opacity-15" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-radial-glow opacity-40" />
      <div className="absolute top-0 right-[20%] w-[300px] h-[300px] rounded-full bg-[#10B981]/8 blur-[120px]" />
      <div className="absolute bottom-0 left-[15%] w-[400px] h-[400px] rounded-full bg-[#EC4899]/6 blur-[150px]" />

      <div className="container relative z-10">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 mb-6">
            <div className="h-2 w-2 rounded-full bg-[#10B981] animate-pulse" />
            <span className="text-sm font-medium text-[#10B981]">Live Systems</span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-white">
            Real-Time{' '}
            <span className="bg-gradient-to-r from-[#10B981] to-[#00D4FF] bg-clip-text text-transparent">
              Operational Intelligence
            </span>
          </h2>
          <p className="mt-6 text-lg text-white/50">
            Our systems process millions of data points daily, delivering predictive insights 
            and automated responses across every connected infrastructure.
          </p>
        </motion.div>

        {/* Dashboard preview */}
        <div className="relative max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.8 }}
            className="relative rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-6 sm:p-8 overflow-hidden animate-glow-pulse"
          >
            {/* Top bar */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-[#EC4899]/60" />
                  <div className="w-3 h-3 rounded-full bg-[#10B981]/60" />
                  <div className="w-3 h-3 rounded-full bg-[#0066FF]/60" />
                </div>
                <span className="text-xs text-white/40 font-mono">mcaforo-intelligence-dashboard</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-[#10B981] animate-pulse" />
                <span className="text-xs text-[#10B981] font-medium">ALL SYSTEMS OPERATIONAL</span>
              </div>
            </div>

            {/* Metrics grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {metrics.map((metric, index) => {
                const IconComponent = metric.icon
                return (
                  <motion.div
                    key={metric.label}
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: index * 0.08 }}
                    className="relative p-4 rounded-xl border border-white/[0.08] bg-white/[0.02] group hover:border-white/20 transition-all duration-300 overflow-hidden"
                  >
                    {/* Card glow on hover */}
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      style={{ background: `radial-gradient(circle at 50% 50%, ${metric.color}08, transparent 70%)` }}
                    />

                    <div className="relative z-10">
                      <div className="flex items-center gap-2 mb-3">
                        <IconComponent className="h-4 w-4" style={{ color: metric.color }} />
                        <span className="text-xs text-white/50 font-medium">{metric.label}</span>
                      </div>
                      <div className="text-2xl sm:text-3xl font-heading font-bold text-white mb-1">
                        {metric.value}
                      </div>
                      <div className="text-xs" style={{ color: `${metric.color}99` }}>{metric.change}</div>
                    </div>

                    {/* Mini chart */}
                    <div className="absolute bottom-3 right-3 flex items-end gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <AnimatedBar key={i} delay={i * 0.3 + index * 0.1} color={metric.color} />
                      ))}
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>

          {/* Glow behind dashboard */}
          <div className="absolute -inset-4 rounded-3xl bg-gradient-to-b from-[#0066FF]/5 via-transparent to-[#8B5CF6]/5 -z-10 blur-xl" />
        </div>
      </div>
    </section>
  )
}
