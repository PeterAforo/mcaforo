'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  TrendingUp,
  Globe,
  Building2,
  Users,
  Cpu,
  ArrowRight,
  Download,
  Target,
  Rocket,
  Shield,
  Mail,
  Loader2,
} from 'lucide-react'
import Link from 'next/link'

const metrics = [
  { label: 'Industries Served', value: '7+', icon: Building2 },
  { label: 'AI Systems Deployed', value: '12+', icon: Cpu },
  { label: 'Enterprise Clients', value: '50+', icon: Users },
  { label: 'Markets Active', value: '3', icon: Globe },
]

const roadmap = [
  {
    phase: 'Phase 1 — Foundation',
    status: 'completed',
    period: '2024',
    items: ['Enterprise website redesign', 'CMS & Client Portal MVP', 'AI Business Assistant', 'Core platform architecture'],
  },
  {
    phase: 'Phase 2 — Scale',
    status: 'in_progress',
    period: '2025',
    items: ['Advanced AI analytics engine', 'AI proposal generation', 'Advanced dashboards', 'Multi-tenant SaaS platform'],
  },
  {
    phase: 'Phase 3 — Expand',
    status: 'upcoming',
    period: '2026',
    items: ['Mobile app ecosystem', 'Digital twin systems', 'IoT integrations', 'Predictive intelligence at scale'],
  },
]

const focusAreas = [
  {
    icon: Target,
    title: 'Market Opportunity',
    description: "Africa's AI market is projected to reach $15.5 billion by 2030. McAforo is positioned to capture critical enterprise segments across construction, healthcare, agriculture, and smart infrastructure.",
  },
  {
    icon: Rocket,
    title: 'Competitive Advantage',
    description: 'Deep industry expertise combined with purpose-built AI systems gives McAforo an unparalleled advantage in markets where generic AI solutions fall short.',
  },
  {
    icon: Shield,
    title: 'Sustainable Revenue',
    description: 'SaaS-based licensing model with enterprise contracts ensures predictable recurring revenue. Average client retention exceeds 90% annually.',
  },
]

const statusColors: Record<string, string> = {
  completed: 'bg-secondary text-foreground border-border',
  in_progress: 'bg-secondary text-foreground border-border',
  upcoming: 'bg-card text-muted-foreground border-border',
}

export default function InvestorsPage() {
  const [formData, setFormData] = useState({ name: '', email: '', company: '', phone: '', message: '', type: 'INVESTOR' })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, service: `Investor Inquiry - ${formData.type}` }),
      })
      if (res.ok) setSubmitted(true)
    } catch (error) {
      console.error('Submission failed:', error)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden bg-[#000000]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.04),transparent_60%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:60px_60px]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFFFFF]/10 border border-[#FFFFFF]/20 text-xs font-medium text-[#FFFFFF] mb-6">
              <TrendingUp className="h-3.5 w-3.5" />
              Investor & Partnership Portal
            </span>
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mt-4 leading-tight">
              Building Africa&apos;s{' '}
              <span className="italic font-normal text-gold">
                AI Infrastructure
              </span>{' '}
              Future
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto mt-6">
              McAforo is creating the operating systems that power Africa&apos;s next generation of intelligent enterprises.
              Join us as we build the infrastructure layer for an AI-powered continent.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Metrics */}
      <section className="py-16 bg-[#000000] border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {metrics.map((m, i) => (
              <motion.div
                key={m.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center p-6 rounded-xl border border-border bg-card"
              >
                <m.icon className="h-6 w-6 text-[#FFFFFF] mx-auto mb-3" />
                <div className="text-3xl font-bold text-foreground">{m.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{m.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Invest */}
      <section className="py-20 bg-[#000000]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-foreground">Why McAforo</h2>
            <p className="text-muted-foreground mt-3 max-w-2xl mx-auto">Strategic advantages that position McAforo for exponential growth</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {focusAreas.map((area, i) => (
              <motion.div
                key={area.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-6 rounded-xl border border-border bg-card hover:bg-card transition-all"
              >
                <div className="p-3 rounded-lg bg-[#FFFFFF]/10 w-fit mb-4">
                  <area.icon className="h-5 w-5 text-[#FFFFFF]" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{area.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{area.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Roadmap */}
      <section className="py-20 bg-[#000000] border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-foreground">Strategic Roadmap</h2>
            <p className="text-muted-foreground mt-3">Our phased approach to building Africa&apos;s AI infrastructure</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {roadmap.map((phase, i) => (
              <motion.div
                key={phase.phase}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="p-6 rounded-xl border border-border bg-card"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-medium text-muted-foreground">{phase.period}</span>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded border ${statusColors[phase.status]}`}>
                    {phase.status.replace('_', ' ')}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-4">{phase.phase}</h3>
                <ul className="space-y-2">
                  {phase.items.map((item) => (
                    <li key={item} className="text-sm text-muted-foreground flex items-start gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-[#FFFFFF] mt-1.5 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section className="py-20 bg-[#000000] border-t border-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <h2 className="text-3xl font-bold text-foreground">Get in Touch</h2>
            <p className="text-muted-foreground mt-3">Interested in investing or partnering? We&apos;d love to hear from you.</p>
          </motion.div>

          {submitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center p-10 rounded-xl border border-border/20 bg-secondary"
            >
              <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center mx-auto mb-4">
                <Mail className="h-6 w-6 text-foreground" />
              </div>
              <h3 className="text-xl font-semibold text-foreground">Thank You</h3>
              <p className="text-muted-foreground mt-2">Your inquiry has been received. We&apos;ll be in touch shortly.</p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-border bg-card p-6">
              <div className="flex gap-2 mb-4">
                {['INVESTOR', 'PARTNERSHIP', 'MEDIA'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, type: t }))}
                    className={`px-4 py-2 text-xs font-medium rounded-lg border transition-all ${
                      formData.type === t
                        ? 'bg-[#FFFFFF]/10 text-[#FFFFFF] border-[#FFFFFF]/20'
                        : 'text-muted-foreground border-border hover:bg-secondary'
                    }`}
                  >
                    {t.charAt(0) + t.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Full Name *"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                  className="px-4 py-3 text-sm bg-card border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#FFFFFF]/30"
                />
                <input
                  type="email"
                  placeholder="Email Address *"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                  className="px-4 py-3 text-sm bg-card border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#FFFFFF]/30"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Company / Organization"
                  value={formData.company}
                  onChange={(e) => setFormData((p) => ({ ...p, company: e.target.value }))}
                  className="px-4 py-3 text-sm bg-card border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#FFFFFF]/30"
                />
                <input
                  type="tel"
                  placeholder="Phone Number"
                  value={formData.phone}
                  onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                  className="px-4 py-3 text-sm bg-card border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#FFFFFF]/30"
                />
              </div>
              <textarea
                placeholder="Your Message *"
                required
                rows={5}
                value={formData.message}
                onChange={(e) => setFormData((p) => ({ ...p, message: e.target.value }))}
                className="w-full px-4 py-3 text-sm bg-card border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#FFFFFF]/30 resize-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 text-sm font-medium bg-gradient-to-r from-[#FFFFFF] to-[#FFFFFF] text-[#000000] rounded-lg hover:shadow-lg hover:shadow-[#FFFFFF]/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                Submit Inquiry
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  )
}
