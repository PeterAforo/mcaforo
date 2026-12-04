import { siteConfig } from '@/lib/config/site'

/** Outreach settings, all from environment variables with safe fallbacks. */
export function outreachConfig() {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || siteConfig.url).replace(/\/$/, '')
  return {
    siteUrl,
    brevoApiKey: process.env.BREVO_API_KEY || '',
    fromEmail: process.env.OUTREACH_FROM_EMAIL || '',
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

export function emailReady(): { ok: boolean; reason?: string } {
  const c = outreachConfig()
  if (!c.brevoApiKey) return { ok: false, reason: 'BREVO_API_KEY is not set' }
  if (!c.fromEmail) return { ok: false, reason: 'OUTREACH_FROM_EMAIL is not set' }
  return { ok: true }
}

export function smsReady(): { ok: boolean; reason?: string } {
  if (!process.env.MNOTIFY_API_KEY) return { ok: false, reason: 'MNOTIFY_API_KEY is not set' }
  return { ok: true }
}

export function inSendWindow(d = new Date()): boolean {
  const { start, end } = outreachConfig().sendHoursUtc
  const h = d.getUTCHours()
  return d.getUTCDay() !== 0 && h >= start && h < end
}
