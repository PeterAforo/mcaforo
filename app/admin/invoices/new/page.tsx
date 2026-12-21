'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  CalendarClock,
  Check,
  FileText,
  Layers,
  Loader2,
  Plus,
  Repeat,
  Search,
  Send,
  SplitSquareHorizontal,
  Trash2,
  Wallet,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/components/ui/use-toast'
import { cn } from '@/lib/utils'

// ---------------------------------------------------------------------------
// Types and helpers
// ---------------------------------------------------------------------------

interface Company {
  id: string
  name: string
  email: string | null
  phone: string | null
  _count: { companyUsers: number; invoices: number }
}
interface Project {
  id: string
  name: string
  companyId: string
  status: string
}
interface Plan {
  id: string
  name: string
  priceMin: string
  priceMax: string
  productType: 'ONE_TIME' | 'RECURRING'
  billingCycle: 'MONTHLY' | 'QUARTERLY' | 'YEARLY' | null
}
interface Service {
  id: string
  name: string
  description: string | null
  plans: Plan[]
  addOns: { id: string; name: string; price: string }[]
}
interface Line {
  key: string
  description: string
  quantity: number
  unitPrice: number
  serviceId?: string | null
  planId?: string | null
  addOnId?: string | null
}
interface Inst {
  key: string
  label: string
  amount: number
  dueDate: string
  daysAfterIssue: number
}

type Basis = 'PROJECT' | 'SERVICES'
type Billing = 'ONE_TIME' | 'RECURRING'
type Cycle = 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'SEMI_ANNUAL' | 'YEARLY'
type PlanType = 'FULL' | 'INSTALLMENTS'

const CYCLES: { value: Cycle; label: string; short: string; months: number; days: number }[] = [
  { value: 'WEEKLY', label: 'Weekly', short: 'week', months: 0, days: 7 },
  { value: 'MONTHLY', label: 'Monthly', short: 'month', months: 1, days: 0 },
  { value: 'QUARTERLY', label: 'Quarterly', short: 'quarter', months: 3, days: 0 },
  { value: 'SEMI_ANNUAL', label: 'Every 6 months', short: '6 months', months: 6, days: 0 },
  { value: 'YEARLY', label: 'Annually', short: 'year', months: 12, days: 0 },
]

const STEPS = [
  { title: 'Client', icon: Building2 },
  { title: 'Project or services', icon: Briefcase },
  { title: 'One-time or recurring', icon: Repeat },
  { title: 'Payment plan', icon: Wallet },
  { title: 'Review and send', icon: Send },
]

let keySeq = 0
const newKey = () => `k${++keySeq}`

const r2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100
const money = (n: number) =>
  `GH₵ ${(Number.isFinite(n) ? n : 0).toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

function today() {
  return new Date().toLocaleDateString('en-CA')
}
function parseDay(s: string) {
  return new Date(`${s}T00:00:00Z`)
}
function fmtDay(s: string) {
  if (!s) return '—'
  return parseDay(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}
function addDays(s: string, n: number) {
  const d = parseDay(s)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
function addMonths(s: string, n: number) {
  const d = parseDay(s)
  const day = d.getUTCDate()
  d.setUTCDate(1)
  d.setUTCMonth(d.getUTCMonth() + n)
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
  d.setUTCDate(Math.min(day, last))
  return d.toISOString().slice(0, 10)
}
function cycleDate(start: string, cycle: Cycle, n: number) {
  const c = CYCLES.find((x) => x.value === cycle)!
  return c.days ? addDays(start, c.days * n) : addMonths(start, c.months * n)
}
function splitEvenly(total: number, count: number) {
  const base = Math.floor((total * 100) / count) / 100
  const parts = Array.from({ length: count }, () => base)
  parts[count - 1] = r2(total - base * (count - 1))
  return parts
}
function daysBetween(a: string, b: string) {
  return Math.round((parseDay(b).getTime() - parseDay(a).getTime()) / 86_400_000)
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function NewInvoicePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[400px] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <InvoiceWizard />
    </Suspense>
  )
}

function InvoiceWizard() {
  const router = useRouter()
  const params = useSearchParams()
  const { toast } = useToast()

  const [loading, setLoading] = useState(true)
  const [companies, setCompanies] = useState<Company[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [services, setServices] = useState<Service[]>([])

  const [step, setStep] = useState(0)
  const [maxStep, setMaxStep] = useState(0)
  const [saving, setSaving] = useState<null | 'DRAFT' | 'SEND'>(null)
  const [error, setError] = useState<string | null>(null)

  // Step 1
  const [companyId, setCompanyId] = useState('')
  const [clientSearch, setClientSearch] = useState('')
  // Step 2
  const [basis, setBasis] = useState<Basis>('PROJECT')
  const [projectId, setProjectId] = useState('')
  const [lines, setLines] = useState<Line[]>([])
  const [taxPercent, setTaxPercent] = useState(0)
  const [discount, setDiscount] = useState(0)
  // Step 3
  const [billing, setBilling] = useState<Billing>('ONE_TIME')
  const [cycle, setCycle] = useState<Cycle>('MONTHLY')
  const [startDate, setStartDate] = useState(today())
  const [endType, setEndType] = useState<'NEVER' | 'AFTER' | 'ON'>('NEVER')
  const [endCount, setEndCount] = useState(12)
  const [endDate, setEndDate] = useState(addMonths(today(), 12))
  const [autoSend, setAutoSend] = useState(true)
  const [scheduleName, setScheduleName] = useState('')
  // Step 4
  const [planType, setPlanType] = useState<PlanType>('FULL')
  const [dueDate, setDueDate] = useState(addDays(today(), 14))
  const [dueDays, setDueDays] = useState(14)
  const [instCount, setInstCount] = useState(2)
  const [depositPct, setDepositPct] = useState(0)
  const [instGap, setInstGap] = useState<'WEEK' | 'TWO_WEEKS' | 'MONTH'>('MONTH')
  const [firstInstDate, setFirstInstDate] = useState(today())
  const [insts, setInsts] = useState<Inst[]>([])
  // Step 5
  const [notes, setNotes] = useState('')
  const [lateFee, setLateFee] = useState(0)

  useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch('/api/admin/invoices/options')
        if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Could not load clients')
        const data = await res.json()
        setCompanies(data.companies || [])
        setProjects(data.projects || [])
        setServices(data.services || [])
        // Optional pre-fill: /admin/invoices/new?companyId=…&projectId=…&billing=recurring
        const qc = params.get('companyId')
        const qp = params.get('projectId')
        const proj = qp ? (data.projects as Project[]).find((p) => p.id === qp) : undefined
        if (proj) {
          setCompanyId(proj.companyId)
          setBasis('PROJECT')
          setProjectId(proj.id)
          setLines([{ key: newKey(), description: proj.name, quantity: 1, unitPrice: 0 }])
        } else if (qc && (data.companies as Company[]).some((c) => c.id === qc)) {
          setCompanyId(qc)
        }
        if (params.get('billing') === 'recurring') setBilling('RECURRING')
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Could not load clients')
      } finally {
        setLoading(false)
      }
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const company = companies.find((c) => c.id === companyId) || null
  const clientProjects = projects.filter((p) => p.companyId === companyId)
  const project = projects.find((p) => p.id === projectId) || null

  const subtotal = r2(lines.reduce((s, l) => s + l.quantity * l.unitPrice, 0))
  const tax = r2((subtotal * taxPercent) / 100)
  const total = r2(subtotal + tax - discount)
  const instSum = r2(insts.reduce((s, i) => s + (Number(i.amount) || 0), 0))
  const cycleInfo = CYCLES.find((c) => c.value === cycle)!

  const forLabel =
    basis === 'PROJECT'
      ? project?.name || 'Project'
      : lines
          .filter((l) => l.serviceId && !l.addOnId)
          .map((l) => services.find((s) => s.id === l.serviceId)?.name)
          .filter(Boolean)
          .join(', ') || 'Services'

  // Default the recurring schedule name from the client and what is billed.
  useEffect(() => {
    if (billing === 'RECURRING' && !scheduleName && company) setScheduleName(`${company.name} – ${forLabel}`)
  }, [billing, company, forLabel, scheduleName])

  // ---- line items ----------------------------------------------------------
  const updateLine = (key: string, patch: Partial<Line>) =>
    setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l)))
  const removeLine = (key: string) => setLines((ls) => ls.filter((l) => l.key !== key))
  const addCustomLine = () => setLines((ls) => [...ls, { key: newKey(), description: '', quantity: 1, unitPrice: 0 }])

  const selectedServiceIds = new Set(lines.filter((l) => l.serviceId && !l.addOnId).map((l) => l.serviceId!))
  const toggleService = (svc: Service) => {
    if (selectedServiceIds.has(svc.id)) {
      setLines((ls) => ls.filter((l) => l.serviceId !== svc.id))
      return
    }
    const plan = svc.plans[0]
    setLines((ls) => [
      ...ls.filter((l) => l.description.trim() || l.unitPrice > 0),
      {
        key: newKey(),
        description: plan ? `${svc.name} – ${plan.name}` : svc.name,
        quantity: 1,
        unitPrice: plan ? Number(plan.priceMin) : 0,
        serviceId: svc.id,
        planId: plan?.id ?? null,
      },
    ])
    // A recurring plan suggests a recurring invoice.
    if (plan?.productType === 'RECURRING' && plan.billingCycle) {
      setBilling('RECURRING')
      setCycle(plan.billingCycle)
    }
  }
  const choosePlan = (line: Line, planId: string) => {
    const svc = services.find((s) => s.id === line.serviceId)
    const plan = svc?.plans.find((p) => p.id === planId)
    if (!svc) return
    updateLine(line.key, {
      planId: plan?.id ?? null,
      description: plan ? `${svc.name} – ${plan.name}` : svc.name,
      unitPrice: plan ? Number(plan.priceMin) : line.unitPrice,
    })
  }
  const addAddOn = (svc: Service, addOnId: string) => {
    const a = svc.addOns.find((x) => x.id === addOnId)
    if (!a) return
    setLines((ls) => [
      ...ls,
      { key: newKey(), description: `${svc.name} – ${a.name}`, quantity: 1, unitPrice: Number(a.price), serviceId: svc.id, addOnId: a.id },
    ])
  }

  const chooseProject = (p: Project) => {
    setProjectId(p.id)
    setLines((ls) => {
      const meaningful = ls.filter((l) => l.description.trim() || l.unitPrice > 0)
      if (meaningful.length === 0) return [{ key: newKey(), description: p.name, quantity: 1, unitPrice: 0 }]
      // Rename a lone line that still carries the previous project's name.
      if (meaningful.length === 1 && project && meaningful[0].description === project.name)
        return [{ ...meaningful[0], description: p.name }]
      return ls
    })
  }

  const chooseCompany = (id: string) => {
    if (id !== companyId) {
      setProjectId('')
      setLines([])
      setScheduleName('')
    }
    setCompanyId(id)
  }

  // ---- instalments ---------------------------------------------------------
  const generateInsts = (count = instCount, deposit = depositPct, gap = instGap, first = firstInstDate) => {
    if (count < 2 || total <= 0) {
      setInsts([])
      return
    }
    let amounts: number[]
    if (deposit > 0 && deposit < 100) {
      const dep = r2((total * deposit) / 100)
      amounts = [dep, ...splitEvenly(r2(total - dep), count - 1)]
    } else {
      amounts = splitEvenly(total, count)
    }
    const stepDays = gap === 'WEEK' ? 7 : gap === 'TWO_WEEKS' ? 14 : 0
    const baseDays = billing === 'RECURRING' ? 0 : daysBetween(startDate, first)
    setInsts(
      amounts.map((amount, i) => {
        const due = stepDays ? addDays(first, stepDays * i) : addMonths(first, i)
        const offset = stepDays ? stepDays * i : daysBetween(first, addMonths(first, i))
        return {
          key: newKey(),
          label: deposit > 0 && i === 0 ? 'Deposit' : `Instalment ${i + 1}`,
          amount,
          dueDate: due,
          daysAfterIssue: Math.max(0, baseDays + offset),
        }
      })
    )
  }
  const updateInst = (key: string, patch: Partial<Inst>) =>
    setInsts((xs) => xs.map((x) => (x.key === key ? { ...x, ...patch } : x)))

  // Rebuild the plan when the total changes and the plan no longer matches it.
  useEffect(() => {
    if (planType === 'INSTALLMENTS' && insts.length > 0 && Math.abs(instSum - total) > 0.009) generateInsts()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total])

  // ---- step validation -----------------------------------------------------
  const stepError = (i: number): string | null => {
    if (i === 0) return companyId ? null : 'Choose a client to continue.'
    if (i === 1) {
      if (basis === 'PROJECT' && !projectId) return 'Choose the project this invoice is for.'
      if (basis === 'SERVICES' && selectedServiceIds.size === 0 && lines.length === 0) return 'Pick at least one service.'
      if (lines.length === 0) return 'Add at least one line.'
      if (lines.some((l) => !l.description.trim())) return 'Every line needs a description.'
      if (lines.some((l) => !(l.quantity >= 1))) return 'Quantities must be 1 or more.'
      if (total <= 0) return 'The total must be more than zero.'
      return null
    }
    if (i === 2) {
      if (billing === 'ONE_TIME') return null
      if (!scheduleName.trim()) return 'Give this recurring invoice a name.'
      if (!startDate) return 'Choose when the first invoice goes out.'
      if (endType === 'AFTER' && !(endCount >= 1)) return 'How many invoices should be sent?'
      if (endType === 'ON' && (!endDate || endDate < startDate)) return 'The end date must be after the first invoice.'
      return null
    }
    if (i === 3) {
      if (planType === 'FULL') return billing === 'ONE_TIME' && !dueDate ? 'Choose a due date.' : null
      if (insts.length < 2) return 'Set up at least 2 instalments.'
      if (insts.some((x) => !(Number(x.amount) > 0))) return 'Every instalment needs an amount.'
      if (billing === 'ONE_TIME' && insts.some((x) => !x.dueDate)) return 'Every instalment needs a due date.'
      if (Math.abs(instSum - total) > 0.009)
        return `Instalments add up to ${money(instSum)}, which is ${instSum > total ? 'more' : 'less'} than the total of ${money(total)}.`
      return null
    }
    return null
  }

  const goTo = (i: number) => {
    for (let s = 0; s < i; s++) {
      const e = stepError(s)
      if (e) {
        setStep(s)
        toast({ title: e, variant: 'destructive' })
        return
      }
    }
    if (i === 3 && planType === 'INSTALLMENTS' && insts.length === 0) generateInsts()
    setStep(i)
    setMaxStep((m) => Math.max(m, i))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // ---- submit --------------------------------------------------------------
  const startsNow = billing === 'RECURRING' && startDate <= today()

  const submit = async (action: 'DRAFT' | 'SEND') => {
    for (let s = 0; s < 4; s++) {
      const e = stepError(s)
      if (e) {
        setStep(s)
        toast({ title: e, variant: 'destructive' })
        return
      }
    }
    setSaving(action)
    try {
      const res = await fetch('/api/admin/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyId,
          basis,
          projectId: basis === 'PROJECT' ? projectId : null,
          items: lines.map((l) => ({
            description: l.description.trim(),
            quantity: l.quantity,
            unitPrice: l.unitPrice,
            serviceId: l.serviceId ?? null,
            planId: l.planId ?? null,
            addOnId: l.addOnId ?? null,
          })),
          taxPercent,
          discount,
          notes: notes.trim() || null,
          lateFeePercent: lateFee > 0 ? lateFee : null,
          billing,
          recurrence:
            billing === 'RECURRING'
              ? {
                  name: scheduleName.trim(),
                  cycle,
                  startDate,
                  endType,
                  endCount: endType === 'AFTER' ? endCount : null,
                  endDate: endType === 'ON' ? endDate : null,
                  dueDays,
                  autoSend,
                }
              : null,
          plan:
            planType === 'FULL'
              ? { type: 'FULL', dueDate: billing === 'ONE_TIME' ? dueDate : null }
              : {
                  type: 'INSTALLMENTS',
                  installments: insts.map((x) => ({
                    label: x.label.trim() || null,
                    amount: Number(x.amount),
                    dueDate: billing === 'ONE_TIME' ? x.dueDate : null,
                    daysAfterIssue: billing === 'RECURRING' ? x.daysAfterIssue : null,
                  })),
                },
          action,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to create invoice')
      if (data.invoice) {
        toast({
          title:
            action === 'SEND'
              ? `Invoice ${data.invoice.invoiceNumber} created and sent`
              : `Invoice ${data.invoice.invoiceNumber} saved as a draft`,
          description: billing === 'RECURRING' ? `Next invoice on ${fmtDay(cycleDate(startDate, cycle, 1))}.` : undefined,
        })
        router.push(`/admin/invoices/${data.invoice.id}`)
      } else {
        toast({ title: 'Recurring invoice scheduled', description: `The first invoice goes out on ${fmtDay(startDate)}.` })
        router.push('/admin/invoices/recurring')
      }
    } catch (e) {
      setSaving(null)
      toast({ title: 'Could not create the invoice', description: e instanceof Error ? e.message : 'Please try again', variant: 'destructive' })
    }
  }

  // ---------------------------------------------------------------------------
  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  const filteredCompanies = companies.filter((c) =>
    [c.name, c.email, c.phone].filter(Boolean).join(' ').toLowerCase().includes(clientSearch.toLowerCase())
  )
  const currentError = stepError(step)

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/admin/invoices">
            <ArrowLeft className="mr-1 h-4 w-4" /> Invoices
          </Link>
        </Button>
      </div>

      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-gold">New invoice</p>
        <h1 className="mt-1 text-3xl text-foreground">Create an invoice</h1>
        <p className="mt-1 text-sm text-muted-foreground">Five short steps. Amounts are in Ghana cedis (GH₵).</p>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
        </div>
      )}

      {/* Stepper */}
      <ol className="grid grid-cols-5 gap-2">
        {STEPS.map((s, i) => {
          const Icon = s.icon
          const done = i < step || (i <= maxStep && i !== step && !stepError(i))
          const active = i === step
          return (
            <li key={s.title}>
              <button
                type="button"
                onClick={() => (i <= maxStep ? goTo(i) : undefined)}
                disabled={i > maxStep}
                className={cn(
                  'flex w-full items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs transition-colors',
                  active && 'border-gold/60 bg-card shadow-sm',
                  !active && i <= maxStep && 'border-border bg-card hover:border-gold/40',
                  i > maxStep && 'cursor-default border-dashed border-border bg-transparent text-muted-foreground'
                )}
              >
                <span
                  className={cn(
                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold',
                    active ? 'bg-primary text-primary-foreground' : done ? 'bg-gold/15 text-gold' : 'bg-muted text-muted-foreground'
                  )}
                >
                  {done && !active ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                </span>
                <span className="hidden min-w-0 sm:block">
                  <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">Step {i + 1}</span>
                  <span className={cn('block truncate font-medium', active ? 'text-foreground' : '')}>{s.title}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          {/* ---------------------------------------------------------------- 1 */}
          {step === 0 && (
            <div className="space-y-5">
              <StepHeading n={1} title="Who is this invoice for?" hint="Pick the client. Invoices are emailed to their portal users." />
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                  placeholder="Search by name, email or phone"
                  className="pl-10"
                />
              </div>
              <div className="grid max-h-[440px] gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {filteredCompanies.map((c) => (
                  <ChoiceCard key={c.id} selected={c.id === companyId} onClick={() => chooseCompany(c.id)}>
                    <p className="font-medium text-foreground">{c.name}</p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{[c.email, c.phone].filter(Boolean).join(' · ') || 'No contact details'}</p>
                    <p className="mt-1.5 text-[11px] text-muted-foreground">
                      {c._count.invoices} invoice{c._count.invoices === 1 ? '' : 's'} ·{' '}
                      {c._count.companyUsers ? `${c._count.companyUsers} portal user${c._count.companyUsers === 1 ? '' : 's'}` : 'no portal users'}
                    </p>
                  </ChoiceCard>
                ))}
                {filteredCompanies.length === 0 && (
                  <p className="col-span-full py-8 text-center text-sm text-muted-foreground">No clients match “{clientSearch}”.</p>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                New client?{' '}
                <Link href="/admin/companies" target="_blank" className="font-medium text-foreground underline underline-offset-2">
                  Add them under Clients
                </Link>{' '}
                , then come back and refresh.
              </p>
            </div>
          )}

          {/* ---------------------------------------------------------------- 2 */}
          {step === 1 && (
            <div className="space-y-6">
              <StepHeading n={2} title="What are you billing for?" hint={`For ${company?.name}. Link it to a project, or pick one or more services.`} />
              <div className="grid gap-3 sm:grid-cols-2">
                <ChoiceCard selected={basis === 'PROJECT'} onClick={() => setBasis('PROJECT')} icon={Briefcase}>
                  <p className="font-medium text-foreground">A project</p>
                  <p className="text-xs text-muted-foreground">A website, school or hospital system build, etc.</p>
                </ChoiceCard>
                <ChoiceCard selected={basis === 'SERVICES'} onClick={() => setBasis('SERVICES')} icon={Layers}>
                  <p className="font-medium text-foreground">Services</p>
                  <p className="text-xs text-muted-foreground">Hosting, support, licences, maintenance…</p>
                </ChoiceCard>
              </div>

              {basis === 'PROJECT' && (
                <div className="space-y-2">
                  <Label>Project</Label>
                  {clientProjects.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-border px-4 py-5 text-sm text-muted-foreground">
                      {company?.name} has no projects yet.{' '}
                      <Link href="/admin/projects" target="_blank" className="font-medium text-foreground underline underline-offset-2">
                        Create one under Projects
                      </Link>{' '}
                      or bill for services instead.
                    </div>
                  ) : (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {clientProjects.map((p) => (
                        <ChoiceCard key={p.id} selected={p.id === projectId} onClick={() => chooseProject(p)} compact>
                          <p className="font-medium text-foreground">{p.name}</p>
                          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{p.status.replace(/_/g, ' ').toLowerCase()}</p>
                        </ChoiceCard>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {basis === 'SERVICES' && (
                <div className="space-y-2">
                  <Label>Services</Label>
                  {services.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-border px-4 py-5 text-sm text-muted-foreground">
                      No active services yet.{' '}
                      <Link href="/admin/services" target="_blank" className="font-medium text-foreground underline underline-offset-2">
                        Add them under Services
                      </Link>
                      , or add custom lines below.
                    </div>
                  ) : (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {services.map((s) => {
                        const from = s.plans.length ? Math.min(...s.plans.map((p) => Number(p.priceMin))) : null
                        return (
                          <ChoiceCard key={s.id} selected={selectedServiceIds.has(s.id)} onClick={() => toggleService(s)} compact checkbox>
                            <p className="font-medium text-foreground">{s.name}</p>
                            <p className="text-[11px] text-muted-foreground">
                              {from != null ? `From ${money(from)}` : 'Custom price'}
                              {s.plans.length > 1 ? ` · ${s.plans.length} plans` : ''}
                            </p>
                          </ChoiceCard>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Line items */}
              <div className="space-y-3 border-t border-border pt-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">Invoice lines</h3>
                    <p className="text-xs text-muted-foreground">Edit descriptions and prices as needed.</p>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={addCustomLine}>
                    <Plus className="mr-1 h-4 w-4" /> Add line
                  </Button>
                </div>

                {lines.length === 0 && (
                  <p className="rounded-lg border border-dashed border-border px-4 py-5 text-center text-sm text-muted-foreground">
                    {basis === 'PROJECT' ? 'Choose a project above, or add a line.' : 'Pick a service above, or add a line.'}
                  </p>
                )}

                <div className="space-y-2">
                  {lines.map((l) => {
                    const svc = l.serviceId ? services.find((s) => s.id === l.serviceId) : undefined
                    return (
                      <div key={l.key} className="rounded-xl border border-border bg-background/60 p-3">
                        <div className="grid gap-2 sm:grid-cols-[1fr_70px_130px_auto] sm:items-end">
                          <div className="space-y-1">
                            <Label className="text-[11px] text-muted-foreground">Description</Label>
                            <Input value={l.description} onChange={(e) => updateLine(l.key, { description: e.target.value })} placeholder="What is being billed" />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[11px] text-muted-foreground">Qty</Label>
                            <Input
                              type="number"
                              min={1}
                              value={l.quantity}
                              onChange={(e) => updateLine(l.key, { quantity: Math.max(1, parseInt(e.target.value) || 1) })}
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[11px] text-muted-foreground">Unit price (GH₵)</Label>
                            <Input
                              type="number"
                              min={0}
                              step="0.01"
                              value={l.unitPrice || ''}
                              placeholder="0.00"
                              onChange={(e) => updateLine(l.key, { unitPrice: Math.max(0, parseFloat(e.target.value) || 0) })}
                            />
                          </div>
                          <Button type="button" variant="ghost" size="icon" onClick={() => removeLine(l.key)} aria-label="Remove line">
                            <Trash2 className="h-4 w-4 text-muted-foreground" />
                          </Button>
                        </div>
                        {svc && !l.addOnId && (svc.plans.length > 1 || svc.addOns.length > 0) && (
                          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                            {svc.plans.length > 1 && (
                              <select
                                className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                                value={l.planId ?? ''}
                                onChange={(e) => choosePlan(l, e.target.value)}
                              >
                                {svc.plans.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    {p.name} · {money(Number(p.priceMin))}
                                    {Number(p.priceMax) > Number(p.priceMin) ? ` – ${money(Number(p.priceMax))}` : ''}
                                  </option>
                                ))}
                              </select>
                            )}
                            {svc.addOns.length > 0 && (
                              <select
                                className="h-8 rounded-md border border-dashed border-input bg-background px-2 text-xs text-muted-foreground"
                                value=""
                                onChange={(e) => addAddOn(svc, e.target.value)}
                              >
                                <option value="">+ Add-on…</option>
                                {svc.addOns.map((a) => (
                                  <option key={a.id} value={a.id}>
                                    {a.name} · {money(Number(a.price))}
                                  </option>
                                ))}
                              </select>
                            )}
                          </div>
                        )}
                        <p className="mt-1.5 text-right text-xs text-muted-foreground">Line total {money(l.quantity * l.unitPrice)}</p>
                      </div>
                    )
                  })}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Tax (%)</Label>
                    <Input type="number" min={0} max={100} step="0.01" value={taxPercent || ''} placeholder="0" onChange={(e) => setTaxPercent(Math.max(0, parseFloat(e.target.value) || 0))} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Discount (GH₵)</Label>
                    <Input type="number" min={0} step="0.01" value={discount || ''} placeholder="0.00" onChange={(e) => setDiscount(Math.max(0, parseFloat(e.target.value) || 0))} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ---------------------------------------------------------------- 3 */}
          {step === 2 && (
            <div className="space-y-6">
              <StepHeading n={3} title="Is this a one-time or recurring invoice?" />
              <div className="grid gap-3 sm:grid-cols-2">
                <ChoiceCard selected={billing === 'ONE_TIME'} onClick={() => setBilling('ONE_TIME')} icon={FileText}>
                  <p className="font-medium text-foreground">One-time</p>
                  <p className="text-xs text-muted-foreground">Billed once, e.g. a website build.</p>
                </ChoiceCard>
                <ChoiceCard selected={billing === 'RECURRING'} onClick={() => setBilling('RECURRING')} icon={Repeat}>
                  <p className="font-medium text-foreground">Recurring</p>
                  <p className="text-xs text-muted-foreground">Raised automatically on a schedule, e.g. hosting or licences.</p>
                </ChoiceCard>
              </div>

              {billing === 'RECURRING' && (
                <div className="space-y-5 border-t border-border pt-5">
                  <div className="space-y-2">
                    <Label>How often?</Label>
                    <div className="flex flex-wrap gap-2">
                      {CYCLES.map((c) => (
                        <button
                          key={c.value}
                          type="button"
                          onClick={() => setCycle(c.value)}
                          className={cn(
                            'rounded-full border px-4 py-1.5 text-sm transition-colors',
                            cycle === c.value ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background hover:border-gold/50'
                          )}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {money(total)} every {cycleInfo.short}
                      {cycle === 'YEARLY' ? ` (${money(total / 12)} a month)` : ''}.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label className="text-xs">First invoice date</Label>
                      <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                      <p className="text-[11px] text-muted-foreground">{startDate <= today() ? 'Raised as soon as you finish.' : 'Raised automatically on this date.'}</p>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Name</Label>
                      <Input value={scheduleName} onChange={(e) => setScheduleName(e.target.value)} placeholder="e.g. Annual hosting – St. Mary's School" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Ends</Label>
                    <div className="grid gap-2 sm:grid-cols-3">
                      <ChoiceCard compact selected={endType === 'NEVER'} onClick={() => setEndType('NEVER')}>
                        <p className="text-sm font-medium">Until I stop it</p>
                      </ChoiceCard>
                      <ChoiceCard compact selected={endType === 'AFTER'} onClick={() => setEndType('AFTER')}>
                        <p className="text-sm font-medium">After a number of invoices</p>
                      </ChoiceCard>
                      <ChoiceCard compact selected={endType === 'ON'} onClick={() => setEndType('ON')}>
                        <p className="text-sm font-medium">On a date</p>
                      </ChoiceCard>
                    </div>
                    {endType === 'AFTER' && (
                      <div className="flex items-center gap-2 text-sm">
                        <Input type="number" min={1} className="w-24" value={endCount} onChange={(e) => setEndCount(Math.max(1, parseInt(e.target.value) || 1))} />
                        <span className="text-muted-foreground">invoices (last one on {fmtDay(cycleDate(startDate, cycle, Math.max(0, endCount - 1)))})</span>
                      </div>
                    )}
                    {endType === 'ON' && <Input type="date" className="w-48" value={endDate} onChange={(e) => setEndDate(e.target.value)} />}
                  </div>

                  <div className="flex items-start justify-between gap-4 rounded-xl border border-border bg-background/60 p-4">
                    <div>
                      <p className="text-sm font-medium text-foreground">Send each new invoice to the client automatically</p>
                      <p className="text-xs text-muted-foreground">
                        {autoSend ? 'Emailed and texted as soon as it is raised.' : 'Each invoice waits as a draft for you to check and send.'}
                      </p>
                    </div>
                    <Switch checked={autoSend} onCheckedChange={setAutoSend} />
                  </div>

                  <div className="rounded-xl bg-sand/60 p-4 text-xs text-muted-foreground">
                    <p className="mb-1.5 font-medium text-foreground">Upcoming invoices</p>
                    <ul className="space-y-1">
                      {[0, 1, 2]
                        .filter((n) => endType !== 'AFTER' || n < endCount)
                        .map((n) => cycleDate(startDate, cycle, n))
                        .filter((d) => endType !== 'ON' || d <= endDate)
                        .map((d) => (
                          <li key={d} className="flex justify-between">
                            <span>{fmtDay(d)}</span>
                            <span>{money(total)}</span>
                          </li>
                        ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ---------------------------------------------------------------- 4 */}
          {step === 3 && (
            <div className="space-y-6">
              <StepHeading
                n={4}
                title="How will the client pay?"
                hint={billing === 'RECURRING' ? `Applies to each ${cycleInfo.short}'s invoice of ${money(total)}.` : `Total ${money(total)}.`}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <ChoiceCard selected={planType === 'FULL'} onClick={() => setPlanType('FULL')} icon={Wallet}>
                  <p className="font-medium text-foreground">Full payment</p>
                  <p className="text-xs text-muted-foreground">One payment by the due date.</p>
                </ChoiceCard>
                <ChoiceCard
                  selected={planType === 'INSTALLMENTS'}
                  onClick={() => {
                    setPlanType('INSTALLMENTS')
                    if (insts.length === 0) generateInsts()
                  }}
                  icon={SplitSquareHorizontal}
                >
                  <p className="font-medium text-foreground">Instalments</p>
                  <p className="text-xs text-muted-foreground">Split into a deposit and/or several payments.</p>
                </ChoiceCard>
              </div>

              {planType === 'FULL' && billing === 'ONE_TIME' && (
                <div className="space-y-2 border-t border-border pt-5">
                  <Label className="text-xs">Due date</Label>
                  <div className="flex flex-wrap items-center gap-2">
                    <Input type="date" className="w-48" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                    {[
                      ['On receipt', 0],
                      ['7 days', 7],
                      ['14 days', 14],
                      ['30 days', 30],
                    ].map(([label, n]) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => setDueDate(addDays(today(), n as number))}
                        className={cn(
                          'rounded-full border px-3 py-1 text-xs',
                          dueDate === addDays(today(), n as number) ? 'border-gold bg-gold/10 text-foreground' : 'border-border hover:border-gold/50'
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {planType === 'FULL' && billing === 'RECURRING' && (
                <div className="flex items-center gap-2 border-t border-border pt-5 text-sm">
                  <span>Due</span>
                  <Input type="number" min={0} className="w-20" value={dueDays} onChange={(e) => setDueDays(Math.max(0, parseInt(e.target.value) || 0))} />
                  <span className="text-muted-foreground">days after each invoice is raised</span>
                </div>
              )}

              {planType === 'INSTALLMENTS' && (
                <div className="space-y-4 border-t border-border pt-5">
                  <div className="grid gap-3 sm:grid-cols-4">
                    <div className="space-y-1">
                      <Label className="text-xs">Number of payments</Label>
                      <select
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                        value={instCount}
                        onChange={(e) => {
                          const n = parseInt(e.target.value)
                          setInstCount(n)
                          generateInsts(n)
                        }}
                      >
                        {[2, 3, 4, 5, 6, 8, 10, 12].map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Deposit (% up front)</Label>
                      <select
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                        value={depositPct}
                        onChange={(e) => {
                          const n = parseInt(e.target.value)
                          setDepositPct(n)
                          generateInsts(undefined, n)
                        }}
                      >
                        <option value={0}>Equal parts</option>
                        {[20, 30, 40, 50, 60, 70].map((n) => (
                          <option key={n} value={n}>
                            {n}% deposit
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Then every</Label>
                      <select
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                        value={instGap}
                        onChange={(e) => {
                          const g = e.target.value as typeof instGap
                          setInstGap(g)
                          generateInsts(undefined, undefined, g)
                        }}
                      >
                        <option value="WEEK">Week</option>
                        <option value="TWO_WEEKS">2 weeks</option>
                        <option value="MONTH">Month</option>
                      </select>
                    </div>
                    {billing === 'ONE_TIME' && (
                      <div className="space-y-1">
                        <Label className="text-xs">First payment due</Label>
                        <Input
                          type="date"
                          value={firstInstDate}
                          onChange={(e) => {
                            setFirstInstDate(e.target.value)
                            if (e.target.value) generateInsts(undefined, undefined, undefined, e.target.value)
                          }}
                        />
                      </div>
                    )}
                  </div>

                  <div className="overflow-hidden rounded-xl border border-border">
                    <div className="grid grid-cols-[1fr_130px_150px] gap-2 bg-muted/60 px-3 py-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      <span>Payment</span>
                      <span>Amount (GH₵)</span>
                      <span>{billing === 'ONE_TIME' ? 'Due date' : 'Days after invoice'}</span>
                    </div>
                    {insts.map((x) => (
                      <div key={x.key} className="grid grid-cols-[1fr_130px_150px] items-center gap-2 border-t border-border px-3 py-2">
                        <Input value={x.label} onChange={(e) => updateInst(x.key, { label: e.target.value })} className="h-9" />
                        <Input
                          type="number"
                          min={0}
                          step="0.01"
                          className="h-9"
                          value={x.amount}
                          onChange={(e) => updateInst(x.key, { amount: parseFloat(e.target.value) || 0 })}
                        />
                        {billing === 'ONE_TIME' ? (
                          <Input type="date" className="h-9" value={x.dueDate} onChange={(e) => updateInst(x.key, { dueDate: e.target.value })} />
                        ) : (
                          <Input
                            type="number"
                            min={0}
                            className="h-9"
                            value={x.daysAfterIssue}
                            onChange={(e) => updateInst(x.key, { daysAfterIssue: Math.max(0, parseInt(e.target.value) || 0) })}
                          />
                        )}
                      </div>
                    ))}
                    <div
                      className={cn(
                        'grid grid-cols-[1fr_130px_150px] gap-2 border-t border-border px-3 py-2 text-sm font-medium',
                        Math.abs(instSum - total) > 0.009 ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50/60 text-emerald-800'
                      )}
                    >
                      <span>{Math.abs(instSum - total) > 0.009 ? `Difference ${money(total - instSum)}` : 'Adds up to the total'}</span>
                      <span>{money(instSum)}</span>
                      <span />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    The client gets one invoice showing this schedule. Reminders go out before each payment is due, and the online payment
                    link charges only what is due at the time.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ---------------------------------------------------------------- 5 */}
          {step === 4 && (
            <div className="space-y-6">
              <StepHeading n={5} title="Review and send" hint="Check everything. You can still go back to any step." />

              <div className="rounded-xl border border-border">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border p-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Bill to</p>
                    <p className="font-medium text-foreground">{company?.name}</p>
                    <p className="text-xs text-muted-foreground">{[company?.email, company?.phone].filter(Boolean).join(' · ')}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{basis === 'PROJECT' ? 'Project' : 'Services'}</p>
                    <p className="font-medium text-foreground">{forLabel}</p>
                  </div>
                </div>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-[11px] uppercase tracking-wide text-muted-foreground">
                      <th className="px-4 py-2 font-medium">Description</th>
                      <th className="px-4 py-2 text-right font-medium">Qty</th>
                      <th className="px-4 py-2 text-right font-medium">Price</th>
                      <th className="px-4 py-2 text-right font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lines.map((l) => (
                      <tr key={l.key} className="border-t border-border">
                        <td className="px-4 py-2">{l.description}</td>
                        <td className="px-4 py-2 text-right">{l.quantity}</td>
                        <td className="px-4 py-2 text-right">{money(l.unitPrice)}</td>
                        <td className="px-4 py-2 text-right">{money(l.quantity * l.unitPrice)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="space-y-1 border-t border-border p-4 text-sm">
                  <Row label="Subtotal" value={money(subtotal)} />
                  {tax > 0 && <Row label={`Tax (${taxPercent}%)`} value={money(tax)} />}
                  {discount > 0 && <Row label="Discount" value={`− ${money(discount)}`} />}
                  <div className="flex justify-between border-t border-border pt-2 text-base font-semibold">
                    <span>Total{billing === 'RECURRING' ? ` per ${cycleInfo.short}` : ''}</span>
                    <span>{money(total)}</span>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-sand/60 p-4 text-sm">
                  <p className="mb-1 flex items-center gap-1.5 font-medium text-foreground">
                    <CalendarClock className="h-4 w-4 text-gold" /> Billing
                  </p>
                  {billing === 'ONE_TIME' ? (
                    <p className="text-muted-foreground">One-time invoice.</p>
                  ) : (
                    <p className="text-muted-foreground">
                      {cycleInfo.label}, starting {fmtDay(startDate)}
                      {endType === 'AFTER' ? `, ${endCount} invoices` : endType === 'ON' ? `, until ${fmtDay(endDate)}` : ', until stopped'}.{' '}
                      {autoSend ? 'Each invoice is sent automatically.' : 'Each invoice waits as a draft.'}
                    </p>
                  )}
                </div>
                <div className="rounded-xl bg-sand/60 p-4 text-sm">
                  <p className="mb-1 flex items-center gap-1.5 font-medium text-foreground">
                    <Wallet className="h-4 w-4 text-gold" /> Payment plan
                  </p>
                  {planType === 'FULL' ? (
                    <p className="text-muted-foreground">
                      Full payment, due {billing === 'ONE_TIME' ? fmtDay(dueDate) : `${dueDays} days after each invoice`}.
                    </p>
                  ) : (
                    <ul className="space-y-0.5 text-muted-foreground">
                      {insts.map((x) => (
                        <li key={x.key} className="flex justify-between gap-2">
                          <span>{x.label}</span>
                          <span>
                            {money(x.amount)} · {billing === 'ONE_TIME' ? fmtDay(x.dueDate) : `day ${x.daysAfterIssue}`}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
                <div className="space-y-1">
                  <Label className="text-xs">Note to the client (optional)</Label>
                  <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Payment details, e.g. MoMo number or bank account, or a thank-you note" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Late fee % (optional)</Label>
                  <Input type="number" min={0} max={100} step="0.5" value={lateFee || ''} placeholder="0" onChange={(e) => setLateFee(Math.max(0, parseFloat(e.target.value) || 0))} />
                </div>
              </div>

              {company && company._count.companyUsers === 0 && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  {company.email
                    ? `${company.name} has no portal users, so the invoice will be emailed to ${company.email}.`
                    : `${company.name} has no portal users or email address, so sending won't reach anyone. Add a contact first, or save as a draft.`}
                </div>
              )}

              <div className="flex flex-col-reverse gap-2 border-t border-border pt-5 sm:flex-row sm:justify-end">
                <Button variant="outline" disabled={!!saving} onClick={() => submit('DRAFT')}>
                  {saving === 'DRAFT' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
                  {billing === 'RECURRING' && startsNow ? 'Create, first invoice as draft' : billing === 'RECURRING' ? 'Create schedule' : 'Save as draft'}
                </Button>
                {(billing === 'ONE_TIME' || startsNow) && (
                  <Button disabled={!!saving} onClick={() => submit('SEND')}>
                    {saving === 'SEND' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                    {billing === 'RECURRING' ? 'Create and send first invoice' : 'Create and send to client'}
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Footer navigation */}
          {step < 4 && (
            <div className="mt-8 flex items-center justify-between border-t border-border pt-5">
              <Button variant="ghost" onClick={() => goTo(step - 1)} disabled={step === 0}>
                <ArrowLeft className="mr-1 h-4 w-4" /> Back
              </Button>
              <div className="flex items-center gap-3">
                {currentError && <span className="hidden text-xs text-muted-foreground sm:inline">{currentError}</span>}
                <Button onClick={() => goTo(step + 1)} disabled={!!currentError}>
                  Continue <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
          {step === 4 && (
            <div className="mt-4">
              <Button variant="ghost" onClick={() => goTo(3)}>
                <ArrowLeft className="mr-1 h-4 w-4" /> Back
              </Button>
            </div>
          )}
        </section>

        {/* Summary */}
        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-2xl bg-[#0F1522] p-5 text-[#f5f1e8] shadow-sm">
            <p className="text-[11px] uppercase tracking-[0.18em] text-gold">Summary</p>
            <p className="mt-3 text-3xl font-semibold tracking-tight">{money(total)}</p>
            <p className="text-xs text-white/60">{billing === 'RECURRING' ? `every ${cycleInfo.short}` : 'one-time'}</p>
            <dl className="mt-5 space-y-2.5 text-sm">
              <SumRow label="Client" value={company?.name} />
              <SumRow label={basis === 'PROJECT' ? 'Project' : 'Services'} value={lines.length || projectId ? forLabel : undefined} />
              <SumRow label="Billing" value={maxStep >= 2 ? (billing === 'RECURRING' ? cycleInfo.label : 'One-time') : undefined} />
              <SumRow
                label="Payment"
                value={maxStep >= 3 ? (planType === 'FULL' ? 'Full payment' : `${insts.length} instalments`) : undefined}
              />
            </dl>
          </div>
          <p className="px-1 text-xs text-muted-foreground">
            Payments made by MoMo, bank or cash can be recorded on the invoice page. Online payments update the invoice automatically.
          </p>
        </aside>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Small presentational pieces
// ---------------------------------------------------------------------------

function StepHeading({ n, title, hint }: { n: number; title: string; hint?: string }) {
  return (
    <div>
      <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-gold">Step {n} of 5</p>
      <h2 className="mt-1 font-display text-2xl tracking-tight text-foreground">{title}</h2>
      {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
    </div>
  )
}

function ChoiceCard({
  selected,
  onClick,
  children,
  icon: Icon,
  compact,
  checkbox,
}: {
  selected: boolean
  onClick: () => void
  children: React.ReactNode
  icon?: React.ComponentType<{ className?: string }>
  compact?: boolean
  checkbox?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        'relative flex w-full items-start gap-3 rounded-xl border text-left transition-all',
        compact ? 'px-3.5 py-3' : 'p-4',
        selected ? 'border-gold bg-gold/[0.06] ring-1 ring-gold/40' : 'border-border bg-background hover:border-gold/40'
      )}
    >
      {Icon && (
        <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', selected ? 'bg-gold/15 text-gold' : 'bg-muted text-muted-foreground')}>
          <Icon className="h-4 w-4" />
        </span>
      )}
      <span className="min-w-0 flex-1">{children}</span>
      <span
        className={cn(
          'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border',
          checkbox ? 'rounded' : 'rounded-full',
          selected ? 'border-gold bg-gold text-white' : 'border-border'
        )}
      >
        {selected && <Check className="h-3 w-3" />}
      </span>
    </button>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-muted-foreground">
      <span>{label}</span>
      <span className="text-foreground">{value}</span>
    </div>
  )
}

function SumRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-white/10 pb-2 last:border-0">
      <dt className="text-white/55">{label}</dt>
      <dd className={cn('truncate text-right', value ? 'text-white' : 'text-white/30')}>{value || '—'}</dd>
    </div>
  )
}
