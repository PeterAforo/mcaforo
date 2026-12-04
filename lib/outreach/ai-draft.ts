/**
 * Drafts a 3-message outreach sequence with OpenAI (falls back to a plain
 * template when no key is set). Links, buttons, the unsubscribe line and the
 * "why you got this" line are added automatically when sending, so the model
 * is told not to write them.
 */
import { prisma } from '@/lib/db'
import { getSecret } from '@/lib/integrations'
import { outreachConfig } from './config'

export interface DraftStep {
  emailSubject: string
  emailBody: string
  smsBody: string
}

export const DEFAULT_DELAYS = [0, 4, 10] // days after the previous message: day 0, day 4, day 14

async function offerContext(slug: string) {
  const product = await prisma.marketingProduct.findUnique({
    where: { slug },
    select: { title: true, tagline: true, description: true, features: true },
  })
  if (product) return { title: product.title, about: [product.tagline, product.description].filter(Boolean).join('. '), features: product.features }
  const service = await prisma.marketingService.findUnique({
    where: { slug },
    select: { title: true, description: true, features: true },
  })
  if (service) return { title: service.title, about: service.description, features: service.features }
  return { title: slug, about: '', features: [] as string[] }
}

export async function draftSequence(opts: {
  service: string
  businessType?: string | null
  location?: string | null
  tone?: string | null
  extra?: string | null
}): Promise<{ steps: DraftStep[]; source: 'ai' | 'template' }> {
  const offer = await offerContext(opts.service)
  const signer = outreachConfig().senderName
  const audience = opts.businessType || 'organisations'

  const key = await getSecret('OTHER', 'openai', 'apiKey')
  if (!key) return { steps: templateSteps(offer.title, audience, signer), source: 'template' }

  const system = `You write short, honest B2B outreach for McAforo, a Ghanaian software company (websites, school/hospital/church management systems, custom software). Write for owners and managers of ${audience}${opts.location ? ` in ${opts.location}` : ''}.
Rules:
- Plain, warm, professional English as used in Ghanaian business. No hype, no fake urgency, no invented statistics, prices, discounts, clients or awards.
- Personalise with the placeholders {{business_name}} and, where natural, {{city}}. No other placeholders.
- Do NOT include links, buttons, phone numbers, unsubscribe text or a postal address: those are added automatically.
- Each email: subject under 60 characters; body 60–120 words in 2–4 short paragraphs; end with a one-line soft call to action (e.g. "Tap the button below if you'd like to know more.") then sign off as "${signer}, McAforo".
- Each SMS: under 120 characters, start with "McAforo:", no link (one is added).
- Message 1 introduces the offer and one concrete benefit. Message 2 (4 days later) gives a different benefit or a short example. Message 3 (10 days later) is a brief, polite last note saying we won't follow up again.
Return JSON: {"steps":[{"emailSubject":"","emailBody":"","smsBody":""},{...},{...}]}`

  const user = `Offer: ${offer.title}
About it: ${offer.about}
Key features: ${offer.features.slice(0, 8).join('; ')}
${opts.tone ? `Tone: ${opts.tone}\n` : ''}${opts.extra ? `Extra instructions from the sender: ${opts.extra}\n` : ''}`

  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: (await getSecret('OTHER', 'openai', 'model')) || 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        temperature: 0.6,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
    })
    if (!res.ok) throw new Error(`OpenAI ${res.status}`)
    const data = await res.json()
    const parsed = JSON.parse(data.choices?.[0]?.message?.content ?? '{}')
    const steps: DraftStep[] = (parsed.steps ?? []).slice(0, 3).map((s: Partial<DraftStep>) => ({
      emailSubject: String(s.emailSubject ?? '').slice(0, 120),
      emailBody: String(s.emailBody ?? ''),
      smsBody: String(s.smsBody ?? '').slice(0, 160),
    }))
    if (steps.length !== 3 || steps.some((s) => !s.emailBody)) throw new Error('bad AI output')
    return { steps, source: 'ai' }
  } catch (e) {
    console.error('[outreach] AI draft failed, using template', e)
    return { steps: templateSteps(offer.title, audience, signer), source: 'template' }
  }
}

function templateSteps(title: string, audience: string, signer: string): DraftStep[] {
  return [
    {
      emailSubject: `${title} for {{business_name}}`,
      emailBody: `Hello {{business_name}} team,\n\nI'm reaching out from McAforo, a software company here in Ghana. We help ${audience} like yours with ${title.toLowerCase()}, so day-to-day work takes less time and customers find you more easily.\n\nIf that sounds useful, tap the button below and we'll get in touch at a time that suits you.\n\n${signer}, McAforo`,
      smsBody: `McAforo: Hello {{business_name}}, we help ${audience} with ${title.toLowerCase()}. Interested?`,
    },
    {
      emailSubject: `A quick idea for {{business_name}}`,
      emailBody: `Hello again,\n\nA short follow-up on my last note. Many ${audience} in {{city}} still handle records and enquiries by hand. ${title} puts that in one simple place your staff can use from a phone or laptop.\n\nTap the button below if you'd like a short demo.\n\n${signer}, McAforo`,
      smsBody: `McAforo: Following up for {{business_name}}. Would a short free demo of ${title.toLowerCase()} help?`,
    },
    {
      emailSubject: `Last note from McAforo`,
      emailBody: `Hello,\n\nI don't want to fill your inbox, so this is my last message about ${title.toLowerCase()}. If the timing is ever right, just tap the button below or reply to this email.\n\nWishing {{business_name}} all the best.\n\n${signer}, McAforo`,
      smsBody: `McAforo: Last note from us, {{business_name}}. Tap the link anytime if you'd like to talk.`,
    },
  ]
}
