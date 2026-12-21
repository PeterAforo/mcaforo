/**
 * Pure helpers for the invoice workflow: money rounding, billing cycles,
 * instalment splits and invoice numbering. No side effects except
 * nextInvoiceNumber, which reads existing numbers.
 */
import { addDays, addMonths } from 'date-fns'
import type { Prisma, PrismaClient, RecurrenceCycle } from '@prisma/client'

export const CYCLES: { value: RecurrenceCycle; label: string; per: string }[] = [
  { value: 'WEEKLY', label: 'Weekly', per: 'week' },
  { value: 'MONTHLY', label: 'Monthly', per: 'month' },
  { value: 'QUARTERLY', label: 'Quarterly (every 3 months)', per: 'quarter' },
  { value: 'SEMI_ANNUAL', label: 'Every 6 months', per: '6 months' },
  { value: 'YEARLY', label: 'Annually', per: 'year' },
]

export function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100
}

/** The n-th issue date (n = 0 is the start date), always counted from the start so month-ends don't drift. */
export function cycleDate(start: Date, cycle: RecurrenceCycle, n: number): Date {
  switch (cycle) {
    case 'WEEKLY':
      return addDays(start, 7 * n)
    case 'MONTHLY':
      return addMonths(start, n)
    case 'QUARTERLY':
      return addMonths(start, 3 * n)
    case 'SEMI_ANNUAL':
      return addMonths(start, 6 * n)
    case 'YEARLY':
      return addMonths(start, 12 * n)
  }
}

/** Split a total into `count` parts that add up exactly (any odd pesewa goes on the last part). */
export function splitEvenly(total: number, count: number): number[] {
  const base = Math.floor((total * 100) / count) / 100
  const parts = Array.from({ length: count }, () => base)
  parts[count - 1] = round2(total - base * (count - 1))
  return parts
}

/** UTC midnight of a "YYYY-MM-DD" string (or a Date), so reminder day maths stays stable. */
export function toDay(d: string | Date): Date {
  const date = typeof d === 'string' ? new Date(d.length === 10 ? `${d}T00:00:00Z` : d) : d
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
}

type Db = PrismaClient | Prisma.TransactionClient

/** Next INV-00001 style number (max existing + 1; instalment suffixes are ignored). */
export async function nextInvoiceNumber(db: Db): Promise<string> {
  const rows = await db.invoice.findMany({
    where: { invoiceNumber: { startsWith: 'INV-' } },
    select: { invoiceNumber: true },
  })
  let max = 0
  for (const r of rows) {
    const n = parseInt(r.invoiceNumber.split('-')[1] ?? '', 10)
    if (Number.isFinite(n) && n > max) max = n
  }
  return `INV-${String(max + 1).padStart(5, '0')}`
}

/** Shape of RecurringInvoice.templateJson for schedules created by the invoice wizard. */
export interface RecurringTemplateV2 {
  v: 2
  items: {
    description: string
    quantity: number
    unitPrice: number
    serviceId?: string | null
    planId?: string | null
    addOnId?: string | null
  }[]
  notes?: string | null
  /** true: each new invoice is emailed/SMSed to the client; false: it waits as a draft. */
  autoSend: boolean
  /** Stop after this many invoices (null = no limit). */
  maxIssues?: number | null
  /** How many invoices have been issued so far. */
  issued: number
  plan:
    | { type: 'FULL' }
    | { type: 'INSTALLMENTS'; installments: { label?: string | null; amount: number; daysAfterIssue: number }[] }
}

export function isTemplateV2(v: unknown): v is RecurringTemplateV2 {
  return !!v && typeof v === 'object' && (v as { v?: unknown }).v === 2
}
