/**
 * Turning an interested lead into a client: company, portal login, project
 * with milestones, and a deposit invoice — in one transaction — then the
 * welcome email with a set-password link and the payment link.
 */
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/db'
import { generateToken, hashPassword } from '@/lib/auth'
import { sendEmail } from '@/lib/email'
import { sendSMS } from '@/lib/mnotify'
import { absoluteUrl } from '@/lib/utils'
import { siteConfig } from '@/lib/config/site'

export interface MilestoneTemplate {
  name: string
  weeks: number // weeks after project start
}

const TEMPLATES: { match: RegExp; milestones: MilestoneTemplate[] }[] = [
  {
    match: /school|hospital|church|farm|management|system|automation/i,
    milestones: [
      { name: 'Kick-off and requirements', weeks: 1 },
      { name: 'Setup and data migration', weeks: 3 },
      { name: 'Staff training', weeks: 5 },
      { name: 'Go-live and handover', weeks: 6 },
    ],
  },
  {
    match: /web|site|mobile|design|ui|ux/i,
    milestones: [
      { name: 'Discovery and content gathering', weeks: 1 },
      { name: 'Design approval', weeks: 2 },
      { name: 'Build and review', weeks: 4 },
      { name: 'Launch', weeks: 5 },
    ],
  },
]

const DEFAULT_MILESTONES: MilestoneTemplate[] = [
  { name: 'Kick-off', weeks: 1 },
  { name: 'Delivery', weeks: 4 },
  { name: 'Handover', weeks: 5 },
]

export function milestoneTemplate(offerSlug: string, offerTitle = ''): MilestoneTemplate[] {
  const hay = `${offerSlug} ${offerTitle}`
  return TEMPLATES.find((t) => t.match.test(hay))?.milestones ?? DEFAULT_MILESTONES
}

export interface ConvertInput {
  companyName: string
  firstName: string
  lastName: string
  email: string
  phone?: string | null
  projectName: string
  projectDescription?: string | null
  startDate: Date
  milestones: MilestoneTemplate[]
  totalPrice: number // GH₵, agreed price for the project
  depositPercent: number // 0 = no deposit invoice
  planId?: string | null
  sendWelcome: boolean
  managerId: string
}

export class ConvertError extends Error {}

async function nextInvoiceNumber(tx: Prisma.TransactionClient) {
  // Same INV-00001 scheme as app/api/invoices, but uses the highest number.
  const rows = await tx.invoice.findMany({ select: { invoiceNumber: true }, where: { invoiceNumber: { startsWith: 'INV-' } } })
  const max = rows.reduce((m, r) => Math.max(m, parseInt(r.invoiceNumber.split('-')[1]) || 0), 0)
  return `INV-${String(max + 1).padStart(5, '0')}`
}

export async function convertProspect(prospectId: string, input: ConvertInput) {
  const prospect = await prisma.prospect.findUnique({ where: { id: prospectId } })
  if (!prospect) throw new ConvertError('Lead not found.')
  if (prospect.status === 'CONVERTED') throw new ConvertError('This lead is already a client.')
  if (prospect.status === 'DO_NOT_CONTACT') throw new ConvertError('This lead is on the do-not-contact list.')

  const email = input.email.trim().toLowerCase()
  const existingUser = await prisma.user.findUnique({ where: { email }, include: { userRoles: { include: { role: true } } } })
  if (existingUser?.userRoles.some((r) => !r.role.name.startsWith('CLIENT'))) {
    throw new ConvertError('That email belongs to a staff account. Use the client’s own email.')
  }

  const plan = input.planId ? await prisma.plan.findUnique({ where: { id: input.planId } }) : null
  const deposit = Math.round(((input.totalPrice * input.depositPercent) / 100) * 100) / 100
  const inviteToken = existingUser ? null : generateToken()

  const result = await prisma.$transaction(async (tx) => {
    const company = await tx.company.create({
      data: {
        name: input.companyName,
        email,
        phone: input.phone || prospect.phone,
        address: prospect.address,
        website: prospect.website,
      },
    })

    let userId: string
    if (existingUser) {
      userId = existingUser.id
    } else {
      const clientRole = await tx.role.upsert({ where: { name: 'CLIENT_ADMIN' }, update: {}, create: { name: 'CLIENT_ADMIN' } })
      const user = await tx.user.create({
        data: {
          email,
          // Random unusable password until they set their own via the invite link.
          passwordHash: await hashPassword(generateToken()),
          firstName: input.firstName,
          lastName: input.lastName,
          phone: input.phone || prospect.phone,
          status: 'ACTIVE',
          emailVerified: false, // set true when they use the emailed link
          passwordResetToken: inviteToken,
          passwordResetExpires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          userRoles: { create: { roleId: clientRole.id } },
        },
      })
      userId = user.id
    }
    await tx.companyUser.create({ data: { companyId: company.id, userId, isPrimary: true } })

    const start = input.startDate
    const project = await tx.project.create({
      data: {
        companyId: company.id,
        managerId: input.managerId,
        name: input.projectName,
        description: input.projectDescription || null,
        status: 'PLANNING',
        startDate: start,
        endDate: input.milestones.length
          ? new Date(start.getTime() + Math.max(...input.milestones.map((m) => m.weeks)) * 7 * 86400000)
          : null,
        milestones: {
          create: input.milestones.map((m) => ({
            name: m.name,
            dueDate: new Date(start.getTime() + m.weeks * 7 * 86400000),
          })),
        },
      },
    })

    let invoice = null
    if (deposit > 0) {
      invoice = await tx.invoice.create({
        data: {
          invoiceNumber: await nextInvoiceNumber(tx),
          companyId: company.id,
          subtotal: deposit,
          total: deposit,
          currency: 'GHS',
          status: input.sendWelcome ? 'SENT' : 'DRAFT',
          dueDate: new Date(Date.now() + 7 * 86400000),
          notes: `${input.depositPercent}% deposit for ${input.projectName}. Agreed project price GH₵ ${input.totalPrice.toFixed(2)}; balance GH₵ ${(input.totalPrice - deposit).toFixed(2)} due as agreed.`,
          items: {
            create: {
              description: `${input.projectName} – ${input.depositPercent}% deposit`,
              quantity: 1,
              unitPrice: deposit,
              total: deposit,
              planId: plan?.id ?? null,
              serviceId: plan?.serviceId ?? null,
            },
          },
        },
      })
    }

    await tx.prospect.update({
      where: { id: prospectId },
      data: {
        status: 'CONVERTED',
        notes: [prospect.notes, `Converted to client on ${new Date().toLocaleDateString('en-GB')} (company ${company.id}).`]
          .filter(Boolean)
          .join('\n'),
      },
    })
    // Stop any campaign still messaging them.
    await tx.campaignRecipient.updateMany({
      where: { prospectId, status: 'ACTIVE' },
      data: { status: 'COMPLETED', nextSendAt: null },
    })

    return { company, project, invoice, userId }
  }, { timeout: 20000, maxWait: 10000 })

  let emailed = false
  if (input.sendWelcome) {
    emailed = await sendWelcome({
      to: email,
      firstName: input.firstName,
      projectName: input.projectName,
      inviteToken,
      invoice: result.invoice ? { id: result.invoice.id, number: result.invoice.invoiceNumber, amount: deposit } : null,
    })
    const phone = input.phone || prospect.phone
    if (phone) {
      sendSMS({
        to: phone.replace(/^\+/, ''),
        message: `McAforo: Welcome aboard! We've emailed ${email} your client portal login for ${input.projectName}.`,
      }).catch((e) => console.error('[convert] welcome SMS failed', e))
    }
  }

  return { ...result, emailed, existingUser: !!existingUser }
}

async function sendWelcome(opts: {
  to: string
  firstName: string
  projectName: string
  inviteToken: string | null
  invoice: { id: string; number: string; amount: number } | null
}): Promise<boolean> {
  const setPassword = opts.inviteToken ? absoluteUrl(`/reset-password?token=${opts.inviteToken}`) : absoluteUrl('/login')
  const payUrl = opts.invoice ? absoluteUrl(`/portal/invoices/${opts.invoice.id}/pay`) : null
  const btn = (href: string, label: string) =>
    `<a href="${href}" style="display:inline-block;background:#1a1814;color:#faf7f0;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:600">${label}</a>`
  try {
    await sendEmail({
      to: opts.to,
      subject: `Welcome to McAforo – your ${opts.projectName} portal`,
      html: `<!DOCTYPE html><html><body style="margin:0;background:#faf7f0">
<div style="max-width:560px;margin:0 auto;padding:32px 24px;font-family:Arial,Helvetica,sans-serif;color:#1a1814;font-size:15px;line-height:1.6">
<p>Hi ${escapeHtml(opts.firstName)},</p>
<p>Thank you for choosing McAforo. We've set up your client portal, where you can follow <strong>${escapeHtml(opts.projectName)}</strong> step by step, see invoices, pay online and message our team.</p>
<p style="margin:24px 0">${btn(setPassword, opts.inviteToken ? 'Set your password' : 'Log in to your portal')}</p>
${opts.inviteToken ? '<p style="font-size:13px;color:#6b655a">This link works for 7 days. After that, use “Forgot password” on the login page.</p>' : ''}
${
  opts.invoice && payUrl
    ? `<div style="background:#fff;border:1px solid #e6dfcf;border-radius:10px;padding:16px 18px;margin:24px 0">
<p style="margin:0 0 6px"><strong>Deposit invoice ${escapeHtml(opts.invoice.number)}</strong>: GH₵ ${opts.invoice.amount.toFixed(2)}</p>
<p style="margin:0 0 12px;font-size:13px;color:#6b655a">We'll start work as soon as the deposit is received. You can pay by mobile money or card.</p>
${btn(payUrl, 'Pay deposit')}
</div>`
    : ''
}
<p>Any questions? Reply to this email, call ${siteConfig.contact.phone}, or chat with us on WhatsApp: ${siteConfig.contact.whatsapp}</p>
<p>The McAforo team</p>
</div></body></html>`,
    })
    return true
  } catch (e) {
    console.error('[convert] welcome email failed', e)
    return false
  }
}

function escapeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
