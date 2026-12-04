import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

import { requireCan } from '@/lib/admin-auth'

export async function GET() {
  try {
    const auth = await requireCan('careers.manage', 'JobListing')
    if (!auth.ok) return auth.response

    const jobs = await (prisma as any).jobListing.findMany({
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { applications: true } } },
    })

    return NextResponse.json({ jobs })
  } catch (error) {
    console.error('Failed to fetch jobs:', error)
    return NextResponse.json({ jobs: [] })
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireCan('careers.manage', 'JobListing')
    if (!auth.ok) return auth.response

    const body = await request.json()
    const { title, department, location, type, description, requirements, benefits, salaryMin, salaryMax, currency, status, isFeatured, closesAt } = body

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')

    const job = await (prisma as any).jobListing.create({
      data: {
        slug,
        title,
        department,
        location,
        type: type || 'FULL_TIME',
        description,
        requirements: requirements || [],
        benefits: benefits || [],
        salaryMin: salaryMin || null,
        salaryMax: salaryMax || null,
        currency: currency || 'GHS',
        status: status || 'DRAFT',
        isFeatured: isFeatured || false,
        publishedAt: status === 'OPEN' ? new Date() : null,
        closesAt: closesAt ? new Date(closesAt) : null,
      },
    })

    return NextResponse.json({ job }, { status: 201 })
  } catch (error) {
    console.error('Failed to create job:', error)
    return NextResponse.json({ error: 'Failed to create job listing' }, { status: 500 })
  }
}
