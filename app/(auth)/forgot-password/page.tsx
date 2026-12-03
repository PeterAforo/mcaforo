'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Loader2, Mail } from 'lucide-react'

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

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const { toast } = useToast()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const email = formData.get('email')

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      if (response.ok) {
        setIsSubmitted(true)
      } else {
        const data = await response.json()
        throw new Error(data.error || 'Failed to send reset email')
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

  const backToLogin = (
    <Link href="/login" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
      <ArrowLeft className="mr-1 inline h-3.5 w-3.5" /> Back to sign in
    </Link>
  )

  return (
    <AuthShell
      eyebrow="Account help"
      headline="Let's get you back in."
      description="It happens to everyone. We'll email you a secure link so you can choose a new password."
      mobileHeadline="Let's get you back in."
      photo="student"
      topRight={backToLogin}
    >
      {isSubmitted ? (
        <>
          <AuthItem>
            <AuthStatusIcon>
              <Mail className="h-6 w-6" />
            </AuthStatusIcon>
          </AuthItem>
          <AuthItem>
            <h1 className="font-display text-3xl font-medium tracking-tight">Check your email</h1>
          </AuthItem>
          <AuthItem>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              We&apos;ve sent a password reset link to your email address. Please
              check your inbox and follow the instructions.
            </p>
          </AuthItem>
          <AuthItem>
            <Button variant="outline" asChild className="mt-8 h-11 w-full rounded-lg text-sm font-medium">
              <Link href="/login">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to login
              </Link>
            </Button>
          </AuthItem>
        </>
      ) : (
        <>
          <AuthItem>
            <h1 className="font-display text-3xl font-medium tracking-tight">Forgot your password?</h1>
          </AuthItem>
          <AuthItem>
            <p className="mt-2 text-sm text-muted-foreground">
              Enter your email and we&apos;ll send you a reset link
            </p>
          </AuthItem>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <AuthItem className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                required
                autoComplete="email"
                className={authInputClass}
              />
            </AuthItem>

            <AuthItem>
              <Button type="submit" className={`${authButtonClass} w-full`} disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    Send reset link
                    <ArrowRight className={`ml-2 ${authArrowClass}`} />
                  </>
                )}
              </Button>
            </AuthItem>
          </form>

          <AuthItem>
            <p className="mt-8 text-center text-sm text-muted-foreground">
              Remembered it?{' '}
              <Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
                Back to login
              </Link>
            </p>
          </AuthItem>
        </>
      )}
    </AuthShell>
  )
}
