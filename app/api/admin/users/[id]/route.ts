import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { prisma } from '@/lib/db'
import { requirePermission } from '@/lib/admin-auth'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requirePermission('users:read')
    if (!auth.ok) return auth.response
    const { id } = await params

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
        companyUsers: {
          include: {
            company: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json({ user })
  } catch (error) {
    console.error('Get user error:', error)
    return NextResponse.json(
      { error: 'Failed to get user' },
      { status: 500 }
    )
  }
}

const updateUserSchema = z.object({
  status: z.enum(['ACTIVE', 'PENDING', 'SUSPENDED']).optional(),
  firstName: z.string().min(2).optional(),
  lastName: z.string().min(2).optional(),
  phone: z.string().nullable().optional(),
  email: z.string().email().optional(),
  emailVerified: z.boolean().optional(),
})

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requirePermission('users:write')
    if (!auth.ok) return auth.response
    const { id } = await params

    const body = await request.json()
    const data = updateUserSchema.parse(body)

    if (data.email) {
      const existing = await prisma.user.findUnique({ where: { email: data.email } })
      if (existing && existing.id !== id) {
        return NextResponse.json({ error: 'Email already in use' }, { status: 400 })
      }
    }

    const user = await prisma.user.update({
      where: { id },
      data,
      include: {
        userRoles: { include: { role: true } },
        companyUsers: { include: { company: { select: { id: true, name: true } } } },
      },
    })

    // Suspending or un-verifying kills active sessions
    if (data.status === 'SUSPENDED' || data.status === 'PENDING') {
      await prisma.refreshToken.deleteMany({ where: { userId: id } })
    }

    return NextResponse.json({ user })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('Update user error:', error)
    return NextResponse.json(
      { error: 'Failed to update user' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requirePermission('users:delete')
    if (!auth.ok) return auth.response
    const { id } = await params

    // Never allow deleting your own account
    if (auth.session.id === id) {
      return NextResponse.json(
        { error: 'You cannot delete your own account' },
        { status: 400 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { id },
      include: { userRoles: { include: { role: true } } },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Never allow deleting the last remaining ADMIN
    const isAdmin = user.userRoles.some((ur) => ur.role.name === 'ADMIN')
    if (isAdmin) {
      const adminCount = await prisma.userRole.count({
        where: { role: { name: 'ADMIN' } },
      })
      if (adminCount <= 1) {
        return NextResponse.json(
          { error: 'Cannot delete the last admin user' },
          { status: 400 }
        )
      }
    }

    await prisma.$transaction(async (tx) => {
      await tx.refreshToken.deleteMany({ where: { userId: id } })
      await tx.device.deleteMany({ where: { userId: id } })
      await tx.notificationPreference.deleteMany({ where: { userId: id } })
      await tx.userRole.deleteMany({ where: { userId: id } })
      await tx.companyUser.deleteMany({ where: { userId: id } })
      await tx.user.delete({ where: { id } })
    })

    return NextResponse.json({ message: 'User deleted' })
  } catch (error) {
    console.error('Delete user error:', error)
    return NextResponse.json(
      { error: 'Failed to delete user' },
      { status: 500 }
    )
  }
}
