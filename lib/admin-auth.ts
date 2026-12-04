import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { hasPermission, type Permission } from '@/lib/rbac'

export const ADMIN_ROLES = ['ADMIN', 'PM', 'SUPPORT', 'FINANCE', 'CONTENT_EDITOR'] as const

type AdminCheckResult =
  | { ok: true; session: NonNullable<Awaited<ReturnType<typeof getSession>>> }
  | { ok: false; response: NextResponse }

export async function requireAdmin(
  allowedRoles: readonly string[] = ADMIN_ROLES
): Promise<AdminCheckResult> {
  const session = await getSession()
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    }
  }
  const hasRole = session.roles?.some((r: string) => allowedRoles.includes(r))
  if (!hasRole) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }),
    }
  }
  return { ok: true, session }
}

/**
 * RBAC guard: requires an authenticated session whose roles grant `permission`.
 * Usage: `const auth = await requirePermission('users:write'); if (!auth.ok) return auth.response`
 */
export async function requirePermission(
  permission: Permission
): Promise<AdminCheckResult> {
  const result = await requireAdmin()
  if (!result.ok) return result
  if (!hasPermission(result.session.roles, permission)) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }),
    }
  }
  return result
}
