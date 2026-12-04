import type { SessionUser } from '@/lib/auth'

/**
 * CMS permission matrix.
 *
 * Usage:
 *   import { can } from '@/lib/auth/permissions'
 *   if (!can(session, 'content.publish', 'BlogPost')) throw new Error('Forbidden')
 *
 * Roles are stored on the JWT payload (`session.roles: string[]`).
 * A user having the ADMIN role is granted all permissions unconditionally.
 *
 * Resources are string identifiers that map to either a Prisma model name
 * (e.g. "BlogPost", "Page", "Media") or a coarse area ("settings", "users",
 * "integrations", "billing", "portal", "activity").
 */

export type Role =
  | 'ADMIN'
  | 'CONTENT_EDITOR'
  | 'PM'
  | 'SUPPORT'
  | 'FINANCE'
  | 'CLIENT_ADMIN'
  | 'CLIENT_USER'

// Coarse action verbs. Fine-grained checks can be layered on top per caller.
export type Action =
  | 'content.read'
  | 'content.create'
  | 'content.update'
  | 'content.delete'
  | 'content.publish'
  | 'content.schedule'
  | 'content.restore_revision'
  | 'media.read'
  | 'media.upload'
  | 'media.update'
  | 'media.delete'
  | 'menu.read'
  | 'menu.update'
  | 'menu.manage'
  | 'redirect.manage'
  | 'contact.read'
  | 'contact.update'
  | 'webhook.manage'
  | 'settings.read'
  | 'settings.update'
  | 'users.read'
  | 'users.manage'
  | 'users.delete'
  | 'roles.manage'
  | 'integrations.manage'
  | 'activity.read'
  | 'billing.manage'
  | 'portal.manage'
  | 'tickets.manage'
  | 'projects.manage'
  | 'invoices.manage'
  | 'careers.manage'
  | 'services.manage'
  | 'companies.manage'
  | 'companies.read'
  | 'billing.read'
  | 'stats.read'
  | 'leads.read'
  | 'leads.manage'

export type Resource =
  // Content models
  | 'Page'
  | 'BlogPost'
  | 'CaseStudy'
  | 'MarketingService'
  | 'MarketingProduct'
  | 'Portfolio'
  | 'TeamMember'
  | 'Testimonial'
  | 'FAQ'
  | 'Value'
  | 'ProcessStep'
  | 'Stat'
  | 'Partner'
  // CMS areas
  | 'Media'
  | 'Menu'
  | 'Redirect'
  | 'ContactSubmission'
  | 'Webhook'
  | 'SiteSettings'
  | 'ApiKey'
  | 'Revision'
  // Platform areas
  | 'User'
  | 'Role'
  | 'Integration'
  | 'AuditLog'
  | 'Billing'
  | 'Portal'
  | 'Ticket'
  | 'Project'
  | 'Invoice'
  | 'JobListing'
  | 'Service'
  | 'Company'
  | 'Dashboard'
  | 'Lead'

const CONTENT_RESOURCES: ReadonlySet<Resource> = new Set([
  'Page',
  'BlogPost',
  'CaseStudy',
  'MarketingService',
  'MarketingProduct',
  'Portfolio',
  'TeamMember',
  'Testimonial',
  'FAQ',
  'Value',
  'ProcessStep',
  'Stat',
  'Partner',
])

const CONTENT_EDITOR_ALLOWED_ACTIONS: ReadonlySet<Action> = new Set([
  'content.read',
  'content.create',
  'content.update',
  'content.delete',
  'content.publish',
  'content.schedule',
  'content.restore_revision',
  'media.read',
  'media.upload',
  'media.update',
  'media.delete',
  'menu.read',
  'menu.update',
  'menu.manage',
  'redirect.manage',
  'contact.read',
  'contact.update',
  'settings.read',
  'activity.read',
])

/**
 * Check whether the given session has permission to perform `action` on
 * `resource`. Returns false on unauthenticated session or role mismatch.
 */
export function can(
  session: SessionUser | null | undefined,
  action: Action,
  resource: Resource
): boolean {
  if (!session) return false
  const roles = (session.roles ?? []) as Role[]
  if (roles.length === 0) return false

  // Admin bypass — full access.
  if (roles.includes('ADMIN')) return true

  // Content editor: marketing content + media + menus + redirects +
  // contact inbox + activity log. Explicitly NOT: users, roles, integrations,
  // webhooks, billing, portal, site-settings mutation.
  if (roles.includes('CONTENT_EDITOR')) {
    if (!CONTENT_EDITOR_ALLOWED_ACTIONS.has(action)) return false

    if (action.startsWith('content.')) {
      return CONTENT_RESOURCES.has(resource)
    }
    if (action.startsWith('media.')) return resource === 'Media'
    if (action === 'menu.read' || action === 'menu.update' || action === 'menu.manage') return resource === 'Menu'
    if (action === 'redirect.manage') return resource === 'Redirect'
    if (action === 'contact.read' || action === 'contact.update')
      return resource === 'ContactSubmission'
    if (action === 'settings.read') return resource === 'SiteSettings'
    if (action === 'activity.read') return resource === 'AuditLog'
    return false
  }

  // PM: marketing content read + projects/tickets/invoices/leads management.
  if (roles.includes('PM')) {
    if (action === 'content.read' && CONTENT_RESOURCES.has(resource)) return true
    if (action === 'media.read') return resource === 'Media'
    if (action === 'activity.read') return resource === 'AuditLog'
    if (action === 'users.read') return resource === 'User'
    if (action === 'tickets.manage') return resource === 'Ticket'
    if (action === 'projects.manage') return resource === 'Project'
    if (action === 'invoices.manage') return resource === 'Invoice'
    if (action === 'billing.manage') return resource === 'Billing'
    if (action === 'contact.read' || action === 'contact.update')
      return resource === 'ContactSubmission'
    if (action === 'careers.manage') return resource === 'JobListing'
    if (action === 'services.manage') return resource === 'Service'
    if (action === 'companies.manage') return resource === 'Company'
    if (action === 'companies.read') return resource === 'Company'
    if (action === 'billing.read') return resource === 'Billing'
    if (action === 'stats.read') return resource === 'Dashboard'
    if (action === 'leads.read' || action === 'leads.manage') return resource === 'Lead'
    return false
  }

  // FINANCE: billing + payments + invoices. Read-only user directory.
  if (roles.includes('FINANCE')) {
    if (action === 'billing.manage') return resource === 'Billing'
    if (action === 'integrations.manage') return resource === 'Integration'
    if (action === 'invoices.manage') return resource === 'Invoice'
    if (action === 'users.read') return resource === 'User'
    if (action === 'companies.read') return resource === 'Company'
    if (action === 'billing.read') return resource === 'Billing'
    if (action === 'stats.read') return resource === 'Dashboard'
    if (action === 'activity.read') return resource === 'AuditLog'
    return false
  }

  // SUPPORT: portal tickets + leads inbox + read-only user directory.
  if (roles.includes('SUPPORT')) {
    if (action === 'portal.manage') return resource === 'Portal'
    if (action === 'tickets.manage') return resource === 'Ticket'
    if (action === 'contact.read' || action === 'contact.update')
      return resource === 'ContactSubmission'
    if (action === 'users.read') return resource === 'User'
    if (action === 'companies.read') return resource === 'Company'
    if (action === 'billing.read') return resource === 'Billing'
    if (action === 'stats.read') return resource === 'Dashboard'
    if (action === 'leads.read') return resource === 'Lead'
    return false
  }

  // Client roles never have CMS access.
  return false
}

/**
 * Throws a typed authorization error when the check fails. Convenience for
 * Server Actions and Route Handlers.
 */
export class ForbiddenError extends Error {
  readonly action: Action
  readonly resource: Resource
  constructor(action: Action, resource: Resource) {
    super(`Forbidden: missing permission ${action} on ${resource}`)
    this.name = 'ForbiddenError'
    this.action = action
    this.resource = resource
  }
}

export function requirePermission(
  session: SessionUser | null | undefined,
  action: Action,
  resource: Resource
): asserts session is SessionUser {
  if (!session) {
    throw new ForbiddenError(action, resource)
  }
  if (!can(session, action, resource)) {
    throw new ForbiddenError(action, resource)
  }
}

/**
 * Narrow predicate: does the user have ANY CMS content-editing capability?
 * Used to decide whether the "Content" nav group is visible in the admin
 * layout.
 */
export function hasCmsAccess(session: SessionUser | null | undefined): boolean {
  if (!session) return false
  const roles = session.roles ?? []
  return (
    roles.includes('ADMIN') ||
    roles.includes('CONTENT_EDITOR') ||
    roles.includes('PM')
  )
}
