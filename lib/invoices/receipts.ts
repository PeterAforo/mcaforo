/**
 * Payment receipts the admin sends on demand ("Send receipt" on a payment),
 * by email, SMS and/or WhatsApp. Goes to the client's active portal users,
 * or to the company's own email/phone when it has none. WhatsApp only goes
 * to users who switched it on in their portal settings (Meta opt-in rule).
 */
import { prisma } from '@/lib/db'
import { sendEmail } from '@/lib/email'
import { sendSMS } from '@/lib/mnotify'
import { absoluteUrl } from '@/lib/utils'
import { getChannels } from '@/lib/client-notify/channels'
import { sendWhatsAppTemplate } from '@/lib/client-notify/whatsapp'
import { button, esc, wrapEmail } from '@/lib/client-notify/notify'
import { round2 } from './schedule'

export type ReceiptChannel = 'email' | 'sms' | 'whatsapp'

export interface ReceiptResult {
  sent: Record<ReceiptChannel, string[]>
  skipped: string[]
}

function money(n: number, currency = 'GHS') {
  return `${currency === 'GHS' ? 'GH₵' : currency} ${n.toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function fmtDate(d: Date) {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

/** Ghana local numbers (0XXXXXXXXX) to international 233XXXXXXXXX. */
function intlPhone(p: string) {
  const d = p.replace(/\D/g, '')
  if (d.length === 10 && d.startsWith('0')) return `233${d.slice(1)}`
  return d
}

export async function sendPaymentReceipt(transactionId: string, channels: ReceiptChannel[]): Promise<ReceiptResult> {
  const t = await prisma.transaction.findUnique({
    where: { id: transactionId },
    include: {
      invoice: {
        include: {
          company: { include: { companyUsers: { include: { user: true } } } },
          project: { select: { name: true } },
        },
      },
    },
  })
  if (!t || t.status !== 'SUCCESSFUL') throw new Error('Payment not found')
  const inv = t.invoice
  const raw = (t.rawPayload ?? {}) as { reference?: string | null; paidAt?: string }
  const paidOn = fmtDate(raw.paidAt ? new Date(raw.paidAt) : t.createdAt)
  const amount = money(Number(t.amount), t.currency)
  const balance = round2(Number(inv.total) - Number(inv.amountPaid))
  const viewUrl = absoluteUrl(`/portal/invoices/${inv.id}`)
  const subject = `Receipt: ${amount} received for invoice ${inv.invoiceNumber}`

  const html = (name: string) =>
    `<p>Hi ${name},</p><p>Thank you. This is your receipt for a payment to McAforo.</p>
<table style="border-collapse:collapse;font-size:14px;margin:16px 0">
<tr><td style="padding:4px 18px 4px 0;color:#6b655a">Amount received</td><td style="padding:4px 0"><strong>${amount}</strong></td></tr>
<tr><td style="padding:4px 18px 4px 0;color:#6b655a">Date</td><td style="padding:4px 0">${paidOn}</td></tr>
<tr><td style="padding:4px 18px 4px 0;color:#6b655a">Method</td><td style="padding:4px 0">${esc(t.paymentMethod || 'Online payment')}</td></tr>
${raw.reference ? `<tr><td style="padding:4px 18px 4px 0;color:#6b655a">Reference</td><td style="padding:4px 0">${esc(raw.reference)}</td></tr>` : ''}
<tr><td style="padding:4px 18px 4px 0;color:#6b655a">Invoice</td><td style="padding:4px 0">${inv.invoiceNumber}${inv.project ? ` (${esc(inv.project.name)})` : ''}</td></tr>
<tr><td style="padding:4px 18px 4px 0;color:#6b655a">Invoice total</td><td style="padding:4px 0">${money(Number(inv.total), inv.currency)}</td></tr>
<tr><td style="padding:4px 18px 4px 0;color:#6b655a">${balance > 0 ? 'Balance remaining' : 'Status'}</td><td style="padding:4px 0"><strong>${balance > 0 ? money(balance, inv.currency) : 'Paid in full'}</strong></td></tr>
</table>${button(viewUrl, 'View invoice')}`
  const sms = `McAforo receipt: ${amount} received on ${paidOn} for invoice ${inv.invoiceNumber}. ${
    balance > 0 ? `Balance: ${money(balance, inv.currency)}.` : 'Paid in full.'
  } Thank you!`

  // Recipients: active portal users, else the company's own contact details.
  const users = inv.company.companyUsers.map((cu) => cu.user).filter((u) => u.status === 'ACTIVE')
  const people: { userId: string | null; name: string; email: string | null; phone: string | null; whatsappOk: boolean }[] = []
  for (const u of users) {
    const ch = await getChannels(u.id)
    people.push({ userId: u.id, name: u.firstName, email: u.email, phone: u.phone || inv.company.phone, whatsappOk: ch.whatsapp })
  }
  if (people.length === 0) {
    people.push({ userId: null, name: inv.company.name, email: inv.company.email, phone: inv.company.phone, whatsappOk: false })
  }

  const result: ReceiptResult = { sent: { email: [], sms: [], whatsapp: [] }, skipped: [] }
  const log = (userId: string | null, channel: string, recipient: string, status: string, error?: string) =>
    prisma.notificationLog.create({
      data: {
        userId,
        type: `client:payment:${t.id}:receipt:manual`,
        channel,
        recipient,
        subject,
        content: sms,
        status,
        error: error?.slice(0, 500) ?? null,
      },
    })

  const emails = new Set<string>()
  const phones = new Set<string>()
  for (const p of people) {
    if (channels.includes('email')) {
      if (!p.email) result.skipped.push(`${p.name}: no email address`)
      else if (!emails.has(p.email)) {
        emails.add(p.email)
        try {
          await sendEmail({ to: p.email, subject, html: wrapEmail(html(esc(p.name))) })
          result.sent.email.push(p.email)
          await log(p.userId, 'email', p.email, 'SENT')
        } catch (e) {
          result.skipped.push(`Email to ${p.email} failed`)
          await log(p.userId, 'email', p.email, 'FAILED', String(e))
        }
      }
    }
    if (channels.includes('sms')) {
      if (!p.phone) result.skipped.push(`${p.name}: no phone number for SMS`)
      else if (!phones.has(`sms:${p.phone}`)) {
        phones.add(`sms:${p.phone}`)
        try {
          const r = await sendSMS({ to: p.phone.replace(/^\+/, ''), message: sms })
          const ok = r.code === '1000' || r.status === 'success'
          if (ok) result.sent.sms.push(p.phone)
          else result.skipped.push(`SMS to ${p.phone} failed: ${r.message}`)
          await log(p.userId, 'sms', p.phone, ok ? 'SENT' : 'FAILED', ok ? undefined : r.message)
        } catch (e) {
          result.skipped.push(`SMS to ${p.phone} failed`)
          await log(p.userId, 'sms', p.phone, 'FAILED', String(e))
        }
      }
    }
    if (channels.includes('whatsapp')) {
      if (!p.phone) result.skipped.push(`${p.name}: no phone number for WhatsApp`)
      else if (!p.whatsappOk) result.skipped.push(`${p.name} hasn't switched on WhatsApp messages in their portal`)
      else if (!phones.has(`wa:${p.phone}`)) {
        phones.add(`wa:${p.phone}`)
        const r = await sendWhatsAppTemplate({
          to: intlPhone(p.phone),
          template: 'templatePaymentReceived',
          // {{1}} name, {{2}} amount, {{3}} invoice no.
          params: [p.name, amount, inv.invoiceNumber],
        })
        if (r.ok) result.sent.whatsapp.push(p.phone)
        else result.skipped.push(`WhatsApp to ${p.phone} failed: ${r.error}`)
        await log(p.userId, 'whatsapp', p.phone, r.ok ? 'SENT' : 'FAILED', r.ok ? undefined : r.error)
      }
    }
  }
  return result
}
