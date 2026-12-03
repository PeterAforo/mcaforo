'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Building2, Heart, Network, Cpu, Landmark, Sprout, Zap, GraduationCap } from 'lucide-react'

const industries = [
  {
    title: 'Construction',
    headline: 'AI-Powered Construction Intelligence',
    description: 'Predictive project management, resource optimization, safety monitoring, and real-time visibility across every construction lifecycle stage.',
    icon: Building2,
    metrics: ['40% fewer delays', '60% cost visibility', 'Real-time safety alerts'],
    color: '#FFFFFF',
    href: '/industries/construction',
  },
  {
    title: 'Healthcare',
    headline: 'Intelligent Hospital Operating Systems',
    description: 'Patient flow optimization, resource allocation, diagnostic support, and operational intelligence for modern healthcare facilities.',
    icon: Heart,
    metrics: ['30% efficiency gain', 'Predictive staffing', 'Smart scheduling'],
    color: '#FFFFFF',
    href: '/industries/healthcare',
  },
  {
    title: 'Smart Infrastructure',
    headline: 'IoT-Powered Asset Management',
    description: 'Connected sensor networks, predictive maintenance, digital twins, and real-time monitoring for physical infrastructure assets.',
    icon: Network,
    metrics: ['Predictive maintenance', '99.9% uptime', 'Digital twin ready'],
    color: '#10B981',
    href: '/industries/infrastructure',
  },
  {
    title: 'IoT & Telemetry',
    headline: 'Edge Intelligence Networks',
    description: 'Real-time sensor data processing, edge computing, operational telemetry, and automated response systems for industrial environments.',
    icon: Cpu,
    metrics: ['<50ms latency', 'Edge processing', 'Auto-response'],
    color: '#FFFFFF',
    href: '/industries/iot',
  },
  {
    title: 'Government',
    headline: 'Digital Governance Platforms',
    description: 'Citizen service automation, public sector digitization, transparent governance systems, and smart city infrastructure.',
    icon: Landmark,
    metrics: ['Citizen portals', 'Process automation', 'Data transparency'],
    color: '#FFFFFF',
    href: '/industries/government',
  },
  {
    title: 'Agriculture',
    headline: 'Precision Farming Intelligence',
    description: 'Climate-adaptive farming systems, supply chain optimization, yield prediction, and agricultural data platforms.',
    icon: Sprout,
    metrics: ['Yield prediction', 'Supply chain AI', 'Climate adaptation'],
    color: '#FFFFFF',
    href: '/industries/agriculture',
  },
  {
    title: 'Enterprise',
    headline: 'Operational Automation Suites',
    description: 'Workflow intelligence, process mining, AI-driven decision support, and enterprise resource optimization platforms.',
    icon: Zap,
    metrics: ['80% task automation', 'AI decisions', 'Process mining'],
    color: '#F59E0B',
    href: '/industries/enterprise',
  },
  {
    title: 'Education',
    headline: 'Intelligent Learning Systems',
    description: 'Adaptive learning platforms, institutional management, student analytics, and AI-powered educational content delivery.',
    icon: GraduationCap,
    metrics: ['Adaptive learning', 'Student analytics', 'Smart scheduling'],
    color: '#EC4899',
    href: '/industries/education',
  },
]

export default function IndustriesPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden bg-background">
        <div className="hidden" />
        <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] opacity-20" />
        <div className="container relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl"
          >
            <div className="inline-flex items-center gap-3 mb-6 before:block before:h-px before:w-8 before:bg-gold/60">
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-gold">Industries</span>
            </div>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-medium text-foreground mb-6">
              Transforming the Industries{' '}
              <span className=" italic font-normal text-gold">
                That Shape Africa
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl leading-relaxed">
              We build purpose-specific AI operating systems for the sectors driving continental 
              growth — each powered by domain expertise and real operational data.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Industries Grid */}
      <section className="relative py-24 overflow-hidden bg-sand/50">
        <div className="hidden" />
        <div className="container relative z-10">
          <div className="grid gap-6 lg:grid-cols-2">
            {industries.map((industry, index) => {
              const IconComponent = industry.icon
              return (
                <motion.div
                  key={industry.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                >
                  <Link
                    href={industry.href}
                    className="group relative flex flex-col h-full p-8 rounded-2xl border border-border bg-card hover:bg-card hover:border-border transition-all duration-500 overflow-hidden"
                  >
                    {/* Glow */}
                    <div
                      className="absolute top-0 right-0 w-56 h-56 rounded-full blur-[120px] opacity-5 group-hover:opacity-15 transition-opacity duration-700"
                      style={{ backgroundColor: industry.color }}
                    />

                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-4">
                        <div
                          className="h-12 w-12 rounded-xl flex items-center justify-center"
                          style={{ backgroundColor: `${industry.color}15` }}
                        >
                          <IconComponent className="h-6 w-6" style={{ color: industry.color }} />
                        </div>
                        <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                          {industry.title}
                        </span>
                      </div>

                      <h3 className="font-heading text-xl font-medium text-foreground mb-3">
                        {industry.headline}
                      </h3>
                      <p className="text-muted-foreground mb-6 leading-relaxed">
                        {industry.description}
                      </p>

                      <div className="flex flex-wrap gap-2 mb-6">
                        {industry.metrics.map((metric) => (
                          <span
                            key={metric}
                            className="inline-flex px-3 py-1.5 rounded-lg text-xs font-medium border border-border bg-card"
                            style={{ color: industry.color }}
                          >
                            {metric}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                        <span>Learn more</span>
                        <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 overflow-hidden bg-background">
        <div className="hidden" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] opacity-20" />
        <div className="container relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl mx-auto text-center"
          >
            <h2 className="font-heading text-3xl sm:text-4xl font-medium text-foreground mb-6">
              Your Industry Not Listed?
            </h2>
            <p className="text-lg text-muted-foreground mb-10">
              Our AI infrastructure is adaptable. If your industry faces operational complexity, 
              we can build the intelligent systems to solve it.
            </p>
            <Link
              href="/contact"
              className="group inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-primary-foreground bg-primary rounded-full hover:shadow-lg hover:shadow-black/5 transition-all duration-300"
            >
              Discuss Your Industry
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>
    </>
  )
}
