import 'server-only'
import crypto from 'crypto'

/**
 * Encryption for IntegrationProvider.config secret values.
 *
 * Secret-looking keys (apiKey, secret, password, token, ...) are stored as
 * `enc:v1:<iv>:<tag>:<ciphertext>` (base64 parts), AES-256-GCM with a key
 * derived from AUTH_SECRET via scrypt. Non-prefixed values pass through
 * unchanged, so existing plaintext rows keep working until re-saved.
 */

export const SECRET_KEY_RE = /(key|secret|password|token|api[-_]?key)/i
export const ENC_PREFIX = 'enc:v1:'
const MASK = '••••••••'
export { MASK }

let cachedKey: Buffer | null = null
function dataKey(): Buffer {
  if (cachedKey) return cachedKey
  const secret = process.env.AUTH_SECRET
  if (!secret) {
    // No auth secret configured (shouldn't happen in production): derive from
    // a fixed dev key so encryption still round-trips, but warn loudly.
    console.warn('[integrations] AUTH_SECRET is not set — integration secrets are encrypted with an insecure fallback key')
    cachedKey = crypto.scryptSync('mcaforo-dev-insecure-fallback', 'mcaforo-integration-config', 32)
    return cachedKey
  }
  cachedKey = crypto.scryptSync(secret, 'mcaforo-integration-config', 32)
  return cachedKey
}

export function encryptValue(plain: string): string {
  if (!plain || plain.startsWith(ENC_PREFIX)) return plain
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', dataKey(), iv)
  const ct = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return `${ENC_PREFIX}${iv.toString('base64')}:${tag.toString('base64')}:${ct.toString('base64')}`
}

export function decryptValue(stored: string): string {
  if (!stored || !stored.startsWith(ENC_PREFIX)) return stored
  try {
    const [, , rest] = stored.split(':')
    const [ivB64, tagB64, ctB64] = rest.split(':')
    const decipher = crypto.createDecipheriv('aes-256-gcm', dataKey(), Buffer.from(ivB64, 'base64'))
    decipher.setAuthTag(Buffer.from(tagB64, 'base64'))
    return Buffer.concat([decipher.update(Buffer.from(ctB64, 'base64')), decipher.final()]).toString('utf8')
  } catch {
    // Key rotated or corrupted value — treat as unusable rather than leaking
    console.error('[integrations] failed to decrypt a stored secret (AUTH_SECRET changed?)')
    return ''
  }
}

function isSecretKey(k: string) {
  return SECRET_KEY_RE.test(k)
}

/** Encrypt secret-looking string values in a config object before saving. */
export function encryptConfig(config: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(config)) {
    out[k] = isSecretKey(k) && typeof v === 'string' ? encryptValue(v) : v
  }
  return out
}

/** Decrypt secret-looking values so runtime code sees plaintext. */
export function decryptConfig(config: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(config)) {
    out[k] = isSecretKey(k) && typeof v === 'string' ? decryptValue(v) : v
  }
  return out
}

/** Mask secret-looking values for admin API responses. */
export function maskConfig(config: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(config)) {
    out[k] = isSecretKey(k) && typeof v === 'string' && v ? MASK : v
  }
  return out
}
