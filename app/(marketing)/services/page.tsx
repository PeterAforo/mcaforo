import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { getMarketingServices } from '@/lib/cms/data'
import { ServicesGrid } from '@/components/marketing/services-grid'

export const revalidate = 300

export default async function ServicesPage() {
  const services = await getMarketingServices()

  return (
    <>
      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden bg-background">
        <div className="hidden" />
        <div className="hidden" />
        <div className="container relative z-10 text-center">
          <div className="inline-flex items-center gap-3 mb-6 before:block before:h-px before:w-8 before:bg-gold/60">
            <span className="text-xs font-medium uppercase tracking-[0.18em] text-gold">Services</span>
          </div>
          <h1 className="font-display text-[2.6rem] leading-[1.05] tracking-[-0.02em] sm:text-6xl text-foreground mb-6">
            Everything you need to{' '}
            <span className="italic font-normal text-gold">
              go digital.
            </span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Websites, management systems and custom software, plus the hosting, training and support that keep them working.
          </p>
        </div>
      </section>

      {/* Services Grid — CMS-driven */}
      <ServicesGrid services={services} />

      {/* CTA */}
      <section className="relative py-24 overflow-hidden bg-background">
        <div className="hidden" />
        <div className="hidden" />
        <div className="container relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-medium text-foreground mb-6">
              Not sure what you need?
            </h2>
            <p className="text-lg text-muted-foreground mb-10">
              Tell us about your organisation and we&apos;ll recommend the simplest
              solution that works, with a clear quote in cedis.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/contact"
                className="group relative inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-primary-foreground rounded-full overflow-hidden transition-all hover:shadow-lg hover:shadow-black/5"
              >
                <div className="absolute inset-0 bg-primary" />
                <span className="relative z-10">Talk to us</span>
                <ArrowRight className="relative z-10 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/projects"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-foreground border border-foreground/15 bg-background rounded-full hover:border-foreground/40 transition-all"
              >
                See our work
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
