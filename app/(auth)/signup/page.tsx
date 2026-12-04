'use client'

import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Loader2, Check, Eye, EyeOff, ArrowRight, ArrowLeft, Milestone, CreditCard, MessagesSquare } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { Turnstile } from '@/components/ui/turnstile'
import { cn } from '@/lib/utils'
import { AuthShell, AuthItem, authInputClass, authButtonClass, authArrowClass } from '@/components/auth/auth-shell'

const CHIPS = [
  { label: 'Track milestones', Icon: Milestone },
  { label: 'Pay invoices online', Icon: CreditCard },
  { label: 'Talk to support', Icon: MessagesSquare },
]

interface Service {
  id: string
  name: string
  description: string
  plans: Plan[]
}

interface Plan {
  id: string
  name: string
  description: string | null
  priceMin: number
  priceMax: number
  features: string[]
  billingCycle: string | null
}

function SignupForm() {
  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [services, setServices] = useState<Service[]>([])
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null)
  const [website, setWebsite] = useState('') // honeypot
  const [turnstileToken, setTurnstileToken] = useState('')
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    companyName: '',
    phone: '',
  })
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()

  // Check for pre-selected plan from URL
  useEffect(() => {
    const planId = searchParams.get('planId')
    if (planId) {
      setSelectedPlanId(planId)
    }
  }, [searchParams])

  // Fetch available services and plans
  useEffect(() => {
    async function fetchServices() {
      try {
        const res = await fetch('/api/services')
        if (res.ok) {
          const data = await res.json()
          setServices(data.services || [])
        }
      } catch (error) {
        console.error('Failed to fetch services:', error)
      }
    }
    fetchServices()
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    
    if (formData.password !== formData.confirmPassword) {
      toast({
        title: 'Passwords do not match',
        description: 'Please make sure your passwords match',
        variant: 'destructive',
      })
      return
    }

    if (!formData.companyName.trim()) {
      toast({
        title: 'Company name required',
        description: 'Please enter your company or business name',
        variant: 'destructive',
      })
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password,
          companyName: formData.companyName,
          phone: formData.phone || null,
          selectedPlanId: selectedPlanId,
          website: website || undefined,
          'cf-turnstile-response': turnstileToken || undefined,
        }),
      })

      if (response.ok) {
        toast({
          title: 'Account created!',
          description: 'Please check your email to verify your account.',
        })
        router.push('/login?registered=true')
      } else {
        const result = await response.json()
        throw new Error(result.error || 'Failed to create account')
      }
    } catch (error) {
      toast({
        title: 'Signup failed',
        description: error instanceof Error ? error.message : 'Please try again',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const selectedPlan = services
    .flatMap(s => s.plans)
    .find(p => p.id === selectedPlanId)

  const labelClass = 'text-sm font-medium'

  return (
    <AuthShell
      eyebrow="Create your account"
      headline="Start your project with McAforo."
      description="One account for your website, school or hospital system: follow progress, pay invoices and reach our team in Tema."
      mobileHeadline="Start your project with McAforo."
      photo="friends"
      chips={CHIPS}
      topRight={
        <Link href="/login" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
          Already have an account? <ArrowRight className="ml-1 inline h-3.5 w-3.5" />
        </Link>
      }
    >
      <AuthItem>
        <h1 className="font-display text-3xl font-medium tracking-tight">Create your account</h1>
      </AuthItem>
      <AuthItem>
        <p className="mt-2 text-sm text-muted-foreground">
          {step === 1 ? 'Get started with McAforo in minutes' : 'Choose a plan (optional)'}
        </p>
        {/* Step indicator */}
        <div className="mt-5 flex items-center gap-2" aria-label={`Step ${step} of 2`}>
          <div className={cn('h-1 w-10 rounded-full transition-colors duration-300', step >= 1 ? 'bg-gold' : 'bg-border')} />
          <div className={cn('h-1 w-10 rounded-full transition-colors duration-300', step >= 2 ? 'bg-gold' : 'bg-border')} />
          <span className="ml-2 text-xs text-muted-foreground">Step {step} of 2</span>
        </div>
      </AuthItem>

      <div className="mt-8">
        {step === 1 && (
          <form onSubmit={(e) => { e.preventDefault(); setStep(2) }} className="space-y-5">
            {/* Honeypot — invisible to humans, bots fill it in */}
            <div aria-hidden="true" className="absolute -left-[9999px] top-0 h-0 w-0 overflow-hidden">
              <label htmlFor="website">Website</label>
              <input
                id="website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>
            <AuthItem className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="firstName" className={labelClass}>First name</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  placeholder="John"
                  required
                  autoComplete="given-name"
                  className={authInputClass}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lastName" className={labelClass}>Last name</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  placeholder="Doe"
                  required
                  autoComplete="family-name"
                  className={authInputClass}
                />
              </div>
            </AuthItem>

            <AuthItem className="space-y-1.5">
              <Label htmlFor="email" className={labelClass}>Work email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="you@company.com"
                required
                autoComplete="email"
                className={authInputClass}
              />
            </AuthItem>

            <AuthItem className="space-y-1.5">
              <Label htmlFor="companyName" className={labelClass}>Company</Label>
              <Input
                id="companyName"
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                placeholder="Your Company Ltd"
                required
                className={authInputClass}
              />
            </AuthItem>

            <AuthItem className="space-y-1.5">
              <Label htmlFor="password" className={labelClass}>Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Min 8 characters"
                  required
                  autoComplete="new-password"
                  minLength={8}
                  className={`${authInputClass} pr-11`}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </AuthItem>

            <AuthItem className="space-y-1.5">
              <Label htmlFor="confirmPassword" className={labelClass}>Confirm password</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                placeholder="Re-enter password"
                required
                autoComplete="new-password"
                minLength={8}
                className={authInputClass}
              />
            </AuthItem>

            <AuthItem>
              <Button type="submit" className={`${authButtonClass} mt-1 w-full`}>
                Continue <ArrowRight className={`ml-2 ${authArrowClass}`} />
              </Button>
            </AuthItem>
          </form>
        )}

        {step === 2 && (
          <div className="space-y-4">
            {selectedPlan && (
              <div className="flex items-center gap-3 rounded-lg border border-gold/40 bg-gold/5 p-3">
                <Check className="h-4 w-4 shrink-0 text-gold" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{selectedPlan.name}</p>
                  <p className="text-xs text-muted-foreground">
                    GHS {Number(selectedPlan.priceMin).toLocaleString()}
                    {selectedPlan.billingCycle && ` / ${selectedPlan.billingCycle.toLowerCase()}`}
                  </p>
                </div>
              </div>
            )}

            <div className="max-h-[320px] space-y-4 overflow-y-auto pr-1">
              {services.map((service) => (
                <div key={service.id}>
                  <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">{service.name}</p>
                  <div className="space-y-1.5">
                    {service.plans.map((plan) => (
                      <button
                        key={plan.id}
                        type="button"
                        className={cn(
                          'w-full rounded-lg border p-3 text-left transition-all duration-200',
                          selectedPlanId === plan.id
                            ? 'border-gold bg-gold/5 ring-2 ring-gold/20'
                            : 'border-border bg-card hover:border-foreground/20'
                        )}
                        onClick={() => setSelectedPlanId(selectedPlanId === plan.id ? null : plan.id)}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium">{plan.name}</p>
                            <p className="text-xs text-muted-foreground">GHS {Number(plan.priceMin).toLocaleString()}</p>
                          </div>
                          {selectedPlanId === plan.id && (
                            <Check className="h-4 w-4 text-gold" />
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {services.length === 0 && (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No plans available right now. You can subscribe later from your portal.
              </p>
            )}

            <Turnstile onToken={setTurnstileToken} />

            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep(1)}
                className="h-11 flex-1 rounded-lg text-sm font-medium"
              >
                <ArrowLeft className="mr-2 h-4 w-4" /> Back
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isLoading}
                className={`${authButtonClass} flex-1`}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight className={`ml-2 ${authArrowClass}`} />
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>

      <AuthItem>
        <p className="mt-8 text-center text-sm text-muted-foreground">
          By signing up, you agree to our{' '}
          <Link href="/terms" className="font-medium text-foreground underline-offset-4 hover:underline">Terms</Link>
          {' '}and{' '}
          <Link href="/privacy" className="font-medium text-foreground underline-offset-4 hover:underline">Privacy Policy</Link>
        </p>
      </AuthItem>
    </AuthShell>
  )
}

export default function SignupPage() {
  return (
    <Suspense fallback={
      <div className="theme-light min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    }>
      <SignupForm />
    </Suspense>
  )
}
