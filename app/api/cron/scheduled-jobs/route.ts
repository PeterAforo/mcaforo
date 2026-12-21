import { NextRequest, NextResponse } from 'next/server'
import { runDueScheduledJobs } from '@/lib/cms/publish'
import { processDueOutreach } from '@/lib/outreach/engine'
import { runClientReminders } from '@/lib/client-notify/reminders'
import { runRecurringInvoices } from '@/lib/invoices/create'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Cron-triggered fallback worker.
 *
 * Intended to be hit every minute by Vercel Cron / external uptime monitor /
 * Windows Task Scheduler.
 *
 * Auth: either `?key=<CRON_SECRET>` or Authorization: Bearer <CRON_SECRET>.
 * Falls back to allowing localhost in development.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET
  const provided =
    req.nextUrl.searchParams.get('key') ??
    (req.headers.get('authorization')?.replace(/^Bearer\s+/, '') ?? '')
  const isLocal = req.headers.get('host')?.startsWith('localhost') === true
  if (secret && provided !== secret && !(isLocal && process.env.NODE_ENV === 'development')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const count = await runDueScheduledJobs()
  // Outreach campaigns piggy-back on the same every-minute cron.
  let outreach: unknown = null
  try {
    outreach = await processDueOutreach()
  } catch (err) {
    console.error('[cron] outreach failed', err)
    outreach = { error: 'failed' }
  }
  // Recurring invoices made with the invoice wizard.
  let recurringInvoices: unknown = null
  try {
    recurringInvoices = await runRecurringInvoices()
  } catch (err) {
    console.error('[cron] recurring invoices failed', err)
    recurringInvoices = { error: 'failed' }
  }
  // Client reminders/updates: every 15 minutes is plenty (each message is sent once).
  let reminders: unknown = null
  if (new Date().getUTCMinutes() % 15 === 0 || req.nextUrl.searchParams.get('reminders') === '1') {
    try {
      reminders = await runClientReminders()
    } catch (err) {
      console.error('[cron] client reminders failed', err)
      reminders = { error: 'failed' }
    }
  }
  return NextResponse.json({ processed: count, outreach, recurringInvoices, reminders, at: new Date().toISOString() })
}
