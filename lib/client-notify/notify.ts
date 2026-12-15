/**
 * Send one client notification to every user of a company, on each channel
 * they have switched on, exactly once per `key` (recorded in NotificationLog,
 * so the every-minute cron can run safely).
 */
import { prisma } from '@/lib/db'
import { sendEmail } from '@/lib/email'
import { sendSMS } from '@/lib/mnotify'
import { getChannels } from './channels'
import { sendWhatsAppTemplate, type WhatsAppTemplateKey } from './whatsapp'

export interface ClientMessage {
  /** Unique, stable id for this notification, e.g. "invoice:abc:due_soon". */
  key: string
  subject: string
  /** Inner HTML (paragraphs). Wrapped in the standard McAforo email layout. */
  html: (firstName: string) => string
  sms?: string
  whatsapp?: { template: WhatsAppTemplateKey; params: (firstName: string) => string[] }
  /** Limit to these channels (e.g. skip email when another route already emailed). */
  only?: ('email' | 'sms' | 'whatsapp')[]
}

const LOG_PREFIX = 'client:'

export async function alreadySent(key: string): Promise<boolean> {
  const hit = await prisma.notificationLog.findFirst({ where: { type: LOG_PREFIX + key }, select: { id: true } })
  return !!hit
}

export function wrapEmail(inner: string) {
  return `<!DOCTYPE html><html><body style="margin:0;background:#faf7f0">
<div style="max-width:560px;margin:0 auto;padding:32px 24px;font-family:Arial,Helvetica,sans-serif;color:#1a1814;font-size:15px;line-height:1.6">
${inner}
<p style="margin-top:28px">The McAforo team</p>
<p style="font-size:12px;color:#6b655a;margin-top:24px">You can choose how we contact you (email, SMS or WhatsApp) in your portal under Settings.</p>
</div></body></html>`
}

export function button(href: string, label: string) {
  return `<p style="margin:22px 0"><a href="${href}" style="display:inline-block;background:#1a1814;color:#faf7f0;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:600">${label}</a></p>`
}

export function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export async function notifyCompany(companyId: string, msg: ClientMessage): Promise<number> {
  if (await alreadySent(msg.key)) return 0
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    include: { companyUsers: { include: { user: true } } },
  })
  if (!company) return 0
  const users = company.companyUsers.map((cu) => cu.user).filter((u) => u.status === 'ACTIVE')

  const logs: { userId: string | null; channel: string; recipient: string; status: string; error?: string }[] = []
  for (const u of users) {
    const ch = await getChannels(u.id)
    if (msg.only) for (const k of ['email', 'sms', 'whatsapp'] as const) if (!msg.only.includes(k)) ch[k] = false
    const phone = u.phone || company.phone
    if (ch.email) {
      try {
        await sendEmail({ to: u.email, subject: msg.subject, html: wrapEmail(msg.html(esc(u.firstName))) })
        logs.push({ userId: u.id, channel: 'email', recipient: u.email, status: 'SENT' })
      } catch (e) {
        logs.push({ userId: u.id, channel: 'email', recipient: u.email, status: 'FAILED', error: String(e) })
      }
    }
    if (ch.sms && msg.sms && phone) {
      try {
        const r = await sendSMS({ to: phone.replace(/^\+/, ''), message: msg.sms })
        const ok = r.code === '1000' || r.status === 'success'
        logs.push({ userId: u.id, channel: 'sms', recipient: phone, status: ok ? 'SENT' : 'FAILED', error: ok ? undefined : r.message })
      } catch (e) {
        logs.push({ userId: u.id, channel: 'sms', recipient: phone, status: 'FAILED', error: String(e) })
      }
    }
    if (ch.whatsapp && msg.whatsapp && phone) {
      const r = await sendWhatsAppTemplate({ to: phone, template: msg.whatsapp.template, params: msg.whatsapp.params(u.firstName) })
      logs.push({ userId: u.id, channel: 'whatsapp', recipient: phone, status: r.ok ? 'SENT' : 'FAILED', error: r.ok ? undefined : r.error })
    }
  }

  // Always write at least one row so the key is marked as handled.
  const rows = logs.length ? logs : [{ userId: null, channel: 'none', recipient: company.email ?? '', status: 'SKIPPED', error: 'no active users' }]
  await prisma.notificationLog.createMany({
    data: rows.map((l) => ({
      userId: l.userId,
      type: LOG_PREFIX + msg.key,
      channel: l.channel,
      recipient: l.recipient,
      subject: msg.subject,
      content: msg.sms ?? msg.subject,
      status: l.status,
      error: l.error?.slice(0, 500) ?? null,
    })),
  })
  return logs.filter((l) => l.status === 'SENT').length
}
