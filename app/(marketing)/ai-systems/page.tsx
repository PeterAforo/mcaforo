'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Brain, Bot, BarChart3, Activity, Gauge, Layers, Sparkles, Workflow } from 'lucide-react'

const aiCapabilities = [
  {
    title: 'Predictive Analytics',
    description: 'Machine learning models trained on operational data to forecast outcomes, detect anomalies, and recommend actions before problems occur.',
    icon: BarChart3,
    color: '#FFFFFF',
  },
  {
    title: 'AI Agents',
    description: 'Autonomous systems that reason, plan, and execute complex multi-step tasks — from customer interactions to infrastructure management.',
    icon: Bot,
    color: '#8B5CF6',
  },
  {
    title: 'Decision Intelligence',
    description: 'AI-powered decision support that synthesizes data from multiple sources to provide actionable recommendations for operational leaders.',
    icon: Brain,
    color: '#FFFFFF',
  },
  {
    title: 'Real-Time Monitoring',
    description: 'Continuous system observation with intelligent alerting, automated escalation, and self-healing capabilities.',
    icon: Activity,
    color: '#00D4FF',
  },
  {
    title: 'Process Automation',
    description: 'Intelligent workflow engines that automate repetitive tasks, route decisions, and orchestrate complex multi-system operations.',
    icon: Workflow,
    color: '#FFFFFF',
  },
  {
    title: 'Performance Optimization',
    description: 'Continuous AI-driven optimization of resources, schedules, and operations to maximize efficiency and minimize waste.',
    icon: Gauge,
    color: '#10B981',
  },
]

const platforms = [
  {
    id: 'construction',
    title: 'Construction AI OS',
    tagline: 'Intelligence for every stage of construction',
    description: 'End-to-end AI platform managing project planning, resource allocation, safety monitoring, progress tracking, and predictive delay prevention.',
    modules: ['Project Intelligence', 'Safety AI', 'Resource Optimizer', 'Progress Tracker', 'Delay Predictor', 'Cost Monitor'],
    color: '#FFFFFF',
  },
  {
    id: 'healthcare',
    title: 'Hospital AI OS',
    tagline: 'Operational intelligence for modern healthcare',
    description: 'Comprehensive hospital management platform with patient flow optimization, staff scheduling, resource allocation, and predictive care alerts.',
    modules: ['Patient Flow AI', 'Staff Optimizer', 'Resource Allocator', 'Bed Manager', 'Predictive Alerts', 'Equipment Tracker'],
    color: '#FFFFFF',
  },
  {
    id: 'infrastructure',
    title: 'Smart Infrastructure Platform',
    tagline: 'Monitor, predict, optimize physical assets',
    description: 'IoT-powered infrastructure management with digital twins, predictive maintenance, energy optimization, and real-time asset health monitoring.',
    modules: ['Digital Twin Engine', 'Maintenance AI', 'Energy Optimizer', 'Asset Health', 'Sensor Network', 'Alert System'],
    color: '#10B981',
  },
  {
    id: 'automation',
    title: 'AI Automation Suite',
    tagline: 'Enterprise-grade intelligent automation',
    description: 'Complete automation platform combining AI agents, workflow engines, decision intelligence, and process mining for enterprise operations.',
    modules: ['Agent Framework', 'Workflow Engine', 'Decision AI', 'Process Miner', 'Integration Hub', 'Analytics Core'],
    color: '#F59E0B',
  },
]

export default function AISystemsPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden bg-background">
        <div className="hidden" />
        <div className="absolute top-1/4 left-0 w-[500px] h-[500px] opacity-30" />
        <div className="container relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl"
          >
            <div className="inline-flex items-center gap-3 mb-6 before:block before:h-px before:w-8 before:bg-gold/60">
              <Sparkles className="h-4 w-4 text-foreground" />
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-gold">AI Systems</span>
            </div>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-medium text-foreground mb-6">
              Intelligent Systems That{' '}
              <span className="italic font-normal text-gold">
                Think, Predict & Act
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl leading-relaxed">
              Our AI systems combine predictive analytics, autonomous agents, and decision intelligence 
              to give industries capabilities that were previously impossible.
            </p>
          </motion.div>
        </div>
      </section>

      {/* AI Capabilities */}
      <section className="relative py-24 overflow-hidden bg-sand/50">
        <div className="hidden" />
        <div className="container relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center mb-16"
          >
            <h2 className="font-heading text-3xl sm:text-4xl font-medium text-foreground">
              Core AI <span className="italic font-normal text-gold">Capabilities</span>
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              The foundational intelligence layer that powers all our platforms.
            </p>
          </motion.div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {aiCapabilities.map((cap, index) => {
              const IconComponent = cap.icon
              return (
                <motion.div
                  key={cap.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08 }}
                  className="group p-6 rounded-2xl border border-border bg-card hover:bg-card hover:border-border transition-all duration-300"
                >
                  <div
                    className="h-11 w-11 rounded-xl flex items-center justify-center mb-4"
                    style={{ backgroundColor: `${cap.color}15` }}
                  >
                    <IconComponent className="h-5 w-5" style={{ color: cap.color }} />
                  </div>
                  <h3 className="font-heading text-base font-semibold text-foreground mb-2">{cap.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{cap.description}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Flagship Platforms */}
      <section className="relative py-24 overflow-hidden bg-background">
        <div className="hidden" />
        <div className="container relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center mb-16"
          >
            <h2 className="font-heading text-3xl sm:text-4xl font-medium text-foreground">
              Flagship <span className=" italic font-normal text-gold">Platforms</span>
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Industry-specific AI operating systems deployed at production scale.
            </p>
          </motion.div>

          <div className="space-y-8">
            {platforms.map((platform, index) => (
              <motion.div
                key={platform.id}
                id={platform.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="group relative p-8 sm:p-10 rounded-2xl border border-border bg-card hover:border-border transition-all duration-500 overflow-hidden"
              >
                {/* Glow */}
                <div
                  className="absolute top-0 right-0 w-64 h-64 rounded-full blur-[120px] opacity-5 group-hover:opacity-10 transition-opacity duration-700"
                  style={{ backgroundColor: platform.color }}
                />

                <div className="relative z-10 grid lg:grid-cols-2 gap-8 items-center">
                  <div>
                    <div
                      className="h-1 w-12 rounded-full mb-4"
                      style={{ backgroundColor: platform.color }}
                    />
                    <h3 className="font-heading text-2xl sm:text-3xl font-medium text-foreground mb-2">
                      {platform.title}
                    </h3>
                    <p className="text-sm font-medium mb-4" style={{ color: platform.color }}>
                      {platform.tagline}
                    </p>
                    <p className="text-muted-foreground leading-relaxed">
                      {platform.description}
                    </p>
                  </div>

                  <div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {platform.modules.map((module) => (
                        <div
                          key={module}
                          className="p-3 rounded-xl border border-border bg-card text-center"
                        >
                          <div className="flex items-center justify-center gap-1.5">
                            <Layers className="h-3 w-3" style={{ color: platform.color }} />
                            <span className="text-xs font-medium text-muted-foreground">{module}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 overflow-hidden bg-sand/50">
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
              Ready to Deploy AI at Scale?
            </h2>
            <p className="text-lg text-muted-foreground mb-10">
              Our AI platforms are production-ready and can be customized to your industry&apos;s 
              specific operational requirements.
            </p>
            <Link
              href="/contact"
              className="group inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-primary-foreground bg-primary rounded-full hover:shadow-lg hover:shadow-black/5 transition-all duration-300"
            >
              Schedule a Demo
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>
    </>
  )
}
