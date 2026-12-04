/**
 * Campaign engine: who is eligible, sending due steps, and handling responses.
 */
import crypto from 'node:crypto'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/db'
import { sendSMS } from '@/lib/mnotify'
import { sendEmail } from '@/lib/email'
import { isSuppressed, suppress } from '@/lib/leads/suppression'
import { emailReady, inSendWindow, outreachConfig, smsReady } from './config'
import { renderEmail, renderSms, unsubscribeUrl } from './render'
import { sendBrevoEmail } from './brevo'

export const RECONTACT_DAYS = 90
const DAY = 24 * 60 * 60 * 1000

export function newToken() {
  // 12 base62-ish chars (~71 bits): short enough for SMS links.
  return crypto.randomBytes(9).toString('base64url')
}

export async function offerTitle(slug: string): Promise<string> {
  const [p, s] = await Promise.all([
    prisma.marketingProduct.findUnique({ where: { slug }, select: { title: true } }),
    prisma.marketingService.findUnique({ where: { slug }, select: { title: true } }),
  ])
  return p?.title ?? s?.title ?? slug
}

/** Approved leads that this campaign may message right now. */
export function eligibleWhere(campaign: {
  id: string
  service: string
  businessType: string | null
  channels: string[]
}): Prisma.ProspectWhereInput {
  const since = new Date(Date.now() - RECONTACT_DAYS * DAY)
  const reach: Prisma.ProspectWhereInput[] = []
  if (campaign.channels.includes('EMAIL')) reach.push({ email: { not: null } })
  if (campaign.channels.includes('SMS')) reach.push({ phone: { not: null } })
  return {
    status: { in: ['APPROVED', 'CONTACTED'] },
    service: campaign.service,
    ...(campaign.businessType ? { businessType: { contains: campaign.businessType, mode: 'insensitive' } } : {}),
    OR: reach.length ? reach : [{ id: '__none__' }],
    // Not in this campaign, and not messaged by any campaign in the last 90 days.
    campaignRecipients: {
      none: { OR: [{ campaignId: campaign.id }, { createdAt: { gte: since } }] },
    },
  }
}

/** Add every currently eligible lead to a running campaign. */
export async function enrollEligible(campaignId: string): Promise<number> {
  const campaign = await prisma.campaign.findUniqueOrThrow({ where: { id: campaignId } })
  const prospects = await prisma.prospect.findMany({
    where: eligibleWhere(campaign),
    select: { id: true, email: true, phone: true },
    take: 5000,
  })
  let added = 0
  for (const p of prospects) {
    if (await isSuppressed(p.email, p.phone)) continue
    try {
      await prisma.campaignRecipient.create({
        data: { campaignId, prospectId: p.id, token: newToken(), nextSendAt: new Date() },
      })
      added++
    } catch {
      // unique clash (already enrolled) — ignore
    }
  }
  return added
}

type SendResult = { channel: 'EMAIL' | 'SMS'; to: string; ok: boolean; id?: string; error?: string }

/**
 * Send one step to one recipient (or to a test address). Returns per-channel
 * results. Does not change recipient state; callers do that.
 */
export async function sendStep(opts: {
  campaign: { id: string; service: string; channels: string[] }
  step: { stepNumber: number; emailSubject: string | null; emailBody: string | null; smsBody: string | null }
  prospect: {
    name: string
    city: string | null
    businessType: string | null
    email: string | null
    phone: string | null
    hasWebsite: boolean
  }
  token: string
  title: string
}): Promise<SendResult[]> {
  const { campaign, step, prospect, token, title } = opts
  const fields = { business_name: prospect.name, city: prospect.city, business_type: prospect.businessType }
  const out: SendResult[] = []

  if (campaign.channels.includes('EMAIL') && prospect.email && step.emailSubject && step.emailBody) {
    const ready = await emailReady()
    if (!ready.ok) out.push({ channel: 'EMAIL', to: prospect.email, ok: false, error: ready.reason })
    else {
      const m = renderEmail({
        subject: step.emailSubject,
        body: step.emailBody,
        fields,
        token,
        hasWebsite: prospect.hasWebsite,
        offerTitle: title,
      })
      const r = await sendBrevoEmail({
        to: prospect.email,
        toName: prospect.name,
        subject: m.subject,
        html: m.html,
        text: m.text,
        unsubscribeUrl: unsubscribeUrl(token),
        tags: ['outreach', `campaign-${campaign.id}`],
      })
      out.push(r.ok ? { channel: 'EMAIL', to: prospect.email, ok: true, id: r.id } : { channel: 'EMAIL', to: prospect.email, ok: false, error: r.error })
    }
  }

  if (campaign.channels.includes('SMS') && prospect.phone && step.smsBody) {
    const ready = await smsReady()
    const to = prospect.phone.replace(/^\+/, '')
    if (!ready.ok) out.push({ channel: 'SMS', to, ok: false, error: ready.reason })
    else {
      try {
        const r = await sendSMS({ to, message: renderSms(step.smsBody, fields, token) })
        const ok = r.code === '1000' || r.status === 'success'
        out.push({ channel: 'SMS', to, ok, error: ok ? undefined : `mNotify ${r.code}: ${r.message}` })
      } catch (e) {
        out.push({ channel: 'SMS', to, ok: false, error: e instanceof Error ? e.message : 'SMS failed' })
      }
    }
  }
  return out
}

/**
 * Cron worker: send every due step, within sending hours and daily limits.
 * Safe to run every minute; each recipient is claimed before sending.
 */
export async function processDueOutreach(opts: { maxPerRun?: number; ignoreWindow?: boolean } = {}) {
  if (!opts.ignoreWindow && !inSendWindow()) return { sent: 0, skipped: 'outside sending hours' as const }
  const max = opts.maxPerRun ?? 15
  const now = new Date()
  const startOfDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))

  const due = await prisma.campaignRecipient.findMany({
    where: { status: 'ACTIVE', nextSendAt: { lte: now }, campaign: { status: 'RUNNING' } },
    orderBy: { nextSendAt: 'asc' },
    take: max,
    include: { campaign: { include: { steps: { orderBy: { stepNumber: 'asc' } } } }, prospect: true },
  })

  const firstTouchesToday = new Map<string, number>()
  const titles = new Map<string, string>()
  let sent = 0

  for (const r of due) {
    const c = r.campaign
    // Daily cap applies to first messages only; follow-ups always go.
    if (r.nextStep === 0) {
      if (!firstTouchesToday.has(c.id)) {
        const n = await prisma.campaignMessage.groupBy({
          by: ['recipientId'],
          where: { stepNumber: 0, sentAt: { gte: startOfDay }, status: 'SENT', recipient: { campaignId: c.id } },
        })
        firstTouchesToday.set(c.id, n.length)
      }
      if (firstTouchesToday.get(c.id)! >= c.dailyLimit) continue
    }

    // Claim: push nextSendAt forward so an overlapping run skips this row.
    const claimed = await prisma.campaignRecipient.updateMany({
      where: { id: r.id, status: 'ACTIVE', nextSendAt: r.nextSendAt },
      data: { nextSendAt: new Date(now.getTime() + 60 * 60 * 1000) },
    })
    if (!claimed.count) continue

    const p = r.prospect
    if (p.status === 'DO_NOT_CONTACT' || (await isSuppressed(p.email, p.phone))) {
      await prisma.campaignRecipient.update({ where: { id: r.id }, data: { status: 'UNSUBSCRIBED', nextSendAt: null } })
      continue
    }
    if (p.status === 'CONVERTED' || p.status === 'INTERESTED') {
      await prisma.campaignRecipient.update({ where: { id: r.id }, data: { status: 'COMPLETED', nextSendAt: null } })
      continue
    }

    const step = c.steps.find((s) => s.stepNumber === r.nextStep)
    if (!step) {
      await prisma.campaignRecipient.update({ where: { id: r.id }, data: { status: 'COMPLETED', nextSendAt: null } })
      continue
    }
    if (!titles.has(c.service)) titles.set(c.service, await offerTitle(c.service))

    const results = await sendStep({ campaign: c, step, prospect: p, token: r.token, title: titles.get(c.service)! })
    if (results.length) {
      await prisma.campaignMessage.createMany({
        data: results.map((x) => ({
          recipientId: r.id,
          stepNumber: step.stepNumber,
          channel: x.channel,
          to: x.to,
          status: x.ok ? 'SENT' : 'FAILED',
          providerId: x.id ?? null,
          error: x.error ?? null,
        })),
      })
    }
    const anyOk = results.some((x) => x.ok)
    const next = c.steps.find((s) => s.stepNumber === step.stepNumber + 1)

    if (!anyOk) {
      // A config problem (e.g. no API key) should not burn the lead: retry in an hour.
      // A lead with no usable channel at all is marked failed.
      const configIssue = results.some((x) => /not set|not configured/i.test(x.error ?? ''))
      await prisma.campaignRecipient.update({
        where: { id: r.id },
        data: configIssue ? {} : { status: 'FAILED', nextSendAt: null },
      })
      continue
    }

    sent++
    if (r.nextStep === 0) firstTouchesToday.set(c.id, (firstTouchesToday.get(c.id) ?? 0) + 1)
    await prisma.$transaction([
      prisma.campaignRecipient.update({
        where: { id: r.id },
        data: next
          ? { nextStep: next.stepNumber, lastSentAt: now, nextSendAt: new Date(now.getTime() + next.delayDays * DAY) }
          : { nextStep: step.stepNumber + 1, lastSentAt: now, status: 'COMPLETED', nextSendAt: null },
      }),
      prisma.prospect.updateMany({ where: { id: p.id, status: 'APPROVED' }, data: { status: 'CONTACTED' } }),
    ])
  }

  // Close campaigns with nobody left in the sequence.
  const running = await prisma.campaign.findMany({ where: { status: 'RUNNING' }, select: { id: true } })
  for (const c of running) {
    const left = await prisma.campaignRecipient.count({ where: { campaignId: c.id, status: 'ACTIVE' } })
    const total = await prisma.campaignRecipient.count({ where: { campaignId: c.id } })
    if (total > 0 && left === 0) await prisma.campaign.update({ where: { id: c.id }, data: { status: 'COMPLETED' } })
  }
  return { sent }
}

export type ResponseAction = 'interested' | 'callback' | 'not_now' | 'unsubscribe'

/** Record what a lead chose on the response page (or a one-click unsubscribe). */
export async function recordResponse(token: string, action: ResponseAction, note?: string) {
  const r = await prisma.campaignRecipient.findUnique({
    where: { token },
    include: { prospect: true, campaign: true },
  })
  if (!r) return null
  const now = new Date()
  const p = r.prospect

  if (action === 'unsubscribe') {
    await suppress({ email: p.email, phone: p.phone, reason: 'unsubscribed', source: 'outreach link' })
    await prisma.$transaction([
      prisma.prospect.update({ where: { id: p.id }, data: { status: 'DO_NOT_CONTACT' } }),
      prisma.campaignRecipient.updateMany({
        where: { prospectId: p.id, status: 'ACTIVE' },
        data: { status: 'UNSUBSCRIBED', nextSendAt: null },
      }),
      prisma.campaignRecipient.update({
        where: { id: r.id },
        data: { status: 'UNSUBSCRIBED', response: 'UNSUBSCRIBE', respondedAt: now, nextSendAt: null },
      }),
    ])
    return { prospect: p, campaign: r.campaign }
  }

  if (action === 'not_now') {
    await prisma.campaignRecipient.update({
      where: { id: r.id },
      data: { status: 'NOT_NOW', response: 'NOT_NOW', respondedAt: now, nextSendAt: null, responseNote: note || null },
    })
    return { prospect: p, campaign: r.campaign }
  }

  // interested / callback
  await prisma.$transaction([
    prisma.campaignRecipient.update({
      where: { id: r.id },
      data: {
        status: 'INTERESTED',
        response: action === 'callback' ? 'CALLBACK' : 'INTERESTED',
        respondedAt: now,
        nextSendAt: null,
        responseNote: note || null,
      },
    }),
    prisma.campaignRecipient.updateMany({
      where: { prospectId: p.id, status: 'ACTIVE', id: { not: r.id } },
      data: { status: 'COMPLETED', nextSendAt: null },
    }),
    prisma.prospect.updateMany({
      where: { id: p.id, status: { notIn: ['DO_NOT_CONTACT', 'CONVERTED'] } },
      data: { status: 'INTERESTED' },
    }),
  ])

  // Tell the team straight away.
  const c = outreachConfig()
  const what = action === 'callback' ? 'asked for a call back' : 'is interested'
  try {
    await sendEmail({
      to: c.notifyEmail,
      subject: `New interested lead: ${p.name}`,
      html: `<p><strong>${escapeHtml(p.name)}</strong> ${what} (campaign: ${escapeHtml(r.campaign.name)}).</p>
<p>Phone: ${escapeHtml(p.phone ?? '—')}<br>Email: ${escapeHtml(p.email ?? '—')}<br>Town: ${escapeHtml(p.city ?? '—')}</p>
${note ? `<p>Their note: ${escapeHtml(note)}</p>` : ''}
<p><a href="${c.siteUrl}/admin/leads?status=INTERESTED">Open the lead board</a></p>`,
    })
  } catch (e) {
    console.error('[outreach] notify failed', e)
  }
  return { prospect: p, campaign: r.campaign }
}

function escapeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
