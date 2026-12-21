'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, TrendingUp } from 'lucide-react'
import { getLucideIcon } from '@/components/providers/site-content-provider'
import type { PageContent } from '@/lib/site-content/schema'

export interface ProjectItem {
  slug: string
  client: string
  title: string
  description: string
  image: string | null
  icon: string
  tags: string[]
  results: string[]
  /** Type of work, e.g. "Website development". Shown above the client name. */
  service: string
  /** Live site, linked from the card when client details are shown. */
  url?: string | null
}

export function ProjectsContent({ projects, content: c }: { projects: ProjectItem[]; content: PageContent<'projects'> }) {
  const show = c.list.showClientDetails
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
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-gold">{c.hero.eyebrow}</span>
            </div>
            <h1 className="font-display text-[2.6rem] leading-[1.05] tracking-[-0.02em] sm:text-6xl text-foreground mb-6">
              {c.hero.headline}{c.hero.headlineAccent ? ' ' : ''}
              {c.hero.headlineAccent && (
                <span className="italic font-normal text-gold">
                  {c.hero.headlineAccent}
                </span>
              )}
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {c.hero.intro}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Projects Grid */}
      <section className="relative py-24 bg-background">
        <div className="hidden" />
        <div className="hidden" />

        <div className="container relative z-10">
          {!show && c.list.notice && (
            <p className="mb-8 rounded-2xl border border-dashed border-border bg-card px-5 py-4 text-sm text-muted-foreground">
              {c.list.notice}
            </p>
          )}
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => {
              const Icon = getLucideIcon(project.icon, 'Globe')
              return (
                <motion.div
                  key={project.slug}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  className="group relative rounded-3xl border border-border bg-card overflow-hidden flex flex-col hover:border-foreground/20 transition-all duration-500 hover:-translate-y-0.5"
                >
                  {/* Image */}
                  <div className="relative h-52 overflow-hidden bg-sand">
                    {project.image && (
                      <Image
                        src={project.image}
                        alt={`${project.client}: ${project.title}`}
                        fill
                        sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw"
                        className="object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                    <div className="absolute top-4 left-4">
                      <div className="h-10 w-10 rounded-full bg-background/95 flex items-center justify-center shadow-sm">
                        <Icon className="h-5 w-5 text-foreground" />
                      </div>
                    </div>
                    <div className="absolute bottom-4 left-4 right-4">
                      <span className="text-white/80 text-xs font-medium uppercase tracking-wider">{project.service}</span>
                      <h3 className="font-display text-xl text-white mt-1">{project.client}</h3>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6 flex-1 flex flex-col">
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed flex-1">
                      {project.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {project.tags.map((service) => (
                        <span key={service} className="px-2.5 py-1 bg-card text-muted-foreground border border-border rounded-md text-[11px] font-medium">
                          {service}
                        </span>
                      ))}
                    </div>

                    {show && project.results.length > 0 && (
                    <div className="border-t border-border pt-4">
                      <div className="flex items-center gap-1.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                        <TrendingUp className="h-3 w-3" /> {c.list.resultsLabel}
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

                    {project.url && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex items-center gap-1 self-start text-xs font-semibold text-foreground underline-offset-4 hover:underline"
                      >
                        Visit {project.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                        <ArrowUpRight className="h-3.5 w-3.5 text-gold" />
                      </a>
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
              {c.cta.heading}
            </h2>
            <p className="text-lg text-muted-foreground mb-10">
              {c.cta.text}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href={c.cta.primaryHref || '/contact'}
                className="group relative inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-primary-foreground rounded-full overflow-hidden transition-all hover:shadow-lg hover:shadow-black/5"
              >
                <div className="absolute inset-0 bg-primary" />
                <span className="relative z-10">{c.cta.primaryLabel}</span>
                <ArrowRight className="relative z-10 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href={c.cta.secondaryHref || '/services'}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-foreground border border-foreground/15 bg-background rounded-full hover:border-foreground/40 transition-all"
              >
                {c.cta.secondaryLabel}
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  )
}
