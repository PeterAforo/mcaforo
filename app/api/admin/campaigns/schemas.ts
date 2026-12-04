import { z } from 'zod'

export const StepInput = z.object({
  delayDays: z.number().int().min(0).max(30),
  emailSubject: z.string().max(150).nullable().optional(),
  emailBody: z.string().max(5000).nullable().optional(),
  smsBody: z.string().max(300).nullable().optional(),
})

export const CampaignInput = z.object({
  name: z.string().trim().min(2).max(120),
  service: z.string().trim().min(1).max(120),
  businessType: z.string().trim().max(80).nullable().optional(),
  channels: z.array(z.enum(['EMAIL', 'SMS'])).min(1),
  dailyLimit: z.number().int().min(1).max(500).default(50),
  steps: z.array(StepInput).min(1).max(3),
})

export type CampaignInputT = z.infer<typeof CampaignInput>

/** Every step must have content for every chosen channel. */
export function stepsProblem(input: Pick<CampaignInputT, 'channels' | 'steps'>): string | null {
  for (const [i, s] of input.steps.entries()) {
    if (input.channels.includes('EMAIL') && (!s.emailSubject?.trim() || !s.emailBody?.trim()))
      return `Message ${i + 1} needs an email subject and body.`
    if (input.channels.includes('SMS') && !s.smsBody?.trim()) return `Message ${i + 1} needs SMS text.`
  }
  return null
}
