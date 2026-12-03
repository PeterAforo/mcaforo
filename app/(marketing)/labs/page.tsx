'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, FlaskConical, Atom, Bot, Box, Wifi, Building, Shield, Microscope } from 'lucide-react'

const researchAreas = [
  {
    title: 'AI Agents',
    description: 'Developing autonomous systems capable of multi-step reasoning, planning, tool use, and real-world task execution across complex domains.',
    icon: Bot,
    status: 'Active Research',
    color: '#FFFFFF',
  },
  {
    title: 'Robotics & Physical AI',
    description: 'Physical automation systems for construction sites, warehouses, and manufacturing — bridging the gap between AI and the physical world.',
    icon: Atom,
    status: 'Early Stage',
    color: '#EC4899',
  },
  {
    title: 'Digital Twins',
    description: 'High-fidelity virtual replicas of physical assets and systems for simulation, optimization, and predictive scenario planning.',
    icon: Box,
    status: 'Active Research',
    color: '#FFFFFF',
  },
  {
    title: 'Edge AI',
    description: 'On-device intelligence for environments with limited connectivity — enabling real-time AI in remote infrastructure and rural deployments.',
    icon: Wifi,
    status: 'Production Ready',
    color: '#10B981',
  },
  {
    title: 'Smart Cities',
    description: 'Integrated urban intelligence systems that manage traffic, energy, water, waste, and public services through unified AI orchestration.',
    icon: Building,
    status: 'Concept Phase',
    color: '#FFFFFF',
  },
  {
    title: 'Predictive Infrastructure',
    description: 'AI models that predict structural failures, equipment degradation, and system breakdowns before they occur — preventing catastrophic failures.',
    icon: Microscope,
    status: 'Active Research',
    color: '#F59E0B',
  },
  {
    title: 'AI Cybersecurity',
    description: 'Autonomous threat detection, attack prediction, and self-healing security systems that protect critical infrastructure in real-time.',
    icon: Shield,
    status: 'Active Research',
    color: '#00D4FF',
  },
]

const publications = [
  { title: 'Predictive Maintenance Models for African Infrastructure', type: 'Whitepaper', date: '2025' },
  { title: 'Edge AI Deployment in Low-Connectivity Environments', type: 'Research', date: '2025' },
  { title: 'Construction Safety Intelligence: An AI-First Approach', type: 'Case Study', date: '2024' },
  { title: 'Hospital Resource Optimization Using Reinforcement Learning', type: 'Research', date: '2024' },
]

export default function LabsPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden bg-background">
        <div className="hidden" />
        <div className="hidden" />
        <div className="hidden" />
        <div className="container relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl"
          >
            <div className="inline-flex items-center gap-3 mb-6 before:block before:h-px before:w-8 before:bg-gold/60">
              <FlaskConical className="h-4 w-4 text-foreground" />
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-gold">McAforo Labs</span>
            </div>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-medium text-foreground mb-6">
              Where Africa&apos;s Future{' '}
              <span className=" italic font-normal text-gold">
                Gets Invented
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl leading-relaxed">
              McAforo Labs is our research and innovation division — exploring frontier technologies 
              and transforming breakthrough ideas into production-ready infrastructure systems.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Research Areas */}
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
              Research <span className=" italic font-normal text-gold">Focus Areas</span>
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Active research programs pushing the boundaries of what&apos;s possible in African technology.
            </p>
          </motion.div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {researchAreas.map((area, index) => {
              const IconComponent = area.icon
              return (
                <motion.div
                  key={area.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08 }}
                  className="group relative p-6 rounded-2xl border border-border bg-card hover:bg-card hover:border-border transition-all duration-500 overflow-hidden"
                >
                  <div
                    className="absolute top-0 right-0 w-32 h-32 rounded-full blur-[80px] opacity-0 group-hover:opacity-10 transition-opacity duration-500"
                    style={{ backgroundColor: area.color }}
                  />
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className="h-11 w-11 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: `${area.color}15` }}
                      >
                        <IconComponent className="h-5 w-5" style={{ color: area.color }} />
                      </div>
                      <span
                        className="text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-md border"
                        style={{ color: area.color, borderColor: `${area.color}30`, backgroundColor: `${area.color}08` }}
                      >
                        {area.status}
                      </span>
                    </div>
                    <h3 className="font-heading text-lg font-semibold text-foreground mb-2">{area.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{area.description}</p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Publications */}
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
              Publications & <span className="italic font-normal text-gold">Research</span>
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Sharing our findings with the broader technology community.
            </p>
          </motion.div>

          <div className="max-w-3xl mx-auto space-y-4">
            {publications.map((pub, index) => (
              <motion.div
                key={pub.title}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group flex items-center justify-between p-5 rounded-xl border border-border bg-card hover:bg-card hover:border-border transition-all duration-300"
              >
                <div className="flex-1">
                  <h3 className="font-medium text-foreground text-sm group-hover:text-foreground transition-colors">{pub.title}</h3>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-foreground">{pub.type}</span>
                    <span className="text-xs text-muted-foreground">{pub.date}</span>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 overflow-hidden bg-sand/50">
        <div className="hidden" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] opacity-15" />
        <div className="container relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl mx-auto text-center"
          >
            <h2 className="font-heading text-3xl sm:text-4xl font-medium text-foreground mb-6">
              Collaborate With McAforo Labs
            </h2>
            <p className="text-lg text-muted-foreground mb-10">
              We partner with universities, research institutions, and forward-thinking enterprises 
              to push the boundaries of African technology.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/contact"
                className="group inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-primary-foreground bg-primary rounded-full hover:shadow-lg hover:shadow-black/5 transition-all duration-300"
              >
                Partner With Labs
                <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/careers"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-foreground border border-border bg-secondary rounded-xl hover:bg-secondary transition-all duration-300"
              >
                Join the Team
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  )
}
