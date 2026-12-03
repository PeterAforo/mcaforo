import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params

    const job = await (prisma as any).jobListing.findUnique({
      where: { slug },
      include: { _count: { select: { applications: true } } },
    })

    if (!job || job.status !== 'OPEN') {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 })
    }

    return NextResponse.json({ job })
  } catch (error) {
    console.error('Failed to fetch job:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
