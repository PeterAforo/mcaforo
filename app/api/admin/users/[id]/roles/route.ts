import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { prisma } from '@/lib/db'
import { requirePermission } from '@/lib/admin-auth'

const updateRolesSchema = z.object({
  roleIds: z.array(z.string()),
})

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requirePermission('roles:manage')
    if (!auth.ok) return auth.response
    const { id } = await params

    const body = await request.json()
    const { roleIds } = updateRolesSchema.parse(body)

    // Prevent removing your own ADMIN role (lockout protection)
    if (auth.session.id === id) {
      const target = await prisma.user.findUnique({
        where: { id },
        include: { userRoles: { include: { role: true } } },
      })
      const wasAdmin = target?.userRoles.some((ur) => ur.role.name === 'ADMIN')
      const roleNames = await prisma.role.findMany({
        where: { id: { in: roleIds } },
        select: { name: true },
      })
      const stillAdmin = roleNames.some((r) => r.name === 'ADMIN')
      if (wasAdmin && !stillAdmin) {
        return NextResponse.json(
          { error: 'You cannot remove your own ADMIN role' },
          { status: 400 }
        )
      }
    }

    // Validate role IDs exist
    if (roleIds.length > 0) {
      const valid = await prisma.role.count({ where: { id: { in: roleIds } } })
      if (valid !== roleIds.length) {
        return NextResponse.json({ error: 'Invalid role ID' }, { status: 400 })
      }
    }

    // Replace roles atomically
    await prisma.$transaction([
      prisma.userRole.deleteMany({ where: { userId: id } }),
      ...(roleIds.length > 0
        ? [
            prisma.userRole.createMany({
              data: roleIds.map((roleId) => ({ userId: id, roleId })),
            }),
          ]
        : []),
    ])

    const userRoles = await prisma.userRole.findMany({
      where: { userId: id },
      include: { role: true },
    })

    return NextResponse.json({ userRoles })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('Update user roles error:', error)
    return NextResponse.json(
      { error: 'Failed to update user roles' },
      { status: 500 }
    )
  }
}
