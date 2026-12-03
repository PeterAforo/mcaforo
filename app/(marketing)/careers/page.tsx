'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, MapPin, Briefcase, Clock } from 'lucide-react'

const openings = [
  {
    title: 'Senior AI/ML Engineer',
    department: 'AI Systems',
    location: 'Accra, Ghana (Hybrid)',
    type: 'Full-time',
    description: 'Build production ML pipelines, train domain-specific models, and architect our core AI inference systems.',
  },
  {
    title: 'Full-Stack Engineer (Next.js)',
    department: 'Platform Engineering',
    location: 'Accra, Ghana (Hybrid)',
    type: 'Full-time',
    description: 'Develop enterprise web platforms and dashboards for our AI operating systems using Next.js, TypeScript, and modern tooling.',
  },
  {
    title: 'IoT / Embedded Systems Engineer',
    department: 'Smart Infrastructure',
    location: 'Accra, Ghana',
    type: 'Full-time',
    description: 'Design sensor networks, edge computing systems, and IoT data pipelines for infrastructure monitoring.',
  },
  {
    title: 'Product Designer (UI/UX)',
    department: 'Design',
    location: 'Remote (Africa)',
    type: 'Full-time',
    description: 'Create premium interfaces for complex AI systems — making enterprise intelligence beautiful and intuitive.',
  },
  {
    title: 'DevOps / Infrastructure Engineer',
    department: 'Platform Engineering',
    location: 'Accra, Ghana (Hybrid)',
    type: 'Full-time',
    description: 'Manage cloud infrastructure, CI/CD pipelines, monitoring systems, and ensure 99.9% uptime for production deployments.',
  },
  {
    title: 'Data Engineer',
    department: 'AI Systems',
    location: 'Remote (Africa)',
    type: 'Full-time',
    description: 'Build data pipelines, ETL systems, and analytics infrastructure that powers our AI platforms.',
  },
]

const benefits = [
  'Competitive salary + equity options',
  'Remote-friendly work policy',
  'Health insurance coverage',
  'Learning & conference budget',
  'Work on continental-scale AI systems',
  'Direct impact on African industries',
]

export default function CareersPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden bg-background">
        <div className="hidden" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] opacity-25" />
        <div className="container relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border/20 bg-secondary mb-6">
              <span className="text-sm font-medium text-foreground">Careers</span>
            </div>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-medium text-foreground mb-6">
              Build the Systems That{' '}
              <span className=" italic font-normal text-gold">
                Power a Continent
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl leading-relaxed">
              Join a team of world-class engineers, designers, and strategists building AI infrastructure 
              for Africa&apos;s most critical industries. This is not another startup — this is continental-scale impact.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Why Join */}
      <section className="relative py-16 bg-sand/50 border-y border-border">
        <div className="container">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {benefits.map((benefit, index) => (
              <motion.div
                key={benefit}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.06 }}
                className="flex items-center gap-3 p-4 rounded-xl border border-border bg-card"
              >
                <div className="h-2 w-2 rounded-full bg-white flex-shrink-0" />
                <span className="text-sm text-foreground/80">{benefit}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Open Positions */}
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
              Open <span className=" italic font-normal text-gold">Positions</span>
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              We&apos;re hiring exceptional people who want to build world-class technology from Africa.
            </p>
          </motion.div>

          <div className="max-w-4xl mx-auto space-y-4">
            {openings.map((job, index) => (
              <motion.div
                key={job.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
              >
                <div className="group p-6 rounded-2xl border border-border bg-card hover:bg-card hover:border-border/20 transition-all duration-300">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-heading text-lg font-semibold text-foreground group-hover:text-foreground transition-colors">
                        {job.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1 mb-3">{job.description}</p>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Briefcase className="h-3.5 w-3.5" />
                          {job.department}
                        </span>
                        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <MapPin className="h-3.5 w-3.5" />
                          {job.location}
                        </span>
                        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" />
                          {job.type}
                        </span>
                      </div>
                    </div>
                    <Link
                      href={`/careers/${job.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                      className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-foreground border border-border/20 rounded-lg hover:bg-secondary transition-all"
                    >
                      Apply
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* General Application CTA */}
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
              Don&apos;t See Your Role?
            </h2>
            <p className="text-lg text-muted-foreground mb-10">
              We&apos;re always looking for exceptional talent. Send us your profile and 
              tell us how you want to contribute to Africa&apos;s AI infrastructure future.
            </p>
            <Link
              href="/contact"
              className="group inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-primary-foreground bg-primary rounded-full hover:shadow-lg hover:shadow-black/5 transition-all duration-300"
            >
              Send General Application
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>
    </>
  )
}
