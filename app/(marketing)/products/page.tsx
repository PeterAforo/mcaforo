import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getMarketingProducts } from '@/lib/cms/data'
import { ProductsList } from '@/components/marketing/products-list'
import { siteConfig } from '@/lib/config/site'

export const revalidate = 300

export default async function ProductsPage() {
  const products = await getMarketingProducts()

  return (
    <>
      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden bg-background">
        <div className="hidden" />
        <div className="hidden" />
        <div className="container relative z-10 text-center">
          <div className="inline-flex items-center gap-3 mb-6 before:block before:h-px before:w-8 before:bg-gold/60">
            <span className="text-xs font-medium uppercase tracking-[0.18em] text-gold">Ready-made systems</span>
          </div>
          <h1 className="font-display text-[2.6rem] leading-[1.05] tracking-[-0.02em] sm:text-6xl text-foreground mb-6">
            Systems that run your{' '}
            <span className="italic font-normal text-gold">
              school, church or hospital.
            </span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Proven management systems we set up for you, adapt to how you work, and support after launch. Hosted online, so you can use them from any phone or laptop.
          </p>
        </div>
      </section>

      {/* Products — CMS-driven */}
      <ProductsList products={products} />

      {/* CTA */}
      <section className="relative py-24 overflow-hidden bg-background">
        <div className="hidden" />
        <div className="hidden" />
        <div className="container relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-heading text-3xl sm:text-4xl font-medium text-foreground mb-6">
              Want to see it working?
            </h2>
            <p className="text-lg text-muted-foreground mb-10">
              We&apos;ll walk you through a live demo and give you a clear price in cedis.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/contact"
                className="group relative inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-primary-foreground rounded-full overflow-hidden transition-all hover:shadow-lg hover:shadow-black/5"
              >
                <div className="absolute inset-0 bg-primary" />
                <span className="relative z-10">Request a Demo</span>
                <ArrowRight className="relative z-10 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a
                href={siteConfig.contact.whatsapp}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-foreground border border-foreground/15 bg-background rounded-full hover:border-foreground/40 transition-all"
              >
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
