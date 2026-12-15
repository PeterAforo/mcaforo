import 'server-only'
import { prisma } from '@/lib/db'
import { decryptConfig, encryptConfig, maskConfig, MASK } from '@/lib/integrations-crypto'

export { maskConfig, encryptConfig, decryptConfig, MASK } from '@/lib/integrations-crypto'

/**
 * Third-party integration credentials stored in the CMS (IntegrationProvider
 * table) instead of environment variables. Env vars remain as fallbacks so
 * existing deployments keep working until an admin configures the provider.
 *
 * Provider config keys are plain strings in `config` Json. Secret-looking
 * values are masked by the admin API before they reach the browser.
 */

export type IntegrationCategory = 'PAYMENT' | 'SMS' | 'EMAIL' | 'STORAGE' | 'OTHER'

export interface ResolvedProvider {
  id: string
  category: IntegrationCategory
  provider: string
  name: string
  config: Record<string, unknown>
  testMode: boolean
}

/** Env-var fallbacks per `${category}:${provider}` → config key. */
const ENV_FALLBACKS: Record<string, Record<string, string>> = {
  'SMS:mnotify': {
    apiKey: 'MNOTIFY_API_KEY',
    senderId: 'MNOTIFY_SENDER_ID',
  },
  'EMAIL:smtp': {
    host: 'SMTP_HOST',
    port: 'SMTP_PORT',
    secure: 'SMTP_SECURE',
    user: 'SMTP_USER',
    pass: 'SMTP_PASS',
    from: 'SMTP_FROM',
  },
  'EMAIL:brevo': {
    apiKey: 'BREVO_API_KEY',
    fromEmail: 'OUTREACH_FROM_EMAIL',
    fromName: 'OUTREACH_FROM_NAME',
  },
  'PAYMENT:theteller': {
    merchantId: 'THETELLER_MERCHANT_ID',
    apiUser: 'THETELLER_API_USER',
    apiKey: 'THETELLER_API_KEY',
    testApiKey: 'THETELLER_TEST_API_KEY',
    environment: 'THETELLER_ENV',
    apiBase: 'THETELLER_API_BASE',
    checkoutBase: 'THETELLER_CHECKOUT_BASE',
  },
  'PAYMENT:flutterwave': {
    publicKey: 'FLUTTERWAVE_PUBLIC_KEY',
    secretKey: 'FLUTTERWAVE_SECRET_KEY',
    encryptionKey: 'FLUTTERWAVE_ENCRYPTION_KEY',
    webhookSecret: 'FLUTTERWAVE_WEBHOOK_SECRET',
  },
  'OTHER:openai': {
    apiKey: 'OPENAI_API_KEY',
    model: 'OPENAI_MODEL',
  },
  'OTHER:google_places': {
    apiKey: 'GOOGLE_PLACES_API_KEY',
  },
  'OTHER:whatsapp': {
    accessToken: 'WHATSAPP_ACCESS_TOKEN',
    phoneNumberId: 'WHATSAPP_PHONE_NUMBER_ID',
    templateLanguage: 'WHATSAPP_TEMPLATE_LANGUAGE',
    templateInvoiceReminder: 'WHATSAPP_TEMPLATE_INVOICE_REMINDER',
    templatePaymentReceived: 'WHATSAPP_TEMPLATE_PAYMENT_RECEIVED',
    templateMilestoneCompleted: 'WHATSAPP_TEMPLATE_MILESTONE_COMPLETED',
  },
}

/**
 * Return the active (or default) provider for a category, optionally pinned
 * to a specific `provider` slug. Returns null when nothing is configured.
 */
export async function getProvider(
  category: IntegrationCategory,
  provider?: string
): Promise<ResolvedProvider | null> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const row = await (prisma as any).integrationProvider.findFirst({
    where: {
      category,
      ...(provider ? { provider } : {}),
      isActive: true,
    },
    orderBy: [{ isDefault: 'desc' }, { updatedAt: 'desc' }],
  })
  if (!row) return null
  return {
    id: row.id,
    category: row.category,
    provider: row.provider,
    name: row.name,
    config: decryptConfig((row.config ?? {}) as Record<string, unknown>),
    testMode: row.testMode,
  }
}

function str(v: unknown): string {
  return typeof v === 'string' ? v : typeof v === 'number' ? String(v) : ''
}

/**
 * Read one config value: DB config first, env fallback second.
 * Returns '' when unset.
 */
export async function getSecret(
  category: IntegrationCategory,
  provider: string | undefined,
  key: string
): Promise<string> {
  const slug = provider ?? ''
  const p = provider ? await getProvider(category, provider) : await getProvider(category)
  const dbValue = p ? str(p.config[key]) : ''
  if (dbValue) return dbValue
  const envName = ENV_FALLBACKS[`${category}:${slug}`]?.[key]
  return envName ? process.env[envName] || '' : ''
}

/** True when the provider has enough config to be usable. */
export async function providerReady(
  category: IntegrationCategory,
  provider: string | undefined,
  requiredKeys: string[]
): Promise<{ ok: boolean; reason?: string }> {
  const p = provider ? await getProvider(category, provider) : await getProvider(category)
  if (!p) return { ok: false, reason: `${category} provider is not activated in Integrations` }
  const missing = requiredKeys.filter((k) => !str(p.config[k]))
  if (missing.length) {
    // env fallbacks may still satisfy the requirement
    const slug = provider ?? p.provider
    const stillMissing = missing.filter((k) => {
      const envName = ENV_FALLBACKS[`${category}:${slug}`]?.[k]
      return !envName || !process.env[envName]
    })
    if (stillMissing.length) {
      return { ok: false, reason: `Missing ${stillMissing.join(', ')} for ${p.name}` }
    }
  }
  return { ok: true }
}

/**
 * Merge an incoming (possibly masked) config patch over the stored config.
 * Masked sentinels keep the stored secret; empty strings clear a value.
 */
export function mergeMaskedConfig(
  existing: Record<string, unknown>,
  incoming: Record<string, unknown>
): Record<string, unknown> {
  const out = { ...existing }
  for (const [k, v] of Object.entries(incoming)) {
    if (v === MASK) continue
    out[k] = v
  }
  return out
}
