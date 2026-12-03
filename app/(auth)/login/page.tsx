'use client'

import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  Loader2,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowRight,
  Wallet,
  FileCheck2,
  TrendingUp,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AuthShell, AuthItem, authInputClass, authButtonClass, authArrowClass } from '@/components/auth/auth-shell'

const CHIPS = [
  { label: 'School fees in GH₵', Icon: Wallet },
  { label: 'Reports sent', Icon: FileCheck2 },
  { label: 'Project on track', Icon: TrendingUp },
]

function LoginForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [pendingSubscriptionId, setPendingSubscriptionId] = useState<string | null>(null)
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()

  const message = searchParams.get('message')
  const error = searchParams.get('error')
  const subscriptionId = searchParams.get('subscriptionId')

  useEffect(() => {
    if (subscriptionId) {
      setPendingSubscriptionId(subscriptionId)
    }
  }, [subscriptionId])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const email = formData.get('email')
    const password = formData.get('password')

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      if (response.ok) {
        const data = await response.json()

        if (pendingSubscriptionId) {
          router.push(`/portal/billing?subscriptionId=${pendingSubscriptionId}`)
          return
        }

        const ADMIN_ROLES = ['ADMIN', 'SUPPORT', 'PM', 'FINANCE', 'CONTENT_EDITOR']
        const hasAdminRole = data.user?.roles?.some((role: string) =>
          ADMIN_ROLES.includes(role)
        )
        router.push(hasAdminRole ? '/admin' : '/portal')
      } else {
        const data = await response.json()
        throw new Error(data.error || 'Invalid credentials')
      }
    } catch (error) {
      toast({
        title: 'Login failed',
        description: error instanceof Error ? error.message : 'Please try again',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Client portal & admin"
      headline="Your projects, invoices and support, in one place."
      description="Websites, school and hospital systems, built and looked after in Tema, Ghana."
      mobileHeadline="Projects, invoices and support in one place."
      chips={CHIPS}
      topRight={
        <Link href="/signup" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
          Create an account <ArrowRight className="ml-1 inline h-3.5 w-3.5" />
        </Link>
      }
    >
      {message === 'verified' && (
        <Alert className="mb-5 border-emerald-200 bg-emerald-50 text-emerald-900">
          <CheckCircle className="h-4 w-4 !text-emerald-700" />
          <AlertDescription className="text-sm">
            Email verified! {pendingSubscriptionId ? 'Sign in to complete your subscription.' : 'You can now sign in.'}
          </AlertDescription>
        </Alert>
      )}
      {message === 'already-verified' && (
        <Alert className="mb-5 border-emerald-200 bg-emerald-50 text-emerald-900">
          <CheckCircle className="h-4 w-4 !text-emerald-700" />
          <AlertDescription className="text-sm">Your email is already verified.</AlertDescription>
        </Alert>
      )}
      {error && (
        <Alert variant="destructive" className="mb-5 border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-sm">
            {error === 'invalid-token' && 'Invalid or expired verification link.'}
            {error === 'missing-token' && 'Verification token is missing.'}
            {error === 'server-error' && 'An error occurred. Please try again.'}
          </AlertDescription>
        </Alert>
      )}

      <AuthItem>
        <h1 className="font-display text-3xl font-medium tracking-tight">Welcome back</h1>
      </AuthItem>
      <AuthItem>
        <p className="mt-2 text-sm text-muted-foreground">Sign in to manage your projects and account.</p>
      </AuthItem>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <AuthItem className="space-y-1.5">
          <Label htmlFor="email" className="text-sm font-medium">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="you@company.com"
            required
            autoComplete="email"
            className={authInputClass}
          />
        </AuthItem>

        <AuthItem className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-sm font-medium">Password</Label>
            <Link href="/forgot-password" className="text-sm text-gold transition-colors hover:text-foreground">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              required
              autoComplete="current-password"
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

        <AuthItem>
          <Button type="submit" className={`${authButtonClass} w-full`} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                Sign in
                <ArrowRight className={`ml-2 ${authArrowClass}`} />
              </>
            )}
          </Button>
        </AuthItem>
      </form>

      <AuthItem>
        <p className="mt-8 text-center text-sm text-muted-foreground">
          New to McAforo?{' '}
          <Link href="/signup" className="font-medium text-foreground underline-offset-4 hover:underline">
            Create an account
          </Link>
        </p>
      </AuthItem>
    </AuthShell>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="theme-light min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  )
}
