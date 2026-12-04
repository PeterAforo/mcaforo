import { NextResponse } from 'next/server'

import { prisma } from '@/lib/db'
import { requirePermission } from '@/lib/admin-auth'

export async function GET() {
  try {
    const auth = await requirePermission('users:read')
    if (!auth.ok) return auth.response

    const roles = await prisma.role.findMany({
      orderBy: { name: 'asc' },
    })

    return NextResponse.json({ roles })
  } catch (error) {
    console.error('Get roles error:', error)
    return NextResponse.json(
      { error: 'Failed to get roles' },
      { status: 500 }
    )
  }
}
