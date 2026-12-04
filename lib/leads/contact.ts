/**
 * Normalising contact details so duplicates and the do-not-contact list
 * match no matter how a number or address was written.
 */

/** "+233 24 123 4567" / "024 123 4567" -> "+233241234567". Returns null if unusable. */
export function normalizePhone(raw: string | null | undefined, defaultCountryCode = '233'): string | null {
  if (!raw) return null
  let s = raw.trim().replace(/[^\d+]/g, '')
  if (!s) return null
  if (s.startsWith('00')) s = '+' + s.slice(2)
  if (!s.startsWith('+')) {
    // Local Ghana format: leading 0 + 9 digits
    if (s.startsWith('0') && s.length === 10) s = '+' + defaultCountryCode + s.slice(1)
    else if (s.startsWith(defaultCountryCode)) s = '+' + s
    else s = '+' + s
  }
  const digits = s.slice(1)
  if (!/^\d{7,15}$/.test(digits)) return null
  return s
}

export function normalizeEmail(raw: string | null | undefined): string | null {
  if (!raw) return null
  const s = raw.trim().toLowerCase()
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(s) ? s : null
}
