/**
 * Role-Based Access Control (RBAC).
 *
 * Permissions are coarse-grained capabilities. Roles map to permission sets;
 * API routes declare the permission they require via `requirePermission()`.
 * To add a role or permission, extend ROLE_PERMISSIONS / PERMISSIONS below —
 * no route changes needed unless a new capability is introduced.
 */

export const PERMISSIONS = [
  'users:read',
  'users:write',
  'users:delete',
  'users:reset-password',
  'roles:manage',
  'content:manage',
  'media:manage',
  'cms:manage',
  'blog:manage',
  'tickets:manage',
  'projects:manage',
  'invoices:manage',
  'payments:manage',
  'leads:manage',
  'careers:manage',
  'settings:manage',
  'reports:read',
] as const

export type Permission = (typeof PERMISSIONS)[number]

const ALL: Permission[] = [...PERMISSIONS]

/**
 * Role → permission matrix.
 * CLIENT_USER / CLIENT_ADMIN are portal roles with no admin permissions.
 */
export const ROLE_PERMISSIONS: Record<string, readonly Permission[]> = {
  ADMIN: ALL,
  PM: [
    'users:read',
    'content:manage',
    'media:manage',
    'cms:manage',
    'blog:manage',
    'tickets:manage',
    'projects:manage',
    'invoices:manage',
    'leads:manage',
    'careers:manage',
    'reports:read',
  ],
  SUPPORT: ['users:read', 'tickets:manage', 'leads:manage'],
  FINANCE: [
    'users:read',
    'invoices:manage',
    'payments:manage',
    'reports:read',
  ],
  CONTENT_EDITOR: ['content:manage', 'media:manage', 'cms:manage', 'blog:manage'],
}

export function hasPermission(
  roles: string[] | undefined | null,
  permission: Permission
): boolean {
  if (!roles) return false
  return roles.some((role) => ROLE_PERMISSIONS[role]?.includes(permission))
}

/** All permissions granted by a set of roles (useful for UI hints). */
export function permissionsFor(roles: string[]): Set<Permission> {
  const set = new Set<Permission>()
  for (const role of roles) {
    for (const perm of ROLE_PERMISSIONS[role] ?? []) set.add(perm)
  }
  return set
}
