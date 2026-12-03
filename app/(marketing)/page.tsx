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

export const revalidate = 300

export default function HomePage() {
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
      <ProcessSection />
      <BlogPreview posts={posts} />
      <ClosingCTA />
    </>
  )
}
