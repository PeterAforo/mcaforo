'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Brain, Workflow, Network, BarChart3, Shield, Cloud, Cpu, Bot } from 'lucide-react'

const solutions = [
  {
    title: 'AI-Powered Platforms',
    description: 'Industry-specific operating systems that combine machine learning, predictive analytics, and automation to transform how organizations operate.',
    icon: Brain,
    features: ['Predictive analytics', 'Natural language processing', 'Computer vision', 'Decision intelligence'],
    color: '#FFFFFF',
    href: '/solutions/ai-platforms',
  },
  {
    title: 'Intelligent Automation',
    description: 'End-to-end workflow automation that eliminates manual processes, reduces errors, and accelerates operational throughput.',
    icon: Workflow,
    features: ['Process mining', 'Robotic process automation', 'Workflow orchestration', 'AI-driven decisions'],
    color: '#FFFFFF',
    href: '/solutions/automation',
  },
  {
    title: 'IoT & Smart Infrastructure',
    description: 'Connected sensor networks, edge computing, and real-time monitoring systems for physical infrastructure management.',
    icon: Network,
    features: ['Sensor networks', 'Edge computing', 'Digital twins', 'Predictive maintenance'],
    color: '#10B981',
    href: '/solutions/smart-infrastructure',
  },
  {
    title: 'Data & Analytics',
    description: 'Enterprise data platforms that transform raw operational data into actionable intelligence for strategic decision-making.',
    icon: BarChart3,
    features: ['Data lakes', 'Real-time dashboards', 'Business intelligence', 'Custom reporting'],
    color: '#F59E0B',
    href: '/solutions/data-analytics',
  },
  {
    title: 'Cybersecurity Systems',
    description: 'AI-powered threat detection, vulnerability management, and autonomous defense systems for critical infrastructure.',
    icon: Shield,
    features: ['Threat intelligence', 'Zero-trust architecture', 'Incident response', 'Compliance automation'],
    color: '#EC4899',
    href: '/solutions/cybersecurity',
  },
  {
    title: 'Cloud Infrastructure',
    description: 'Scalable, resilient cloud architectures designed for African enterprises — optimized for local conditions and global standards.',
    icon: Cloud,
    features: ['Multi-cloud strategy', 'Infrastructure as code', 'Auto-scaling', 'Disaster recovery'],
    color: '#FFFFFF',
    href: '/solutions/cloud',
  },
  {
    title: 'Custom Software Engineering',
    description: 'Purpose-built applications and platforms engineered for specific operational requirements and industry regulations.',
    icon: Cpu,
    features: ['Enterprise applications', 'API ecosystems', 'Mobile platforms', 'Legacy modernization'],
    color: '#FFFFFF',
    href: '/solutions/software-engineering',
  },
  {
    title: 'AI Agents & Assistants',
    description: 'Autonomous AI agents that handle complex tasks — from customer interactions to operational decision-making.',
    icon: Bot,
    features: ['Conversational AI', 'Task automation agents', 'Knowledge retrieval', 'Multi-modal reasoning'],
    color: '#8B5CF6',
    href: '/solutions/ai-agents',
  },
]

export default function SolutionsPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden bg-background">
        <div className="hidden" />
        <div className="absolute top-1/3 right-0 w-[500px] h-[500px] opacity-30" />
        <div className="container relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl"
          >
            <div className="inline-flex items-center gap-3 mb-6 before:block before:h-px before:w-8 before:bg-gold/60">
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-gold">Solutions</span>
            </div>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-medium text-foreground mb-6">
              Intelligent Systems for{' '}
              <span className="italic font-normal text-gold">
                Real-World Industries
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl leading-relaxed">
              From AI-powered platforms to IoT infrastructure — we deliver mission-critical 
              technology systems that transform how African industries operate at scale.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Solutions Grid */}
      <section className="relative py-24 overflow-hidden bg-sand/50">
        <div className="hidden" />
        <div className="container relative z-10">
          <div className="grid gap-6 md:grid-cols-2">
            {solutions.map((solution, index) => {
              const IconComponent = solution.icon
              return (
                <motion.div
                  key={solution.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                >
                  <Link
                    href={solution.href}
                    className="group relative flex flex-col h-full p-8 rounded-2xl border border-border bg-card hover:bg-card hover:border-border transition-all duration-500 overflow-hidden"
                  >
                    {/* Glow */}
                    <div
                      className="absolute top-0 right-0 w-48 h-48 rounded-full blur-[100px] opacity-5 group-hover:opacity-15 transition-opacity duration-500"
                      style={{ backgroundColor: solution.color }}
                    />

                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-6">
                        <div
                          className="h-12 w-12 rounded-xl flex items-center justify-center"
                          style={{ backgroundColor: `${solution.color}15` }}
                        >
                          <IconComponent className="h-6 w-6" style={{ color: solution.color }} />
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all duration-300" />
                      </div>

                      <h3 className="font-heading text-xl font-medium text-foreground mb-3 group-hover:text-foreground transition-colors">
                        {solution.title}
                      </h3>
                      <p className="text-muted-foreground mb-6 leading-relaxed">
                        {solution.description}
                      </p>

                      <div className="flex flex-wrap gap-2 mt-auto">
                        {solution.features.map((feature) => (
                          <span
                            key={feature}
                            className="inline-flex px-3 py-1 rounded-lg text-xs font-medium border border-border bg-card text-muted-foreground"
                          >
                            {feature}
                          </span>
                        ))}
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
              Need a Custom Solution?
            </h2>
            <p className="text-lg text-muted-foreground mb-10">
              Every industry has unique challenges. Let&apos;s discuss how McAforo can architect 
              the intelligent systems your organization needs.
            </p>
            <Link
              href="/contact"
              className="group inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-primary-foreground bg-primary rounded-full hover:shadow-lg hover:shadow-black/5 transition-all duration-300"
            >
              Request a Consultation
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>
    </>
  )
}
