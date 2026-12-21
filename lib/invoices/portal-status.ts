/** Client-facing status label and colours for an invoice (safe to import in client components). */
export function invoiceStatus(inv: { status: string; amountPaid: string | number }) {
  if (inv.status === 'PAID') return { label: 'Paid', className: 'bg-emerald-500/15 text-emerald-500 border-transparent' }
  if (inv.status === 'CANCELLED') return { label: 'Cancelled', className: 'bg-muted text-muted-foreground border-transparent' }
  if (inv.status === 'OVERDUE') return { label: 'Overdue', className: 'bg-rose-500/15 text-rose-500 border-transparent' }
  if (Number(inv.amountPaid) > 0) return { label: 'Part paid', className: 'bg-amber-500/15 text-amber-500 border-transparent' }
  return { label: 'Due', className: 'bg-amber-500/15 text-amber-500 border-transparent' }
}

export const money = (n: number | string) =>
  `GH₵ ${Number(n).toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export const day = (s: string) =>
  new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
