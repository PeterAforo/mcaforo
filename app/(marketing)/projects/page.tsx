import { getPortfolio } from '@/lib/cms/data'
import { getSiteContent } from '@/lib/site-content/server'
import { DEFAULT_PROJECTS } from '@/lib/site-content/schema'
import { ProjectsContent, type ProjectItem } from '@/components/marketing/projects-content'
import { guessService } from '@/lib/portfolio/services'

export const revalidate = 300

const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.trim() !== '') : []

export default async function ProjectsPage() {
  const [portfolio, content] = await Promise.all([getPortfolio(), getSiteContent()])

  // Tags, icon and results for each project live in Portfolio.results.
  const projects: ProjectItem[] =
    portfolio.length > 0
      ? portfolio.map((p) => {
          const extra = (p.results ?? {}) as Record<string, unknown>
          const tags = strings(extra.tags)
          return {
            slug: p.slug,
            client: p.client,
            title: p.title,
            description: p.description,
            image: p.heroImage,
            icon: typeof extra.icon === 'string' ? extra.icon : 'Globe',
            tags,
            results: strings(extra.highlights),
            service:
              typeof extra.service === 'string' && extra.service.trim()
                ? extra.service.trim()
                : guessService({ title: p.title, tags }),
            url: typeof extra.url === 'string' && /^https?:\/\//.test(extra.url) ? extra.url : null,
          }
        })
      : DEFAULT_PROJECTS.map((p) => ({
          slug: p.slug,
          client: p.client,
          title: p.title,
          description: p.description,
          image: p.heroImage,
          icon: p.icon,
          tags: p.tags,
          results: p.highlights,
          service: guessService({ title: p.title, tags: p.tags }),
          url: null,
        }))

  return <ProjectsContent projects={projects} content={content.projects} />
}
