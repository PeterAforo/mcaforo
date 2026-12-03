import { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { getCaseStudies } from '@/lib/mdx'
import { generateSEO } from '@/lib/seo'

export const metadata: Metadata = generateSEO({
  title: 'Case Studies — Proven Results, Measurable Impact',
  description:
    'Real transformation stories from industries we\'ve served — with measurable outcomes and documented operational improvements.',
  pathname: '/case-studies',
})

export default function CaseStudiesPage() {
  const caseStudies = getCaseStudies()

  return (
    <>
      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden bg-background">
        <div className="hidden" />
        <div className="absolute top-1/2 right-0 w-[400px] h-[400px] opacity-20" />
        <div className="container relative z-10">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border/20 bg-secondary mb-6">
              <span className="text-sm font-medium text-foreground">Case Studies</span>
            </div>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-medium text-foreground mb-6">
              Proven Results,{' '}
              <span className=" italic font-normal text-gold">
                Measurable Impact
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl leading-relaxed">
              Real transformation stories from industries we&apos;ve served — with measurable outcomes 
              and documented operational improvements.
            </p>
          </div>
        </div>
      </section>

      {/* Case Studies Grid */}
      <section className="relative py-24 overflow-hidden bg-sand/50">
        <div className="hidden" />
        <div className="container relative z-10">
          {caseStudies.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {caseStudies.map((study) => (
                <Link
                  key={study.slug}
                  href={`/case-studies/${study.slug}`}
                  className="group flex flex-col h-full p-6 rounded-2xl border border-border bg-card hover:bg-card hover:border-border/20 transition-all duration-300"
                >
                  <div className="mb-3">
                    <span className="px-3 py-1 rounded-md text-xs font-medium bg-secondary text-foreground border border-border/20">
                      {study.industry}
                    </span>
                  </div>
                  <h3 className="font-heading text-lg font-semibold text-foreground mb-2 group-hover:text-foreground transition-colors">
                    {study.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-1 font-medium">{study.client}</p>
                  <p className="text-sm text-muted-foreground mb-4 flex-1">{study.description}</p>
                  {study.services && (
                    <div className="flex flex-wrap gap-1 mb-4">
                      {study.services.map((service) => (
                        <span key={service} className="px-2 py-0.5 text-xs rounded border border-border text-muted-foreground">
                          {service}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                    Read Case Study
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-md text-center py-16">
              <p className="text-muted-foreground">
                Case studies coming soon. Check back to see our transformation stories.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 overflow-hidden bg-background">
        <div className="hidden" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] opacity-15" />
        <div className="container relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-heading text-3xl sm:text-4xl font-medium text-foreground mb-6">
              Ready for Similar Results?
            </h2>
            <p className="text-lg text-muted-foreground mb-10">
              Let&apos;s discuss how McAforo can transform your operations with intelligent systems.
            </p>
            <Link
              href="/contact"
              className="group inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-primary-foreground bg-primary rounded-full hover:shadow-lg hover:shadow-black/5 transition-all duration-300"
            >
              Start Your Project
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
