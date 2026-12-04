import 'server-only'
import { prisma } from '@/lib/db'
import { cache } from 'react'

// ─── Menus ──────────────────────────────────────────────
export interface CmsMenuItem {
  id: string
  label: string
  url: string
  target: string
  order: number
  parentId: string | null
  children?: CmsMenuItem[]
}

export const getMenuByLocation = cache(async (location: string): Promise<CmsMenuItem[]> => {
  try {
    const menu = await prisma.menu.findUnique({
      where: { location },
      include: {
        items: {
          where: { isActive: true },
          orderBy: { order: 'asc' },
        },
      },
    })
    if (!menu) return []
    // Build tree
    const flat = menu.items
    const map = new Map<string, CmsMenuItem>()
    const roots: CmsMenuItem[] = []
    for (const item of flat) {
      map.set(item.id, { ...item, children: [] })
    }
    for (const item of flat) {
      const node = map.get(item.id)!
      if (item.parentId && map.has(item.parentId)) {
        map.get(item.parentId)!.children!.push(node)
      } else {
        roots.push(node)
      }
    }
    return roots
  } catch {
    return []
  }
})

// ─── Marketing Services ─────────────────────────────────
export const getMarketingServices = cache(async () => {
  try {
    return await prisma.marketingService.findMany({
      where: { status: 'PUBLISHED', isActive: true },
      orderBy: { order: 'asc' },
    })
  } catch {
    return []
  }
})

// ─── Marketing Products ─────────────────────────────────
export const getMarketingProducts = cache(async () => {
  try {
    return await prisma.marketingProduct.findMany({
      where: { status: 'PUBLISHED', isActive: true },
      orderBy: { order: 'asc' },
    })
  } catch {
    return []
  }
})

// ─── Stats ──────────────────────────────────────────────
export const getStats = cache(async () => {
  try {
    return await prisma.stat.findMany({ where: { isActive: true }, orderBy: { order: 'asc' } })
  } catch {
    return []
  }
})

// ─── Values ─────────────────────────────────────────────
export const getValues = cache(async () => {
  try {
    return await prisma.value.findMany({ where: { isActive: true }, orderBy: { order: 'asc' } })
  } catch {
    return []
  }
})

// ─── Team ───────────────────────────────────────────────
export const getTeamMembers = cache(async () => {
  try {
    return await prisma.teamMember.findMany({ orderBy: { order: 'asc' } })
  } catch {
    return []
  }
})

// ─── Process Steps ──────────────────────────────────────
export const getProcessSteps = cache(async () => {
  try {
    return await prisma.processStep.findMany({
      where: { isActive: true },
      orderBy: [{ step: 'asc' }, { order: 'asc' }],
    })
  } catch {
    return []
  }
})

// ─── Portfolio (Projects page) ──────────────────────────
export const getPortfolio = cache(async () => {
  try {
    return await prisma.portfolio.findMany({
      where: { status: 'PUBLISHED', isActive: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    })
  } catch {
    return []
  }
})

// ─── Testimonials ───────────────────────────────────────
export const getTestimonials = cache(async (featured = false) => {
  try {
    return await prisma.testimonial.findMany({
      where: featured ? { isFeatured: true } : {},
      orderBy: { order: 'asc' },
    })
  } catch {
    return []
  }
})

// ─── FAQs ───────────────────────────────────────────────
export const getFaqs = cache(async () => {
  try {
    return await prisma.fAQ.findMany({ orderBy: { order: 'asc' } })
  } catch {
    return []
  }
})

// ─── Site Settings ──────────────────────────────────────
export const getSiteSettings = cache(async () => {
  try {
    return await prisma.siteSettings.findUnique({ where: { id: 'singleton' } })
  } catch {
    return null
  }
})
