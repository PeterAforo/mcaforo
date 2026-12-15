/**
 * Per-user channel choices for client notifications, stored in the existing
 * NotificationPreference table as rows of type "channel.email",
 * "channel.sms" and "channel.whatsapp". For these rows the `inApp` column
 * means "this channel is switched on".
 *
 * Defaults: email on, SMS on (service messages about their own project and
 * invoices), WhatsApp off until the client opts in.
 */
import { prisma } from '@/lib/db'

export type Channel = 'email' | 'sms' | 'whatsapp'
export const CHANNELS: Channel[] = ['email', 'sms', 'whatsapp']
const DEFAULTS: Record<Channel, boolean> = { email: true, sms: true, whatsapp: false }

export async function getChannels(userId: string): Promise<Record<Channel, boolean>> {
  const rows = await prisma.notificationPreference.findMany({
    where: { userId, type: { in: CHANNELS.map((c) => `channel.${c}`) } },
  })
  const out = { ...DEFAULTS }
  for (const r of rows) out[r.type.replace('channel.', '') as Channel] = r.inApp
  return out
}

export async function setChannels(userId: string, patch: Partial<Record<Channel, boolean>>) {
  for (const c of CHANNELS) {
    const v = patch[c]
    if (typeof v !== 'boolean') continue
    await prisma.notificationPreference.upsert({
      where: { userId_type: { userId, type: `channel.${c}` } },
      update: { inApp: v },
      create: { userId, type: `channel.${c}`, inApp: v, email: false, push: false },
    })
  }
}
