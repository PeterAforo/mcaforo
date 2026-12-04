import { HeroSlider } from '@/components/home/hero-slider'
import {
  AudienceStrip,
  OfferingsSection,
  WhyUsSection,
  ProcessSection,
  BlogPreview,
  ClosingCTA,
} from '@/components/home/premium-home'
import { getBlogPosts } from '@/lib/mdx'
import { getProcessSteps } from '@/lib/cms/data'
import { DEFAULT_PROCESS_STEPS } from '@/lib/site-content/schema'

export const revalidate = 300

export default async function HomePage() {
  const cmsSteps = await getProcessSteps()
  const steps = (cmsSteps.length > 0 ? cmsSteps : DEFAULT_PROCESS_STEPS).map((s) => ({
    title: s.title,
    text: s.description,
  }))

  const posts = getBlogPosts().slice(0, 3).map((p) => ({
    slug: p.slug,
    title: p.title,
    description: p.description,
    date: p.date,
    category: p.category,
  }))

  return (
    <>
      <HeroSlider />
      <AudienceStrip />
      <OfferingsSection />
      <WhyUsSection />
      <ProcessSection steps={steps} />
      <BlogPreview posts={posts} />
      <ClosingCTA />
    </>
  )
}
