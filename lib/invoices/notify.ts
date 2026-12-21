/**
 * Tell the client a new invoice is ready (email + SMS per their channel
 * settings, once per invoice). Falls back to the company's own email address
 * when the client has no portal users yet.
 */
import { prisma } from '@/lib/db'
import { sendEmail } from '@/lib/email'
import { absoluteUrl } from '@/lib/utils'
import { button, esc, notifyCompany, wrapEmail } from '@/lib/client-notify/notify'
import { nextUnpaid } from './payments'

function money(n: number, currency = 'GHS') {
  return `${currency === 'GHS' ? 'GH₵' : currency} ${n.toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function fmtDate(d: Date) {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

export async function sendInvoiceIssued(invoiceId: string): Promise<number> {
  const inv = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: {
      company: { include: { companyUsers: { include: { user: { select: { status: true } } } } } },
      project: { select: { name: true } },
      installments: { orderBy: { number: 'asc' } },
    },
  })
  if (!inv) return 0
  const total = money(Number(inv.total), inv.currency)
  const payUrl = absoluteUrl(`/portal/invoices/${inv.id}/pay`)
  const due = inv.dueDate ? fmtDate(inv.dueDate) : null
  const first = nextUnpaid(inv.installments)
  const about = inv.project ? ` for <strong>${esc(inv.project.name)}</strong>` : ''

  const planHtml =
    inv.installments.length > 0
      ? `<p>You can pay in ${inv.installments.length} instalments:</p><table style="border-collapse:collapse;font-size:14px">${inv.installments
          .map(
            (i) =>
              `<tr><td style="padding:4px 16px 4px 0">${esc(i.label || `Instalment ${i.number}`)}</td><td style="padding:4px 16px 4px 0"><strong>${money(Number(i.amount), inv.currency)}</strong></td><td style="padding:4px 0;color:#6b655a">due ${fmtDate(i.dueDate)}</td></tr>`
          )
          .join('')}</table>`
      : due
        ? `<p>It is due on <strong>${due}</strong>.</p>`
        : ''

  const html = (name: string) =>
    `<p>Hi ${name},</p><p>Invoice <strong>${inv.invoiceNumber}</strong>${about} for <strong>${total}</strong> is ready.</p>${planHtml}<p>You can view it and pay securely by mobile money or card:</p>${button(payUrl, 'View and pay')}<p style="font-size:13px;color:#6b655a">Questions about this invoice? Just reply to this email.</p>`

  const smsDue = first
    ? `First instalment ${money(Number(first.amount), inv.currency)} due ${fmtDate(first.dueDate)}`
    : due
      ? `Due ${due}`
      : ''
  const subject = `Invoice ${inv.invoiceNumber} from McAforo – ${total}`

  const activeUsers = inv.company.companyUsers.filter((cu) => cu.user.status === 'ACTIVE').length
  if (activeUsers === 0 && inv.company.email) {
    try {
      await sendEmail({ to: inv.company.email, subject, html: wrapEmail(html(esc(inv.company.name))) })
      await prisma.notificationLog.create({
        data: { type: `client:invoice:${inv.id}:issued`, channel: 'email', recipient: inv.company.email, subject, content: subject, status: 'SENT' },
      })
      return 1
    } catch (e) {
      console.error('[invoices] issue email failed', e)
      return 0
    }
  }

  return notifyCompany(inv.companyId, {
    key: `invoice:${inv.id}:issued`,
    subject,
    html,
    only: ['email', 'sms'],
    sms: `McAforo: Invoice ${inv.invoiceNumber} for ${total} is ready.${smsDue ? ` ${smsDue}.` : ''} Pay: ${payUrl}`,
  })
}
