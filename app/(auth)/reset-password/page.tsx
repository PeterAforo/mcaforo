'use client'

import { useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Loader2, CheckCircle, Link2Off } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import {
  AuthShell,
  AuthItem,
  AuthStatusIcon,
  authInputClass,
  authButtonClass,
  authArrowClass,
} from '@/components/auth/auth-shell'

function ResetPasswordForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const searchParams = useSearchParams()
  const router = useRouter()
  const { toast } = useToast()

  const token = searchParams.get('token')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const password = formData.get('password')
    const confirmPassword = formData.get('confirmPassword')

    if (password !== confirmPassword) {
      toast({
        title: 'Passwords do not match',
        description: 'Please make sure your passwords match',
        variant: 'destructive',
      })
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })

      if (response.ok) {
        setIsSuccess(true)
      } else {
        const data = await response.json()
        throw new Error(data.error || 'Failed to reset password')
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Please try again',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (!token) {
    return (
      <>
        <AuthItem>
          <AuthStatusIcon tone="neutral">
            <Link2Off className="h-6 w-6" />
          </AuthStatusIcon>
        </AuthItem>
        <AuthItem>
          <h1 className="font-display text-3xl font-medium tracking-tight">Invalid Link</h1>
        </AuthItem>
        <AuthItem>
          <p className="mt-2 text-sm text-muted-foreground">
            This password reset link is invalid or has expired.
          </p>
        </AuthItem>
        <AuthItem>
          <Button asChild className={`${authButtonClass} mt-8 w-full`}>
            <Link href="/forgot-password">
              Request New Link
              <ArrowRight className={`ml-2 ${authArrowClass}`} />
            </Link>
          </Button>
        </AuthItem>
      </>
    )
  }

  if (isSuccess) {
    return (
      <>
        <AuthItem>
          <AuthStatusIcon>
            <CheckCircle className="h-6 w-6" />
          </AuthStatusIcon>
        </AuthItem>
        <AuthItem>
          <h1 className="font-display text-3xl font-medium tracking-tight">Password Reset!</h1>
        </AuthItem>
        <AuthItem>
          <p className="mt-2 text-sm text-muted-foreground">
            Your password has been reset successfully.
          </p>
        </AuthItem>
        <AuthItem>
          <Button asChild className={`${authButtonClass} mt-8 w-full`}>
            <Link href="/login">
              Sign In
              <ArrowRight className={`ml-2 ${authArrowClass}`} />
            </Link>
          </Button>
        </AuthItem>
      </>
    )
  }

  return (
    <>
      <AuthItem>
        <h1 className="font-display text-3xl font-medium tracking-tight">Reset your password</h1>
      </AuthItem>
      <AuthItem>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter your new password below
        </p>
      </AuthItem>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <AuthItem className="space-y-1.5">
          <Label htmlFor="password" className="text-sm font-medium">New password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="••••••••"
            required
            minLength={8}
            autoComplete="new-password"
            className={authInputClass}
          />
        </AuthItem>

        <AuthItem className="space-y-1.5">
          <Label htmlFor="confirmPassword" className="text-sm font-medium">Confirm new password</Label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            placeholder="••••••••"
            required
            minLength={8}
            autoComplete="new-password"
            className={authInputClass}
          />
        </AuthItem>

        <AuthItem>
          <Button type="submit" className={`${authButtonClass} w-full`} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Resetting...
              </>
            ) : (
              <>
                Reset Password
                <ArrowRight className={`ml-2 ${authArrowClass}`} />
              </>
            )}
          </Button>
        </AuthItem>
      </form>

      <AuthItem>
        <p className="mt-8 text-center text-sm text-muted-foreground">
          <Link
            href="/login"
            className="inline-flex items-center text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to login
          </Link>
        </p>
      </AuthItem>
    </>
  )
}

export default function ResetPasswordPage() {
  return (
    <AuthShell
      eyebrow="Account help"
      headline="A fresh start for your account."
      description="Choose a new password and you'll be back to your projects, invoices and support in a moment."
      mobileHeadline="Choose a new password."
      photo="student"
      topRight={
        <Link href="/login" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="mr-1 inline h-3.5 w-3.5" /> Back to sign in
        </Link>
      }
    >
      <Suspense
        fallback={
          <div className="flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  )
}
