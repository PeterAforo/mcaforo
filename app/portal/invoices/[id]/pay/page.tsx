'use client'

import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { AlertCircle, ArrowLeft, CheckCircle, Loader2, Shield, Smartphone } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useToast } from '@/components/ui/use-toast'
import { day, money } from '@/lib/invoices/portal-status'

interface Invoice {
  id: string
  invoiceNumber: string
  total: string
  amountPaid: string
  status: string
  dueDate: string | null
  dueNow: number
  project: { name: string } | null
  installments: { number: number; label: string | null; amount: string; amountPaid: string; dueDate: string }[]
}

const TX_KEY = (id: string) => `mcaforo:pay:${id}`

export default function PayInvoicePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[400px] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <PayInvoice />
    </Suspense>
  )
}

function PayInvoice() {
  const params = useParams()
  const search = useSearchParams()
  const { toast } = useToast()
  const id = params.id as string

  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [loading, setLoading] = useState(true)
  const [starting, setStarting] = useState(false)
  const [result, setResult] = useState<null | 'checking' | 'success' | 'failed' | 'pending'>(null)
  const verifying = useRef(false)

  const load = useCallback(async () => {
    const r = await fetch(`/api/invoices/${id}`)
    setInvoice(r.ok ? (await r.json()).invoice : null)
    setLoading(false)
  }, [id])

  // Back from the checkout: confirm the payment with the gateway.
  const verify = useCallback(async () => {
    if (verifying.current) return
    verifying.current = true
    setResult('checking')
    const txRef =
      search.get('transaction_id') || search.get('txRef') || (typeof window !== 'undefined' ? sessionStorage.getItem(TX_KEY(id)) : null)
    if (!txRef) {
      setResult('pending')
      return
    }
    for (let attempt = 0; attempt < 6; attempt++) {
      try {
        const r = await fetch('/api/payments/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ transactionId: txRef, txRef }),
        })
        const d = await r.json().catch(() => ({}))
        if (d.status === 'success') {
          sessionStorage.removeItem(TX_KEY(id))
          setResult('success')
          await load()
          return
        }
        if (d.status === 'failed') {
          sessionStorage.removeItem(TX_KEY(id))
          setResult('failed')
          return
        }
      } catch {
        // network blip: try again
      }
      await new Promise((res) => setTimeout(res, 4000))
    }
    setResult('pending')
  }, [id, load, search])

  useEffect(() => {
    load()
    if (search.get('paid') === '1') verify()
  }, [load, verify, search])

  const startPayment = async () => {
    setStarting(true)
    try {
      const r = await fetch('/api/payments/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invoiceId: id }),
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok || !d.paymentLink) throw new Error(d.error || 'Could not start the payment')
      sessionStorage.setItem(TX_KEY(id), d.txRef)
      window.location.href = d.paymentLink
    } catch (e) {
      setStarting(false)
      toast({
        title: 'Payment could not start',
        description: e instanceof Error ? e.message : 'Please try again, or contact us to pay by MoMo or bank transfer.',
        variant: 'destructive',
      })
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  const back = (
    <Button variant="ghost" size="sm" asChild>
      <Link href={invoice ? `/portal/invoices/${invoice.id}` : '/portal/invoices'}>
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to invoice
      </Link>
    </Button>
  )

  if (result) {
    const views = {
      checking: { icon: <Loader2 className="mx-auto mb-4 h-12 w-12 animate-spin text-muted-foreground" />, title: 'Confirming your payment…', body: 'This usually takes a few seconds.' },
      success: { icon: <CheckCircle className="mx-auto mb-4 h-12 w-12 text-emerald-500" />, title: 'Payment received. Thank you!', body: 'A receipt is on its way to you.' },
      failed: { icon: <AlertCircle className="mx-auto mb-4 h-12 w-12 text-rose-500" />, title: 'The payment did not go through', body: 'No money was taken. You can try again.' },
      pending: { icon: <Loader2 className="mx-auto mb-4 h-12 w-12 text-amber-500" />, title: 'Your payment is still processing', body: 'Mobile money can take a minute to confirm. This invoice updates automatically once it does; check back shortly.' },
    }[result]
    return (
      <div className="space-y-8">
        {back}
        <Card>
          <CardContent className="py-12 text-center">
            {views.icon}
            <h2 className="mb-2 text-xl font-semibold">{views.title}</h2>
            <p className="text-muted-foreground">{views.body}</p>
            {invoice && result === 'success' && invoice.status !== 'PAID' && (
              <p className="mt-2 text-sm text-muted-foreground">Balance remaining: {money(Number(invoice.total) - Number(invoice.amountPaid))}</p>
            )}
            <div className="mt-6 flex justify-center gap-2">
              {result === 'failed' && <Button onClick={() => { verifying.current = false; setResult(null) }}>Try again</Button>}
              {result === 'pending' && <Button variant="outline" onClick={() => { verifying.current = false; verify() }}>Check again</Button>}
              <Button variant="outline" asChild>
                <Link href="/portal/invoices">All invoices</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!invoice || !(invoice.status === 'SENT' || invoice.status === 'OVERDUE') || invoice.dueNow <= 0) {
    return (
      <div className="space-y-8">
        {back}
        <Card>
          <CardContent className="py-12 text-center">
            <CheckCircle className="mx-auto mb-4 h-12 w-12 text-emerald-500" />
            <h2 className="mb-2 text-xl font-semibold">Nothing to pay right now</h2>
            <p className="text-muted-foreground">This invoice is paid, or it doesn&apos;t exist.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const next = invoice.installments.find((i) => Number(i.amount) - Number(i.amountPaid) > 0.009)
  const balance = Number(invoice.total) - Number(invoice.amountPaid)

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        {back}
        <div>
          <h1 className="text-2xl font-bold">Pay invoice</h1>
          <p className="text-muted-foreground">{invoice.invoiceNumber}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>How it works</CardTitle>
              <CardDescription>You&apos;ll be taken to our secure payment page (theTeller).</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p className="flex items-start gap-2">
                <Smartphone className="mt-0.5 h-4 w-4 shrink-0" /> Pay with MTN MoMo, Telecel Cash, AirtelTigo Money or a Visa/Mastercard card.
              </p>
              <p className="flex items-start gap-2">
                <Shield className="mt-0.5 h-4 w-4 shrink-0" /> We never see your card or wallet PIN. You&apos;ll come back here automatically when you&apos;re done.
              </p>
              <p>Prefer to pay by bank transfer? Reply to the invoice email and we&apos;ll send the details.</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Payment summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="font-medium">{invoice.project?.name || invoice.invoiceNumber}</p>
              {next && (
                <p className="text-sm text-muted-foreground">
                  {next.label || `Instalment ${next.number}`} of {invoice.installments.length}, due {day(next.dueDate)}
                </p>
              )}
            </div>
            <Separator />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Invoice total</span>
                <span>{money(invoice.total)}</span>
              </div>
              {Number(invoice.amountPaid) > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Already paid</span>
                  <span>− {money(invoice.amountPaid)}</span>
                </div>
              )}
              {invoice.dueNow < balance - 0.009 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Remaining later</span>
                  <span>{money(balance - invoice.dueNow)}</span>
                </div>
              )}
            </div>
            <Separator />
            <div className="flex justify-between text-lg font-bold">
              <span>Pay now</span>
              <span>{money(invoice.dueNow)}</span>
            </div>
            <Button className="w-full" size="lg" onClick={startPayment} disabled={starting}>
              {starting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Pay {money(invoice.dueNow)}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
