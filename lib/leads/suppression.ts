import { prisma } from '@/lib/db'
import { normalizeEmail, normalizePhone } from './contact'

/** True if this email or phone is on the permanent do-not-contact list. */
export async function isSuppressed(email?: string | null, phone?: string | null): Promise<boolean> {
  const e = normalizeEmail(email)
  const p = normalizePhone(phone)
  if (!e && !p) return false
  const hit = await prisma.suppression.findFirst({
    where: { OR: [...(e ? [{ email: e }] : []), ...(p ? [{ phone: p }] : [])] },
    select: { id: true },
  })
  return !!hit
}

/** Load the whole list into Sets for bulk checks (it stays small). */
export async function loadSuppressionSets() {
  const rows = await prisma.suppression.findMany({ select: { email: true, phone: true } })
  return {
    emails: new Set(rows.map((r) => r.email).filter(Boolean) as string[]),
    phones: new Set(rows.map((r) => r.phone).filter(Boolean) as string[]),
  }
}

/** Add an email and/or phone to the do-not-contact list (idempotent). */
export async function suppress(opts: {
  email?: string | null
  phone?: string | null
  reason: string
  source?: string
}) {
  const email = normalizeEmail(opts.email)
  const phone = normalizePhone(opts.phone)
  if (email) {
    await prisma.suppression.upsert({
      where: { email },
      update: {},
      create: { email, reason: opts.reason, source: opts.source },
    })
  }
  if (phone) {
    await prisma.suppression.upsert({
      where: { phone },
      update: {},
      create: { phone, reason: opts.reason, source: opts.source },
    })
  }
}
