/**
 * Automatic client communication, run from the every-minute cron:
 *  - invoice reminders: 3 days before due, on the due date, then 3, 7 and 14
 *    days overdue (invoices past due are marked OVERDUE);
 *  - "milestone completed" updates to the client;
 *  - SMS/WhatsApp payment receipts (the payment routes already email them);
 *  - internal heads-up to the project manager when a milestone is due in
 *    2 days or has slipped.
 * Every message is sent once (NotificationLog key). Only items created on or
 * after CLIENT_REMINDERS_FROM (default 2026-12-16) are included, so older
 * records don't trigger a burst of messages on first deploy.
 */
import { prisma } from '@/lib/db'
import { sendEmail } from '@/lib/email'
import { absoluteUrl } from '@/lib/utils'
import { inSendWindow } from '@/lib/outreach/config'
import { alreadySent, button, esc, notifyCompany, wrapEmail } from './notify'
import { amountDueNow, nextUnpaid } from '@/lib/invoices/payments'

const DAY = 86_400_000

function startDate() {
  const d = new Date(process.env.CLIENT_REMINDERS_FROM || '2026-12-16T00:00:00Z')
  return isNaN(d.getTime()) ? new Date('2026-12-16T00:00:00Z') : d
}

function dayIndex(d: Date) {
  return Math.floor(d.getTime() / DAY)
}

function money(n: number, currency = 'GHS') {
  return `${currency === 'GHS' ? 'GH₵' : currency} ${n.toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function fmtDate(d: Date) {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

type Stage = 'due_soon' | 'due_today' | 'overdue_3' | 'overdue_7' | 'overdue_14'

function stageFor(daysPastDue: number): Stage | null {
  if (daysPastDue >= -3 && daysPastDue <= -1) return 'due_soon'
  if (daysPastDue === 0) return 'due_today'
  if (daysPastDue >= 14) return 'overdue_14'
  if (daysPastDue >= 7) return 'overdue_7'
  if (daysPastDue >= 3) return 'overdue_3'
  return null
}

export async function runInvoiceReminders(now = new Date()) {
  const invoices = await prisma.invoice.findMany({
    where: { status: { in: ['SENT', 'OVERDUE'] }, dueDate: { not: null }, createdAt: { gte: startDate() } },
    select: {
      id: true,
      invoiceNumber: true,
      companyId: true,
      total: true,
      amountPaid: true,
      currency: true,
      dueDate: true,
      status: true,
      installments: { select: { number: true, amount: true, amountPaid: true, dueDate: true }, orderBy: { number: 'asc' } },
    },
    take: 500,
  })
  let sent = 0
  for (const inv of invoices) {
    const balance = Number(inv.total) - Number(inv.amountPaid)
    if (balance <= 0.009) continue
    // Instalment plans: remind about the instalment that is due, once per instalment.
    const inst = inv.installments.length ? nextUnpaid(inv.installments) : null
    const dueNow = inst ? amountDueNow(inv, now) : balance
    const instTag = inst ? ` (instalment ${inst.number} of ${inv.installments.length})` : ''
    const keyBase = inst ? `invoice:${inv.id}:i${inst.number}` : `invoice:${inv.id}`
    const days = dayIndex(now) - dayIndex(inv.dueDate!)
    if (days > 0 && inv.status === 'SENT') {
      await prisma.invoice.update({ where: { id: inv.id }, data: { status: 'OVERDUE' } })
    }
    const stage = stageFor(days)
    if (!stage) continue
    const payUrl = absoluteUrl(`/portal/invoices/${inv.id}/pay`)
    const amount = money(dueNow, inv.currency)
    const due = fmtDate(inv.dueDate!)
    const lead =
      stage === 'due_soon'
        ? `A friendly reminder that invoice <strong>${inv.invoiceNumber}</strong>${instTag} for <strong>${amount}</strong> is due on ${due}.`
        : stage === 'due_today'
          ? `Invoice <strong>${inv.invoiceNumber}</strong>${instTag} for <strong>${amount}</strong> is due today.`
          : `Invoice <strong>${inv.invoiceNumber}</strong>${instTag} for <strong>${amount}</strong> was due on ${due} and is now ${days} days overdue.`
    const smsLead =
      stage === 'due_soon' ? `is due ${due}` : stage === 'due_today' ? 'is due today' : `is ${days} days overdue`
    sent += await notifyCompany(inv.companyId, {
      key: `${keyBase}:${stage}`,
      subject:
        stage === 'due_soon' || stage === 'due_today'
          ? `Reminder: invoice ${inv.invoiceNumber} ${stage === 'due_today' ? 'is due today' : `due ${due}`}`
          : `Overdue: invoice ${inv.invoiceNumber}`,
      html: (name) =>
        `<p>Hi ${name},</p><p>${lead}</p><p>You can pay securely by mobile money or card:</p>${button(payUrl, 'Pay now')}
<p style="font-size:13px;color:#6b655a">Already paid? Thank you, please ignore this message. If anything is unclear, just reply to this email.</p>`,
      sms: `McAforo: Invoice ${inv.invoiceNumber}${instTag} (${amount}) ${smsLead}. Pay: ${payUrl}`,
      whatsapp: {
        template: 'templateInvoiceReminder',
        // {{1}} name, {{2}} invoice no., {{3}} amount, {{4}} due date, {{5}} pay link
        params: (name) => [name, inv.invoiceNumber, amount, due, payUrl],
      },
    })
  }
  return sent
}

export async function runMilestoneUpdates(now = new Date()) {
  const since = new Date(Math.max(startDate().getTime(), now.getTime() - 14 * DAY))
  const done = await prisma.milestone.findMany({
    where: { status: 'COMPLETED', OR: [{ completedAt: { gte: since } }, { completedAt: null, updatedAt: { gte: since } }] },
    include: { project: { select: { id: true, name: true, companyId: true, milestones: { select: { status: true } } } } },
    take: 200,
  })
  let sent = 0
  for (const m of done) {
    const total = m.project.milestones.length
    const complete = m.project.milestones.filter((x) => x.status === 'COMPLETED').length
    const url = absoluteUrl(`/portal/projects/${m.project.id}`)
    sent += await notifyCompany(m.project.companyId, {
      key: `milestone:${m.id}:completed`,
      subject: `${m.project.name}: “${m.name}” is complete`,
      html: (name) =>
        `<p>Hi ${name},</p><p>Good news: <strong>${esc(m.name)}</strong> on <strong>${esc(m.project.name)}</strong> is complete. That's ${complete} of ${total} milestones done.</p>${button(url, 'View project progress')}`,
      sms: `McAforo: "${m.name}" on ${m.project.name} is complete (${complete}/${total}). Details: ${url}`,
      whatsapp: {
        template: 'templateMilestoneCompleted',
        // {{1}} name, {{2}} milestone, {{3}} project, {{4}} progress e.g. "2 of 4", {{5}} link
        params: (name) => [name, m.name, m.project.name, `${complete} of ${total}`, url],
      },
    })
  }
  return sent
}

export async function runPaymentReceipts(now = new Date()) {
  const since = new Date(Math.max(startDate().getTime(), now.getTime() - 3 * DAY))
  const txs = await prisma.transaction.findMany({
    // Manually recorded payments (txRef MAN-…) only get a receipt when the admin sends one.
    where: { status: 'SUCCESSFUL', updatedAt: { gte: since }, NOT: { txRef: { startsWith: 'MAN-' } } },
    include: { invoice: { select: { invoiceNumber: true, companyId: true } } },
    take: 200,
  })
  let sent = 0
  for (const t of txs) {
    const amount = money(Number(t.amount), t.currency)
    sent += await notifyCompany(t.invoice.companyId, {
      key: `payment:${t.id}:receipt`,
      subject: `Payment received – ${t.invoice.invoiceNumber}`,
      html: () => '',
      only: ['sms', 'whatsapp'], // the payment routes already send the email receipt
      sms: `McAforo: We've received your payment of ${amount} for invoice ${t.invoice.invoiceNumber}. Thank you!`,
      whatsapp: {
        template: 'templatePaymentReceived',
        // {{1}} name, {{2}} amount, {{3}} invoice no.
        params: (name) => [name, amount, t.invoice.invoiceNumber],
      },
    })
  }
  return sent
}

/** Internal: warn the project manager about milestones due in 2 days or overdue. */
export async function runStaffMilestoneAlerts(now = new Date()) {
  const ms = await prisma.milestone.findMany({
    where: {
      status: { in: ['PENDING', 'IN_PROGRESS', 'DELAYED'] },
      dueDate: { not: null, lte: new Date(now.getTime() + 2 * DAY) },
      createdAt: { gte: startDate() },
    },
    include: { project: { include: { manager: { select: { email: true, firstName: true } }, company: { select: { name: true } } } } },
    take: 200,
  })
  let sent = 0
  for (const m of ms) {
    const to = m.project.manager?.email
    if (!to) continue
    const overdue = dayIndex(now) > dayIndex(m.dueDate!)
    const key = `client:staff:milestone:${m.id}:${overdue ? 'overdue' : 'due_soon'}`
    if (await alreadySent(key.replace(/^client:/, ''))) continue
    const url = absoluteUrl(`/admin/projects/${m.project.id}`)
    const subject = `${overdue ? 'Overdue' : 'Due soon'}: ${m.name} – ${m.project.company.name}`
    try {
      await sendEmail({
        to,
        subject,
        html: wrapEmail(
          `<p>Hi ${esc(m.project.manager?.firstName ?? '')},</p><p>The milestone <strong>${esc(m.name)}</strong> on <strong>${esc(m.project.name)}</strong> (${esc(m.project.company.name)}) ${
            overdue ? `was due on ${fmtDate(m.dueDate!)}` : `is due on ${fmtDate(m.dueDate!)}`
          }. When it's done, mark it complete and the client is told automatically.</p>${button(url, 'Open project')}`
        ),
      })
      await prisma.notificationLog.create({
        data: { type: key, channel: 'email', recipient: to, subject, content: subject, status: 'SENT' },
      })
      sent++
    } catch (e) {
      console.error('[reminders] staff alert failed', e)
    }
  }
  return sent
}

export async function runClientReminders(now = new Date()) {
  if (!inSendWindow(now)) return { skipped: 'outside sending hours' }
  return {
    invoices: await runInvoiceReminders(now),
    milestones: await runMilestoneUpdates(now),
    receipts: await runPaymentReceipts(now),
    staff: await runStaffMilestoneAlerts(now),
  }
}
