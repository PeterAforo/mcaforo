import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const department = searchParams.get('department')
    const type = searchParams.get('type')

    const where: Record<string, unknown> = { status: 'OPEN' }
    if (department) where.department = department
    if (type) where.type = type

    const jobs = await (prisma as any).jobListing.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        slug: true,
        title: true,
        department: true,
        location: true,
        type: true,
        isFeatured: true,
        publishedAt: true,
        closesAt: true,
        _count: { select: { applications: true } },
      },
    })

    return NextResponse.json({ jobs })
  } catch (error) {
    console.error('Failed to fetch jobs:', error)
    return NextResponse.json({ jobs: [] })
  }
}
