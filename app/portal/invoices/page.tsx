'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Eye, FileText, Loader2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { day, invoiceStatus, money } from '@/lib/invoices/portal-status'

interface PortalInvoice {
  id: string
  invoiceNumber: string
  total: string
  amountPaid: string
  currency: string
  status: 'SENT' | 'PAID' | 'OVERDUE' | 'CANCELLED' | 'DRAFT'
  dueDate: string | null
  paidAt: string | null
  createdAt: string
  dueNow: number
  project: { name: string } | null
  items: { description: string }[]
  installments: { number: number }[]
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<PortalInvoice[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/invoices')
      .then((r) => (r.ok ? r.json() : { invoices: [] }))
      .then((d) => setInvoices((d.invoices || []).filter((i: PortalInvoice) => i.status !== 'DRAFT')))
      .finally(() => setLoading(false))
  }, [])

  const open = invoices.filter((i) => i.status === 'SENT' || i.status === 'OVERDUE')
  const outstanding = open.reduce((s, i) => s + Number(i.total) - Number(i.amountPaid), 0)
  const dueNow = open.reduce((s, i) => s + (i.dueNow || 0), 0)
  const totalPaid = invoices.reduce((s, i) => s + Number(i.amountPaid), 0)

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Invoices</h1>
        <p className="mt-1 text-muted-foreground">View your invoices and pay by mobile money or card</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Due now</CardDescription>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${dueNow > 0 ? 'text-amber-500' : ''}`}>{money(dueNow)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total outstanding</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{money(outstanding)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total paid</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{money(totalPaid)}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All invoices</CardTitle>
        </CardHeader>
        <CardContent>
          {invoices.length === 0 ? (
            <div className="flex flex-col items-center py-12 text-center">
              <FileText className="mb-3 h-10 w-10 text-muted-foreground" />
              <p className="text-muted-foreground">You have no invoices yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left text-sm text-muted-foreground">
                    <th className="pb-3 font-medium">Invoice</th>
                    <th className="pb-3 font-medium">For</th>
                    <th className="pb-3 font-medium">Amount</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium">Due</th>
                    <th className="pb-3 font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv) => {
                    const st = invoiceStatus(inv)
                    const canPay = (inv.status === 'SENT' || inv.status === 'OVERDUE') && inv.dueNow > 0
                    return (
                      <tr key={inv.id} className="border-b last:border-0">
                        <td className="py-4 font-medium">{inv.invoiceNumber}</td>
                        <td className="py-4 text-sm text-muted-foreground">
                          {inv.project?.name || inv.items.map((i) => i.description).join(', ')}
                          {inv.installments.length > 0 && <span className="block text-xs">{inv.installments.length} instalments</span>}
                        </td>
                        <td className="py-4 font-medium">
                          {money(inv.total)}
                          {Number(inv.amountPaid) > 0 && inv.status !== 'PAID' && (
                            <span className="block text-xs font-normal text-muted-foreground">{money(inv.amountPaid)} paid</span>
                          )}
                        </td>
                        <td className="py-4">
                          <Badge className={st.className}>{st.label}</Badge>
                        </td>
                        <td className="py-4 text-sm text-muted-foreground">
                          {inv.status === 'PAID' ? (inv.paidAt ? `Paid ${day(inv.paidAt)}` : 'Paid') : inv.dueDate ? day(inv.dueDate) : '—'}
                        </td>
                        <td className="py-4">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="sm" asChild>
                              <Link href={`/portal/invoices/${inv.id}`} aria-label="View invoice">
                                <Eye className="h-4 w-4" />
                              </Link>
                            </Button>
                            {canPay && (
                              <Button size="sm" asChild>
                                <Link href={`/portal/invoices/${inv.id}/pay`}>Pay {money(inv.dueNow)}</Link>
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
