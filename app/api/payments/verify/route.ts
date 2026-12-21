import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { prisma } from '@/lib/db'
import { verifyTransactionStatus } from '@/lib/theteller'
import { sendEmail } from '@/lib/email'
import { applyPayment } from '@/lib/invoices/payments'

const verifySchema = z.object({
  transactionId: z.string().min(1, 'Transaction ID is required'),
  txRef: z.string().min(1, 'Transaction reference is required'),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { transactionId, txRef } = verifySchema.parse(body)

    // Find the transaction
    const transaction = await prisma.transaction.findFirst({
      where: { txRef },
      include: {
        invoice: {
          include: {
            company: {
              include: {
                companyUsers: {
                  include: {
                    user: true,
                  },
                },
              },
            },
          },
        },
      },
    })

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      )
    }

    if (transaction.status === 'SUCCESSFUL') {
      return NextResponse.json({
        status: 'success',
        message: 'Payment already verified',
      })
    }

    // Verify with theTeller (transactionId is the 12-digit reference we stored as txRef)
    const verification = await verifyTransactionStatus(txRef)

    if (verification.status === 'successful') {
      // Update transaction and apply the amount to the invoice (handles instalments)
      // Claim the transaction first so a duplicate confirmation can't be counted twice.
      const applied = await prisma.$transaction(async (tx) => {
        const claimed = await tx.transaction.updateMany({
          where: { id: transaction.id, status: { not: 'SUCCESSFUL' } },
          data: { status: 'SUCCESSFUL', flutterwaveRef: txRef },
        })
        if (claimed.count === 1) {
          await applyPayment(transaction.invoiceId, Number(transaction.amount), { tx })
        }
        return claimed.count === 1
      })
      if (!applied) {
        return NextResponse.json({
          status: 'success',
          message: 'Payment already verified',
        })
      }

      // Send confirmation email to all company users
      const users = transaction.invoice.company.companyUsers.map((cu) => cu.user)
      for (const user of users) {
        await sendEmail({
          to: user.email,
          subject: `Payment Received - Invoice ${transaction.invoice.invoiceNumber}`,
          html: `
            <!DOCTYPE html>
            <html>
              <body style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h1 style="color: #0f172a;">Payment Confirmed</h1>
                <p>Hi ${user.firstName},</p>
                <p>We've received your payment of <strong>${transaction.currency} ${Number(transaction.amount).toFixed(2)}</strong> for Invoice ${transaction.invoice.invoiceNumber}.</p>
                <p>Thank you for your business!</p>
                <p>Best regards,<br>The McAforo Team</p>
              </body>
            </html>
          `,
        })
      }

      return NextResponse.json({
        status: 'success',
        message: 'Payment verified successfully',
      })
    } else if (verification.status === 'failed') {
      // Update transaction as failed
      await prisma.transaction.update({
        where: { id: transaction.id },
        data: {
          status: 'FAILED',
        },
      })

      return NextResponse.json({
        status: 'failed',
        message: 'Payment verification failed',
      })
    } else {
      return NextResponse.json({
        status: 'pending',
        message: 'Payment is still being processed',
      })
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('Payment verification error:', error)
    return NextResponse.json(
      { error: 'Failed to verify payment' },
      { status: 500 }
    )
  }
}
