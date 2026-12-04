import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { can, type Action, type Resource } from '@/lib/auth/permissions'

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
 * RBAC guard: authenticated staff session that also holds `action` on
 * `resource` per the matrix in lib/auth/permissions.ts.
 *
 * Usage:
 *   const auth = await requireCan('content.update', 'Page')
 *   if (!auth.ok) return auth.response
 */
export async function requireCan(
  action: Action,
  resource: Resource
): Promise<AdminCheckResult> {
  const result = await requireAdmin()
  if (!result.ok) return result
  if (!can(result.session, action, resource)) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }),
    }
  }
  return result
}
