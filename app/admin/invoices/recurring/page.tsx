'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Calendar, Loader2, Plus, Repeat, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/components/ui/use-toast'

interface RecurringInvoice {
  id: string
  name: string
  cycle: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'SEMI_ANNUAL' | 'YEARLY'
  startDate: string
  endDate: string | null
  nextIssueDate: string
  lastIssuedAt: string | null
  isActive: boolean
  total: string
  currency: string
  templateJson: { v?: number; autoSend?: boolean; plan?: { type: string; installments?: unknown[] } } | null
  company: { id: string; name: string }
  project: { id: string; name: string } | null
  _count: { invoices: number }
}

const CYCLE_LABEL: Record<RecurringInvoice['cycle'], string> = {
  WEEKLY: 'Weekly',
  MONTHLY: 'Monthly',
  QUARTERLY: 'Quarterly',
  SEMI_ANNUAL: 'Every 6 months',
  YEARLY: 'Annually',
}

const day = (s: string) => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

export default function RecurringInvoicesPage() {
  const { toast } = useToast()
  const [items, setItems] = useState<RecurringInvoice[]>([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    const res = await fetch('/api/admin/recurring-invoices')
    if (res.ok) setItems((await res.json()).recurring || [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const del = async (id: string) => {
    if (!confirm('Delete this recurring invoice? Invoices already raised are kept.')) return
    const res = await fetch(`/api/admin/recurring-invoices/${id}`, { method: 'DELETE' })
    if (res.ok) {
      toast({ title: 'Deleted' })
      load()
    }
  }

  const toggle = async (id: string, current: boolean) => {
    const res = await fetch(`/api/admin/recurring-invoices/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !current }),
    })
    if (res.ok) {
      toast({ title: current ? 'Paused. No new invoices will be raised.' : 'Resumed' })
      load()
    }
  }

  if (loading)
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link href="/admin/invoices">
          <ArrowLeft className="mr-1 h-4 w-4" /> Invoices
        </Link>
      </Button>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-3xl font-bold">
            <Repeat className="h-7 w-7 text-gold" />
            Recurring invoices
          </h1>
          <p className="mt-1 text-muted-foreground">Invoices raised automatically on a schedule. Switch one off to pause it.</p>
        </div>
        <Button asChild>
          <Link href="/admin/invoices/new?billing=recurring">
            <Plus className="mr-2 h-4 w-4" />
            New recurring invoice
          </Link>
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Frequency</TableHead>
                <TableHead>Next invoice</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Raised</TableHead>
                <TableHead>Active</TableHead>
                <TableHead className="text-right"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((r) => {
                const managed = r.templateJson?.v === 2
                const plan = r.templateJson?.plan
                return (
                  <TableRow key={r.id}>
                    <TableCell>
                      <p className="font-medium">{r.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {managed
                          ? `${r.templateJson?.autoSend ? 'Sent automatically' : 'Raised as drafts'}${
                              plan?.type === 'INSTALLMENTS' ? ` · ${plan.installments?.length ?? 0} instalments` : ''
                            }`
                          : 'Created before the new invoice flow; not raised automatically'}
                      </p>
                    </TableCell>
                    <TableCell>
                      {r.company.name}
                      {r.project && <span className="block text-xs text-muted-foreground">{r.project.name}</span>}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{CYCLE_LABEL[r.cycle] ?? r.cycle}</Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {r.isActive ? (
                        <>
                          <Calendar className="mr-1 inline h-3 w-3" />
                          {day(r.nextIssueDate)}
                        </>
                      ) : (
                        <span className="text-muted-foreground">{r.endDate && new Date(r.nextIssueDate) > new Date(r.endDate) ? 'Finished' : 'Paused'}</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {r.currency} {Number(r.total).toLocaleString('en-GH', { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell>{r._count.invoices}</TableCell>
                    <TableCell>
                      <Switch checked={r.isActive} onCheckedChange={() => toggle(r.id, r.isActive)} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="ghost" className="text-red-600 hover:text-red-700" onClick={() => del(r.id)} aria-label="Delete">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
              {items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="py-10 text-center text-muted-foreground">
                    No recurring invoices yet.{' '}
                    <Link href="/admin/invoices/new?billing=recurring" className="font-medium text-foreground underline underline-offset-2">
                      Set one up
                    </Link>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
