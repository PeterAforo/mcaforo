'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Ban, Briefcase, CheckCircle, Loader2, Mail, MessageCircle, MessageSquare, Plus, Receipt, Repeat, Send, Trash2, Wallet } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { useToast } from '@/components/ui/use-toast'

interface InvoiceItem {
  id: string
  description: string
  quantity: number
  unitPrice: string
  total: string
}
interface Installment {
  id: string
  number: number
  label: string | null
  amount: string
  amountPaid: string
  dueDate: string
  paidAt: string | null
}
interface Txn {
  id: string
  amount: string
  status: string
  paymentMethod: string | null
  txRef: string
  createdAt: string
  rawPayload: { manual?: boolean; reference?: string | null; paidAt?: string } | null
}
interface Invoice {
  id: string
  invoiceNumber: string
  subtotal: string
  tax: string
  discount: string
  total: string
  amountPaid: string
  currency: string
  status: string
  dueDate: string | null
  paidAt: string | null
  notes: string | null
  lateFeePercent: string | null
  createdAt: string
  company: { id: string; name: string; email: string | null; phone: string | null }
  project: { id: string; name: string } | null
  recurringInvoice: { id: string; name: string; cycle: string } | null
  items: InvoiceItem[]
  installments: Installment[]
  transactions: Txn[]
}

const statusColors: Record<string, string> = {
  DRAFT: 'bg-muted text-muted-foreground',
  SENT: 'bg-gold/10 text-gold',
  PAID: 'bg-emerald-50 text-emerald-700',
  OVERDUE: 'bg-rose-50 text-rose-700',
  CANCELLED: 'bg-red-500/10 text-red-600',
}

const CYCLE_LABEL: Record<string, string> = {
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
  QUARTERLY: 'quarterly',
  SEMI_ANNUAL: 'every 6 months',
  YEARLY: 'annually',
}

const money = (n: number | string) =>
  `GH₵ ${Number(n).toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const day = (s: string) => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100

type Channels = { email: boolean; sms: boolean; whatsapp: boolean }
const DEFAULT_CHANNELS: Channels = { email: true, sms: true, whatsapp: false }
const chosen = (c: Channels) => (Object.keys(c) as (keyof Channels)[]).filter((k) => c[k])

interface ReceiptResult {
  sent: { email: string[]; sms: string[]; whatsapp: string[] }
  skipped: string[]
}

function describeReceipt(r: ReceiptResult) {
  const parts = [
    r.sent.email.length ? `email to ${r.sent.email.join(', ')}` : '',
    r.sent.sms.length ? `SMS to ${r.sent.sms.join(', ')}` : '',
    r.sent.whatsapp.length ? `WhatsApp to ${r.sent.whatsapp.join(', ')}` : '',
  ].filter(Boolean)
  return {
    ok: parts.length > 0,
    title: parts.length ? 'Receipt sent' : 'Receipt not sent',
    description: [parts.length ? `Sent by ${parts.join('; ')}.` : '', r.skipped.join(' ')].filter(Boolean).join(' '),
  }
}

function ChannelPicker({ value, onChange }: { value: Channels; onChange: (c: Channels) => void }) {
  const opts: { key: keyof Channels; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'email', label: 'Email', icon: Mail },
    { key: 'sms', label: 'SMS', icon: MessageSquare },
    { key: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
  ]
  return (
    <div className="flex flex-wrap gap-2">
      {opts.map((o) => {
        const on = value[o.key]
        const Icon = o.icon
        return (
          <button
            key={o.key}
            type="button"
            aria-pressed={on}
            onClick={() => onChange({ ...value, [o.key]: !on })}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors ${
              on ? 'border-gold bg-gold/10 text-foreground' : 'border-border text-muted-foreground hover:border-gold/50'
            }`}
          >
            <Icon className="h-4 w-4" />
            {o.label}
            {on && <CheckCircle className="h-3.5 w-3.5 text-gold" />}
          </button>
        )
      })}
    </div>
  )
}

export default function InvoiceDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<null | 'send' | 'cancel'>(null)
  const [payOpen, setPayOpen] = useState(false)
  const [pay, setPay] = useState({ amount: 0, method: 'MOMO', reference: '', paidAt: '', receipt: DEFAULT_CHANNELS })
  const [paying, setPaying] = useState(false)
  const [receiptFor, setReceiptFor] = useState<Txn | null>(null)
  const [receiptChannels, setReceiptChannels] = useState<Channels>(DEFAULT_CHANNELS)
  const [sendingReceipt, setSendingReceipt] = useState(false)

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/invoices/${params.id}`)
      if (res.ok) setInvoice((await res.json()).invoice)
    } finally {
      setLoading(false)
    }
  }, [params.id])

  useEffect(() => {
    if (params.id) load()
  }, [params.id, load])

  const patchStatus = async (status: 'SENT' | 'CANCELLED') => {
    if (!invoice) return
    setBusy(status === 'SENT' ? 'send' : 'cancel')
    try {
      const res = await fetch(`/api/invoices/${invoice.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Failed')
      toast({ title: status === 'SENT' ? 'Invoice sent to the client' : 'Invoice cancelled' })
      await load()
    } catch (e) {
      toast({ title: 'Could not update the invoice', description: e instanceof Error ? e.message : undefined, variant: 'destructive' })
    } finally {
      setBusy(null)
    }
  }

  const handleDelete = async () => {
    if (!invoice) return
    const res = await fetch(`/api/invoices/${invoice.id}`, { method: 'DELETE' })
    if (res.ok) {
      toast({ title: 'Invoice deleted' })
      router.push('/admin/invoices')
    } else {
      const err = await res.json().catch(() => ({}))
      toast({ title: 'Could not delete the invoice', description: err.error, variant: 'destructive' })
    }
  }

  const balance = invoice ? r2(Number(invoice.total) - Number(invoice.amountPaid)) : 0
  const nextInst = invoice?.installments.find((i) => Number(i.amount) - Number(i.amountPaid) > 0.009)

  const openPay = (full = false) => {
    const suggested = full || !nextInst ? balance : r2(Number(nextInst.amount) - Number(nextInst.amountPaid))
    setPay({ amount: suggested, method: 'MOMO', reference: '', paidAt: new Date().toLocaleDateString('en-CA'), receipt: DEFAULT_CHANNELS })
    setPayOpen(true)
  }

  const recordPayment = async () => {
    if (!invoice) return
    setPaying(true)
    try {
      const res = await fetch(`/api/admin/invoices/${invoice.id}/payments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: pay.amount,
          method: pay.method,
          reference: pay.reference || null,
          paidAt: pay.paidAt || null,
          receiptChannels: chosen(pay.receipt),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to record payment')
      const rec = data.receipt ? describeReceipt(data.receipt as ReceiptResult) : null
      toast({
        title: `Payment of ${money(pay.amount)} recorded`,
        description: rec ? `${rec.title}. ${rec.description}` : 'No receipt sent. You can send one from Payments received.',
      })
      setPayOpen(false)
      await load()
    } catch (e) {
      toast({ title: 'Could not record the payment', description: e instanceof Error ? e.message : undefined, variant: 'destructive' })
    } finally {
      setPaying(false)
    }
  }

  const openReceipt = (t: Txn) => {
    setReceiptChannels(DEFAULT_CHANNELS)
    setReceiptFor(t)
  }

  const sendReceipt = async () => {
    if (!invoice || !receiptFor) return
    setSendingReceipt(true)
    try {
      const res = await fetch(`/api/admin/invoices/${invoice.id}/payments/${receiptFor.id}/receipt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channels: chosen(receiptChannels) }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to send the receipt')
      const rec = describeReceipt(data as ReceiptResult)
      toast({ title: rec.title, description: rec.description, variant: rec.ok ? undefined : 'destructive' })
      if (rec.ok) setReceiptFor(null)
    } catch (e) {
      toast({ title: 'Could not send the receipt', description: e instanceof Error ? e.message : undefined, variant: 'destructive' })
    } finally {
      setSendingReceipt(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!invoice) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground">Invoice not found</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const paidTxns = invoice.transactions.filter((t) => t.status === 'SUCCESSFUL')
  const canPay = ['SENT', 'OVERDUE', 'DRAFT'].includes(invoice.status) && balance > 0
  const partPaid = Number(invoice.amountPaid) > 0 && balance > 0

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/admin/invoices">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Invoice {invoice.invoiceNumber}</h1>
            <p className="text-muted-foreground">
              {invoice.company.name}
              {invoice.project ? ` · ${invoice.project.name}` : ''}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {invoice.status === 'DRAFT' && (
            <Button onClick={() => patchStatus('SENT')} disabled={!!busy}>
              {busy === 'send' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
              Send to client
            </Button>
          )}
          {canPay && (
            <Button variant={invoice.status === 'DRAFT' ? 'outline' : 'default'} onClick={() => openPay(false)}>
              <Plus className="mr-2 h-4 w-4" /> Record payment
            </Button>
          )}
          {canPay && (
            <Button variant="outline" onClick={() => openPay(true)}>
              <CheckCircle className="mr-2 h-4 w-4" /> Mark fully paid
            </Button>
          )}
          {invoice.status !== 'CANCELLED' && invoice.status !== 'PAID' && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" disabled={!!busy}>
                  <Ban className="mr-2 h-4 w-4" /> Cancel
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Cancel this invoice?</AlertDialogTitle>
                  <AlertDialogDescription>
                    The client will no longer be reminded about it. Payments already recorded stay on record.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep it</AlertDialogCancel>
                  <AlertDialogAction onClick={() => patchStatus('CANCELLED')}>Cancel invoice</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
          {paidTxns.length === 0 && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="icon" aria-label="Delete invoice">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete invoice?</AlertDialogTitle>
                  <AlertDialogDescription>This can&apos;t be undone. The invoice is permanently deleted.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Invoice details</CardTitle>
                <Badge className={statusColors[invoice.status]}>{partPaid ? 'PART PAID' : invoice.status}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Qty</TableHead>
                    <TableHead className="text-right">Unit price</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoice.items?.length > 0 ? (
                    invoice.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.description}</TableCell>
                        <TableCell className="text-right">{item.quantity}</TableCell>
                        <TableCell className="text-right">{money(item.unitPrice)}</TableCell>
                        <TableCell className="text-right">{money(item.total)}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground">
                        No items
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>

              <div className="mt-6 space-y-2 border-t pt-4 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{money(invoice.subtotal)}</span>
                </div>
                {Number(invoice.tax) > 0 && (
                  <div className="flex justify-between">
                    <span>Tax</span>
                    <span>{money(invoice.tax)}</span>
                  </div>
                )}
                {Number(invoice.discount) > 0 && (
                  <div className="flex justify-between">
                    <span>Discount</span>
                    <span>− {money(invoice.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t pt-2 text-lg font-bold">
                  <span>Total</span>
                  <span>{money(invoice.total)}</span>
                </div>
                {Number(invoice.amountPaid) > 0 && (
                  <>
                    <div className="flex justify-between text-emerald-700">
                      <span>Paid</span>
                      <span>− {money(invoice.amountPaid)}</span>
                    </div>
                    <div className="flex justify-between font-semibold">
                      <span>Balance</span>
                      <span>{money(balance)}</span>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {invoice.installments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="h-5 w-5 text-gold" /> Payment plan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Payment</TableHead>
                      <TableHead>Due</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead className="text-right">Paid</TableHead>
                      <TableHead className="text-right">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invoice.installments.map((i) => {
                      const open = r2(Number(i.amount) - Number(i.amountPaid))
                      const overdue = open > 0 && new Date(i.dueDate).getTime() < Date.now() - 86_400_000
                      return (
                        <TableRow key={i.id}>
                          <TableCell>{i.label || `Instalment ${i.number}`}</TableCell>
                          <TableCell>{day(i.dueDate)}</TableCell>
                          <TableCell className="text-right">{money(i.amount)}</TableCell>
                          <TableCell className="text-right">{Number(i.amountPaid) > 0 ? money(i.amountPaid) : '—'}</TableCell>
                          <TableCell className="text-right">
                            {open <= 0 ? (
                              <Badge variant="success">Paid</Badge>
                            ) : overdue ? (
                              <Badge className="bg-rose-50 text-rose-700">Overdue</Badge>
                            ) : Number(i.amountPaid) > 0 ? (
                              <Badge variant="warning">Part paid</Badge>
                            ) : (
                              <Badge variant="outline">Due</Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {paidTxns.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Payments received</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Reference</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead className="w-[140px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paidTxns.map((t) => (
                      <TableRow key={t.id}>
                        <TableCell>{day(t.rawPayload?.paidAt || t.createdAt)}</TableCell>
                        <TableCell>{t.paymentMethod || (t.rawPayload?.manual ? 'Manual' : 'Online')}</TableCell>
                        <TableCell className="text-muted-foreground">{t.rawPayload?.reference || t.txRef}</TableCell>
                        <TableCell className="text-right">{money(t.amount)}</TableCell>
                        <TableCell className="text-right">
                          <Button size="sm" variant="outline" onClick={() => openReceipt(t)}>
                            <Receipt className="mr-1.5 h-4 w-4" /> Send receipt
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Client</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              <Link href={`/admin/companies/${invoice.company.id}`} className="font-medium hover:underline">
                {invoice.company.name}
              </Link>
              {invoice.company.email && <p className="text-sm text-muted-foreground">{invoice.company.email}</p>}
              {invoice.company.phone && <p className="text-sm text-muted-foreground">{invoice.company.phone}</p>}
            </CardContent>
          </Card>

          {(invoice.project || invoice.recurringInvoice) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Billed for</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {invoice.project && (
                  <Link href={`/admin/projects/${invoice.project.id}`} className="flex items-center gap-2 hover:underline">
                    <Briefcase className="h-4 w-4 text-gold" /> {invoice.project.name}
                  </Link>
                )}
                {invoice.recurringInvoice && (
                  <Link href="/admin/invoices/recurring" className="flex items-center gap-2 hover:underline">
                    <Repeat className="h-4 w-4 text-gold" /> {invoice.recurringInvoice.name} ({CYCLE_LABEL[invoice.recurringInvoice.cycle] ?? invoice.recurringInvoice.cycle})
                  </Link>
                )}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Dates</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Created</span>
                <span>{day(invoice.createdAt)}</span>
              </div>
              {invoice.dueDate && invoice.status !== 'PAID' && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{invoice.installments.length ? 'Next payment due' : 'Due date'}</span>
                  <span>{day(invoice.dueDate)}</span>
                </div>
              )}
              {invoice.paidAt && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Paid in full</span>
                  <span>{day(invoice.paidAt)}</span>
                </div>
              )}
              {invoice.lateFeePercent && Number(invoice.lateFeePercent) > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Late fee</span>
                  <span>{Number(invoice.lateFeePercent)}%</span>
                </div>
              )}
            </CardContent>
          </Card>

          {invoice.notes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-line text-sm text-muted-foreground">{invoice.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Dialog open={payOpen} onOpenChange={setPayOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Record a payment</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">
              Balance {money(balance)}
              {nextInst ? ` · next: ${nextInst.label || `Instalment ${nextInst.number}`} (${money(r2(Number(nextInst.amount) - Number(nextInst.amountPaid)))})` : ''}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Amount (GH₵)</Label>
                <Input type="number" min={0} step="0.01" value={pay.amount || ''} onChange={(e) => setPay({ ...pay, amount: parseFloat(e.target.value) || 0 })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Date received</Label>
                <Input type="date" value={pay.paidAt} onChange={(e) => setPay({ ...pay, paidAt: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Method</Label>
                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  value={pay.method}
                  onChange={(e) => setPay({ ...pay, method: e.target.value })}
                >
                  <option value="MOMO">Mobile money</option>
                  <option value="BANK">Bank transfer</option>
                  <option value="CASH">Cash</option>
                  <option value="CHEQUE">Cheque</option>
                  <option value="CARD">Card</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Reference (optional)</Label>
                <Input value={pay.reference} onChange={(e) => setPay({ ...pay, reference: e.target.value })} placeholder="MoMo / bank ref" />
              </div>
            </div>
            <div className="space-y-2 rounded-lg border border-border px-3 py-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Send the client a receipt</span>
                <Switch
                  checked={chosen(pay.receipt).length > 0}
                  onCheckedChange={(c) => setPay({ ...pay, receipt: c ? DEFAULT_CHANNELS : { email: false, sms: false, whatsapp: false } })}
                />
              </div>
              {chosen(pay.receipt).length > 0 && <ChannelPicker value={pay.receipt} onChange={(c) => setPay({ ...pay, receipt: c })} />}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPayOpen(false)}>
              Cancel
            </Button>
            <Button onClick={recordPayment} disabled={paying || !(pay.amount > 0) || pay.amount > balance + 0.009}>
              {paying && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Record {money(pay.amount || 0)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!receiptFor} onOpenChange={(o) => !o && setReceiptFor(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Send a receipt</DialogTitle>
          </DialogHeader>
          {receiptFor && (
            <div className="space-y-4 py-2">
              <p className="text-sm text-muted-foreground">
                {money(receiptFor.amount)} received {day(receiptFor.rawPayload?.paidAt || receiptFor.createdAt)} for {invoice.invoiceNumber}, to{' '}
                {invoice.company.name}.
              </p>
              <div className="space-y-2">
                <Label className="text-xs">Send by</Label>
                <ChannelPicker value={receiptChannels} onChange={setReceiptChannels} />
              </div>
              <p className="text-xs text-muted-foreground">
                Goes to the client&apos;s portal users (or the company&apos;s email and phone if it has none). WhatsApp only reaches people who
                switched it on in their portal settings.
              </p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setReceiptFor(null)}>
              Cancel
            </Button>
            <Button onClick={sendReceipt} disabled={sendingReceipt || chosen(receiptChannels).length === 0}>
              {sendingReceipt ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />} Send receipt
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
