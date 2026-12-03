'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Globe, Smartphone, Code2, Database, ArrowRight, TrendingUp } from 'lucide-react'

// The projects below are placeholder samples (client names and figures are dummy data).
// Client names and results stay hidden until real case studies replace them;
// set this to true once the data is real.
const SHOW_CLIENT_DETAILS = false

const gradients = [
  'from-[#0066FF] to-[#00D4FF]',
  'from-[#8B5CF6] to-[#EC4899]',
  'from-[#10B981] to-[#00D4FF]',
  'from-[#F59E0B] to-[#EC4899]',
  'from-[#EC4899] to-[#8B5CF6]',
  'from-[#00D4FF] to-[#0066FF]',
]

const glowColors = ['#0066FF', '#8B5CF6', '#10B981', '#F59E0B', '#EC4899', '#00D4FF']

const projects = [
  {
    client: 'GhanaTech Solutions',
    title: 'E-Commerce Platform',
    description: 'Full-stack e-commerce solution with payment integration, inventory management, and real-time order tracking.',
    image: 'https://images.unsplash.com/photo-1620831468075-db24ca183258?w=900&q=80&auto=format&fit=crop',
    services: ['Web Development', 'Payment Integration', 'Cloud Hosting'],
    icon: Globe,
    results: ['200% increase in online sales', '50% reduction in order processing time'],
  },
  {
    client: 'Accra Medical Center',
    title: 'Hospital Management System',
    description: 'Comprehensive patient management and appointment scheduling system with electronic health records and billing.',
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800',
    services: ['Software Development', 'Database Design', 'Training'],
    icon: Database,
    results: ['40% faster patient check-in', '99.9% uptime achieved'],
  },
  {
    client: 'FarmConnect Ghana',
    title: 'Mobile Farming App',
    description: 'Mobile application connecting farmers with buyers and providing market insights, weather data, and best practices.',
    image: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800',
    services: ['Mobile App', 'API Development', 'UI/UX Design'],
    icon: Smartphone,
    results: ['5,000+ active farmers', '30% better market prices'],
  },
  {
    client: 'EduFirst Academy',
    title: 'Learning Management System',
    description: 'Online learning platform with video courses, assessments, certifications, and student progress tracking.',
    image: 'https://images.unsplash.com/photo-1744809482817-9a9d4fc280af?w=900&q=80&auto=format&fit=crop',
    services: ['Web Development', 'Cloud Hosting', 'Content Management'],
    icon: Code2,
    results: ['10,000+ students enrolled', '95% course completion rate'],
  },
  {
    client: 'Tema Port Authority',
    title: 'Logistics Tracking System',
    description: 'Real-time cargo tracking and logistics management with automated notifications and reporting dashboards.',
    image: 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?w=800',
    services: ['Software Development', 'API Integration', 'Data Analytics'],
    icon: Globe,
    results: ['60% faster cargo processing', 'Real-time visibility for 100+ clients'],
  },
  {
    client: 'Grace Community Church',
    title: 'Church Management Platform',
    description: 'Complete church management solution with member database, donation tracking, and communication tools.',
    image: 'https://images.unsplash.com/photo-1438232992991-995b7058bbb3?w=800',
    services: ['Web Development', 'Mobile App', 'Payment Integration'],
    icon: Database,
    results: ['3,000+ members managed', '50% increase in online donations'],
  },
]

export default function ProjectsPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden bg-background">
        <div className="hidden" />
        <div className="hidden" />
        <div className="container relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-3 mb-6 before:block before:h-px before:w-8 before:bg-gold/60">
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-gold">Our work</span>
            </div>
            <h1 className="font-display text-[2.6rem] leading-[1.05] tracking-[-0.02em] sm:text-6xl text-foreground mb-6">
              Work we&apos;re{' '}
              <span className="italic font-normal text-gold">
                proud of.
              </span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              The kinds of websites and systems we build for businesses, schools, churches and hospitals.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Projects Grid */}
      <section className="relative py-24 bg-background">
        <div className="hidden" />
        <div className="hidden" />

        <div className="container relative z-10">
          {!SHOW_CLIENT_DETAILS && (
            <p className="mb-8 rounded-2xl border border-dashed border-border bg-card px-5 py-4 text-sm text-muted-foreground">
              These are sample projects showing the kind of work we do. Full client case studies are coming soon.
            </p>
          )}
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => {
              const gradient = gradients[index % gradients.length]
              const glow = glowColors[index % glowColors.length]
              return (
                <motion.div
                  key={project.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  className="group relative rounded-3xl border border-border bg-card overflow-hidden flex flex-col hover:border-foreground/20 transition-all duration-500 hover:-translate-y-0.5"
                >
                  {/* Image */}
                  <div className="relative h-52 overflow-hidden">
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                    <div className="absolute top-4 left-4">
                      <div className="h-10 w-10 rounded-full bg-background/95 flex items-center justify-center shadow-sm">
                        <project.icon className="h-5 w-5 text-foreground" />
                      </div>
                    </div>
                    <div className="absolute bottom-4 left-4 right-4">
                      <span className="text-white/80 text-xs font-medium uppercase tracking-wider">{SHOW_CLIENT_DETAILS ? project.client : 'Sample project'}</span>
                      <h3 className="font-display text-xl text-white mt-1">{project.title}</h3>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6 flex-1 flex flex-col">
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed flex-1">
                      {project.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {project.services.map((service) => (
                        <span key={service} className="px-2.5 py-1 bg-card text-muted-foreground border border-border rounded-md text-[11px] font-medium">
                          {service}
                        </span>
                      ))}
                    </div>

                    {SHOW_CLIENT_DETAILS && (
                    <div className="border-t border-border pt-4">
                      <div className="flex items-center gap-1.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                        <TrendingUp className="h-3 w-3" /> Key Results
                      </div>
                      <ul className="space-y-1.5">
                        {project.results.map((result) => (
                          <li key={result} className="text-xs text-muted-foreground flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                            {result}
                          </li>
                        ))}
                      </ul>
                    </div>
                    )}
                  </div>

                  {/* Top accent line */}
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gold opacity-0 group-hover:opacity-60 transition-opacity duration-500" />
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 overflow-hidden bg-background">
        <div className="hidden" />
        <div className="hidden" />
        <div className="container relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl mx-auto text-center"
          >
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-medium text-foreground mb-6">
              Ready to start your project?
            </h2>
            <p className="text-lg text-muted-foreground mb-10">
              Tell us what you need and we&apos;ll send a clear plan and quote in cedis.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/contact"
                className="group relative inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-primary-foreground rounded-full overflow-hidden transition-all hover:shadow-lg hover:shadow-black/5"
              >
                <div className="absolute inset-0 bg-primary" />
                <span className="relative z-10">Get a quote</span>
                <ArrowRight className="relative z-10 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-foreground border border-foreground/15 bg-background rounded-full hover:border-foreground/40 transition-all"
              >
                Explore Services
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  )
}
