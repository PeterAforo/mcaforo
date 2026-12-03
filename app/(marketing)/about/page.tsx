import { getStats, getValues } from '@/lib/cms/data'
import { AboutContent } from '@/components/marketing/about-content'

export const revalidate = 300

const fallbackStats = [
  { value: '5+', label: 'Years in business' },
  { value: '50+', label: 'Projects delivered' },
  { value: '30+', label: 'Happy clients' },
  { value: '4', label: 'Sectors we serve' },
]

const fallbackValues = [
  { title: 'Client-focused', description: 'We listen first, then build what you actually need.', icon: 'Users' },
  { title: 'Clear pricing', description: 'Quotes in cedis, agreed before we start. No surprises.', icon: 'Receipt' },
  { title: 'Real support', description: 'Reach us on WhatsApp or phone, and we answer.', icon: 'MessageCircle' },
  { title: 'Built to last', description: 'Reliable systems with training, so your team is confident.', icon: 'Shield' },
]

export default async function AboutPage() {
  const [cmsStats, cmsValues] = await Promise.all([getStats(), getValues()])
  const stats = cmsStats.length > 0 ? cmsStats.map(s => ({ value: s.value, label: s.label })) : fallbackStats
  const values = cmsValues.length > 0 ? cmsValues.map(v => ({ title: v.title, description: v.description, icon: v.icon })) : fallbackValues

  return <AboutContent stats={stats} values={values} />
}
