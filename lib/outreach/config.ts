import { siteConfig } from '@/lib/config/site'
import { getProvider, providerReady } from '@/lib/integrations'

const str = (v: unknown) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '')

/** Outreach settings, all from environment variables with safe fallbacks. */
export function outreachConfig() {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || siteConfig.url).replace(/\/$/, '')
  return {
    siteUrl,
    fromName: process.env.OUTREACH_FROM_NAME || 'McAforo',
    replyTo: process.env.OUTREACH_REPLY_TO || siteConfig.contact.email,
    senderName: process.env.OUTREACH_SIGNATURE_NAME || 'The McAforo team',
    address: process.env.OUTREACH_POSTAL_ADDRESS || siteConfig.contact.address,
    phone: siteConfig.contact.phone,
    whatsappNumber: (process.env.OUTREACH_WHATSAPP_NUMBER || siteConfig.contact.whatsapp).replace(/\D/g, ''),
    notifyEmail: process.env.CONTACT_SUBMISSION_NOTIFY_EMAIL || siteConfig.contact.email,
    /** Messages only go out in this window (Ghana time = UTC), Mon–Sat. */
    sendHoursUtc: { start: 8, end: 18 },
  }
}

/** Email credentials from the CMS Brevo provider config, env as fallback. */
export async function outreachEmailConfig() {
  const p = await getProvider('EMAIL', 'brevo')
  const cfg = p?.config ?? {}
  return {
    brevoApiKey: str(cfg.apiKey) || process.env.BREVO_API_KEY || '',
    fromEmail: str(cfg.fromEmail) || process.env.OUTREACH_FROM_EMAIL || '',
    fromName: str(cfg.fromName) || outreachConfig().fromName,
    replyTo: outreachConfig().replyTo,
  }
}

export async function emailReady(): Promise<{ ok: boolean; reason?: string }> {
  const ready = await providerReady('EMAIL', 'brevo', ['apiKey', 'fromEmail'])
  if (!ready.ok) {
    // env-only setups still work without an activated provider row
    if (process.env.BREVO_API_KEY && process.env.OUTREACH_FROM_EMAIL) return { ok: true }
    return ready
  }
  const c = await outreachEmailConfig()
  if (!c.brevoApiKey || !c.fromEmail) return { ok: false, reason: 'Brevo API key or from address is not configured' }
  return { ok: true }
}

export async function smsReady(): Promise<{ ok: boolean; reason?: string }> {
  const ready = await providerReady('SMS', 'mnotify', ['apiKey'])
  if (!ready.ok) {
    if (process.env.MNOTIFY_API_KEY) return { ok: true }
    return ready
  }
  return { ok: true }
}

export function inSendWindow(d = new Date()): boolean {
  const { start, end } = outreachConfig().sendHoursUtc
  const h = d.getUTCHours()
  return d.getUTCDay() !== 0 && h >= start && h < end
}
