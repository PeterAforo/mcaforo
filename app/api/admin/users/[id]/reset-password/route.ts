import { NextRequest, NextResponse } from 'next/server'

import { prisma } from '@/lib/db'
import { requirePermission } from '@/lib/admin-auth'
import { generateToken } from '@/lib/auth'
import { sendEmail } from '@/lib/email'
import { absoluteUrl } from '@/lib/utils'

/**
 * Admin-triggered password reset: generates a reset token and emails the
 * user a reset link (same flow as forgot-password).
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requirePermission('users:reset-password')
    if (!auth.ok) return auth.response
    const { id } = await params

    const user = await prisma.user.findUnique({ where: { id } })
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const resetToken = generateToken()
    await prisma.user.update({
      where: { id },
      data: {
        passwordResetToken: resetToken,
        passwordResetExpires: new Date(Date.now() + 60 * 60 * 1000),
      },
    })

    const resetUrl = absoluteUrl(`/reset-password?token=${resetToken}`)
    await sendEmail({
      to: user.email,
      subject: 'Reset your password - McAforo',
      html: `
        <!DOCTYPE html>
        <html>
          <body style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #0f172a;">Reset Your Password</h1>
            <p>Hi ${user.firstName},</p>
            <p>An administrator requested a password reset for your account. Click below to set a new password:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="background-color: #0f172a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
                Reset Password
              </a>
            </div>
            <p style="color: #666; font-size: 14px;">
              This link expires in 1 hour. If you didn't expect this, contact support.
            </p>
          </body>
        </html>
      `,
    })

    return NextResponse.json({ message: 'Password reset email sent' })
  } catch (error) {
    console.error('Admin reset password error:', error)
    return NextResponse.json(
      { error: 'Failed to send reset email' },
      { status: 500 }
    )
  }
}
