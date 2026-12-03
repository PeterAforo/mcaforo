import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const applicationSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  resumeUrl: z.string().url().optional(),
  coverLetter: z.string().optional(),
  linkedinUrl: z.string().url().optional(),
  portfolioUrl: z.string().url().optional(),
  experience: z.number().int().min(0).optional(),
})

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    const body = await request.json()
    const data = applicationSchema.parse(body)

    const job = await (prisma as any).jobListing.findUnique({
      where: { slug },
      select: { id: true, status: true },
    })

    if (!job || job.status !== 'OPEN') {
      return NextResponse.json({ error: 'Position is no longer available' }, { status: 400 })
    }

    // Check for duplicate application
    const existing = await (prisma as any).jobApplication.findFirst({
      where: { jobId: job.id, email: data.email },
    })

    if (existing) {
      return NextResponse.json({ error: 'You have already applied for this position' }, { status: 400 })
    }

    const application = await (prisma as any).jobApplication.create({
      data: {
        ...data,
        jobId: job.id,
      },
    })

    return NextResponse.json({ application: { id: application.id } }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    console.error('Failed to submit application:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
