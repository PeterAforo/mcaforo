'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Building2, Calendar, CreditCard, Loader2, Printer } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { day, invoiceStatus, money } from '@/lib/invoices/portal-status'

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
  createdAt: string
  dueNow: number
  company: { name: string; address: string | null; email: string | null; phone: string | null }
  project: { name: string } | null
  items: { id: string; description: string; quantity: number; unitPrice: string; total: string }[]
  installments: { id: string; number: number; label: string | null; amount: string; amountPaid: string; dueDate: string }[]
  transactions: { id: string; amount: string; status: string; paymentMethod: string | null; createdAt: string; rawPayload: { paidAt?: string | null } | null }[]
}

export default function InvoiceDetailPage() {
  const params = useParams()
  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/invoices/${params.id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setInvoice(d?.invoice ?? null))
      .finally(() => setLoading(false))
  }, [params.id])

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!invoice) {
    return (
      <div className="space-y-8">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/portal/invoices">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to invoices
          </Link>
        </Button>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Invoice not found</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const st = invoiceStatus(invoice)
  const balance = Number(invoice.total) - Number(invoice.amountPaid)
  const canPay = (invoice.status === 'SENT' || invoice.status === 'OVERDUE') && invoice.dueNow > 0
  const payments = invoice.transactions.filter((t) => t.status === 'SUCCESSFUL')

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild className="print:hidden">
            <Link href="/portal/invoices">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{invoice.invoiceNumber}</h1>
            {invoice.project && <p className="text-muted-foreground">{invoice.project.name}</p>}
          </div>
        </div>
        <div className="flex gap-2 print:hidden">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="mr-2 h-4 w-4" /> Print / save PDF
          </Button>
          {canPay && (
            <Button size="sm" asChild>
              <Link href={`/portal/invoices/${invoice.id}/pay`}>
                <CreditCard className="mr-2 h-4 w-4" /> Pay {money(invoice.dueNow)}
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Invoice details</CardTitle>
                <Badge className={st.className}>{st.label}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Issued</p>
                    <p className="font-medium">{day(invoice.createdAt)}</p>
                  </div>
                </div>
                {invoice.status !== 'PAID' && invoice.dueDate && (
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">{invoice.installments.length ? 'Next payment due' : 'Due'}</p>
                      <p className="font-medium">{day(invoice.dueDate)}</p>
                    </div>
                  </div>
                )}
              </div>

              <Separator />

              <table className="w-full">
                <thead>
                  <tr className="border-b text-left text-sm text-muted-foreground">
                    <th className="pb-2">Description</th>
                    <th className="pb-2 text-right">Qty</th>
                    <th className="pb-2 text-right">Unit price</th>
                    <th className="pb-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item) => (
                    <tr key={item.id} className="border-b last:border-0">
                      <td className="py-3">{item.description}</td>
                      <td className="py-3 text-right">{item.quantity}</td>
                      <td className="py-3 text-right">{money(item.unitPrice)}</td>
                      <td className="py-3 text-right font-medium">{money(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {invoice.installments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Payment plan</CardTitle>
              </CardHeader>
              <CardContent>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="pb-2">Payment</th>
                      <th className="pb-2">Due</th>
                      <th className="pb-2 text-right">Amount</th>
                      <th className="pb-2 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoice.installments.map((i) => {
                      const open = Number(i.amount) - Number(i.amountPaid)
                      return (
                        <tr key={i.id} className="border-b last:border-0">
                          <td className="py-3">{i.label || `Instalment ${i.number}`}</td>
                          <td className="py-3">{day(i.dueDate)}</td>
                          <td className="py-3 text-right">{money(i.amount)}</td>
                          <td className="py-3 text-right">
                            {open <= 0.009 ? (
                              <span className="text-emerald-500">Paid</span>
                            ) : Number(i.amountPaid) > 0 ? (
                              <span className="text-amber-500">{money(open)} left</span>
                            ) : (
                              <span className="text-muted-foreground">Due</span>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}

          {payments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Payments received</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {payments.map((t) => (
                  <div key={t.id} className="flex justify-between border-b pb-2 last:border-0">
                    <span className="text-muted-foreground">
                      {day(t.rawPayload?.paidAt || t.createdAt)} · {t.paymentMethod || 'Online'}
                    </span>
                    <span className="font-medium">{money(t.amount)}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {invoice.notes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-line text-sm text-muted-foreground">{invoice.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Bill to</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-start gap-3">
                <Building2 className="mt-0.5 h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">{invoice.company.name}</p>
                  {invoice.company.address && <p className="text-sm text-muted-foreground">{invoice.company.address}</p>}
                  {invoice.company.email && <p className="text-sm text-muted-foreground">{invoice.company.email}</p>}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{money(invoice.subtotal)}</span>
              </div>
              {Number(invoice.tax) > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax</span>
                  <span>{money(invoice.tax)}</span>
                </div>
              )}
              {Number(invoice.discount) > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Discount</span>
                  <span>− {money(invoice.discount)}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span>{money(invoice.total)}</span>
              </div>
              {Number(invoice.amountPaid) > 0 && (
                <>
                  <div className="flex justify-between text-emerald-500">
                    <span>Paid</span>
                    <span>− {money(invoice.amountPaid)}</span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>Balance</span>
                    <span>{money(Math.max(0, balance))}</span>
                  </div>
                </>
              )}
              {canPay && (
                <Button className="mt-2 w-full print:hidden" asChild>
                  <Link href={`/portal/invoices/${invoice.id}/pay`}>Pay {money(invoice.dueNow)} now</Link>
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
