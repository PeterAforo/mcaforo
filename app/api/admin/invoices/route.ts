import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import type { Prisma } from '@prisma/client'

import { prisma } from '@/lib/db'
import { requireCan } from '@/lib/admin-auth'
import { createInvoice, issueRecurring, totals } from '@/lib/invoices/create'
import { sendInvoiceIssued } from '@/lib/invoices/notify'
import { cycleDate, round2, toDay, type RecurringTemplateV2 } from '@/lib/invoices/schedule'

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a valid date')

const schema = z
  .object({
    companyId: z.string().min(1, 'Choose a client'),
    basis: z.enum(['PROJECT', 'SERVICES']),
    projectId: z.string().nullish(),
    items: z
      .array(
        z.object({
          description: z.string().trim().min(1, 'Every line needs a description'),
          quantity: z.number().int().min(1),
          unitPrice: z.number().min(0),
          serviceId: z.string().nullish(),
          planId: z.string().nullish(),
          addOnId: z.string().nullish(),
        })
      )
      .min(1, 'Add at least one line'),
    taxPercent: z.number().min(0).max(100).default(0),
    discount: z.number().min(0).default(0),
    notes: z.string().nullish(),
    lateFeePercent: z.number().min(0).max(100).nullish(),
    billing: z.enum(['ONE_TIME', 'RECURRING']),
    recurrence: z
      .object({
        name: z.string().trim().min(1, 'Give the recurring invoice a name'),
        cycle: z.enum(['WEEKLY', 'MONTHLY', 'QUARTERLY', 'SEMI_ANNUAL', 'YEARLY']),
        startDate: day,
        endType: z.enum(['NEVER', 'AFTER', 'ON']),
        endCount: z.number().int().min(1).max(600).nullish(),
        endDate: day.nullish(),
        dueDays: z.number().int().min(0).max(365).default(14),
        autoSend: z.boolean().default(true),
      })
      .nullish(),
    plan: z.discriminatedUnion('type', [
      z.object({ type: z.literal('FULL'), dueDate: day.nullish() }),
      z.object({
        type: z.literal('INSTALLMENTS'),
        installments: z
          .array(
            z.object({
              label: z.string().nullish(),
              amount: z.number().positive('Each instalment needs an amount'),
              dueDate: day.nullish(),
              daysAfterIssue: z.number().int().min(0).max(730).nullish(),
            })
          )
          .min(2, 'An instalment plan needs at least 2 payments')
          .max(24),
      }),
    ]),
    action: z.enum(['DRAFT', 'SEND']),
  })
  .superRefine((d, ctx) => {
    if (d.basis === 'PROJECT' && !d.projectId) ctx.addIssue({ code: 'custom', message: 'Choose a project', path: ['projectId'] })
    if (d.billing === 'RECURRING' && !d.recurrence) ctx.addIssue({ code: 'custom', message: 'Set the frequency', path: ['recurrence'] })
    if (d.recurrence?.endType === 'AFTER' && !d.recurrence.endCount)
      ctx.addIssue({ code: 'custom', message: 'How many invoices?', path: ['recurrence'] })
    if (d.recurrence?.endType === 'ON' && !d.recurrence.endDate)
      ctx.addIssue({ code: 'custom', message: 'Choose an end date', path: ['recurrence'] })
    if (d.plan.type === 'INSTALLMENTS') {
      for (const i of d.plan.installments) {
        if (d.billing === 'ONE_TIME' && !i.dueDate) ctx.addIssue({ code: 'custom', message: 'Every instalment needs a due date', path: ['plan'] })
        if (d.billing === 'RECURRING' && i.daysAfterIssue == null)
          ctx.addIssue({ code: 'custom', message: 'Every instalment needs a due day', path: ['plan'] })
      }
    }
  })

export async function POST(request: NextRequest) {
  const auth = await requireCan('invoices.manage', 'Invoice')
  if (!auth.ok) return auth.response
  try {
    const d = schema.parse(await request.json())

    const company = await prisma.company.findUnique({ where: { id: d.companyId }, select: { id: true } })
    if (!company) return NextResponse.json({ error: 'Client not found' }, { status: 400 })
    let projectId: string | null = null
    if (d.basis === 'PROJECT' && d.projectId) {
      const project = await prisma.project.findUnique({ where: { id: d.projectId }, select: { companyId: true } })
      if (!project || project.companyId !== d.companyId)
        return NextResponse.json({ error: 'That project does not belong to this client' }, { status: 400 })
      projectId = d.projectId
    }

    const { subtotal } = totals(d.items, 0, 0)
    const tax = round2((subtotal * d.taxPercent) / 100)
    const { total } = totals(d.items, tax, d.discount)
    if (total <= 0) return NextResponse.json({ error: 'The invoice total must be more than zero' }, { status: 400 })

    if (d.plan.type === 'INSTALLMENTS') {
      const sum = round2(d.plan.installments.reduce((s, i) => s + i.amount, 0))
      if (Math.abs(sum - total) > 0.01)
        return NextResponse.json(
          { error: `Instalments add up to GHS ${sum.toFixed(2)} but the total is GHS ${total.toFixed(2)}` },
          { status: 400 }
        )
    }

    const send = d.action === 'SEND'

    if (d.billing === 'ONE_TIME') {
      const invoice = await createInvoice({
        companyId: d.companyId,
        projectId,
        items: d.items,
        tax,
        discount: d.discount,
        notes: d.notes,
        lateFeePercent: d.lateFeePercent ?? null,
        status: send ? 'SENT' : 'DRAFT',
        dueDate: d.plan.type === 'FULL' && d.plan.dueDate ? toDay(d.plan.dueDate) : null,
        installments:
          d.plan.type === 'INSTALLMENTS'
            ? d.plan.installments.map((i) => ({ label: i.label, amount: i.amount, dueDate: toDay(i.dueDate!) }))
            : undefined,
      })
      if (send) await sendInvoiceIssued(invoice.id).catch((e) => console.error('[invoices] send failed', e))
      return NextResponse.json({ invoice }, { status: 201 })
    }

    // Recurring
    const r = d.recurrence!
    const start = toDay(r.startDate)
    const template: RecurringTemplateV2 = {
      v: 2,
      items: d.items,
      notes: d.notes ?? null,
      autoSend: r.autoSend,
      maxIssues: r.endType === 'AFTER' ? r.endCount ?? null : null,
      issued: 0,
      plan:
        d.plan.type === 'INSTALLMENTS'
          ? {
              type: 'INSTALLMENTS',
              installments: d.plan.installments.map((i) => ({ label: i.label ?? null, amount: i.amount, daysAfterIssue: i.daysAfterIssue ?? 0 })),
            }
          : { type: 'FULL' },
    }
    const endDate =
      r.endType === 'ON' && r.endDate
        ? toDay(r.endDate)
        : r.endType === 'AFTER' && r.endCount
          ? cycleDate(start, r.cycle, r.endCount - 1)
          : null

    const recurring = await prisma.recurringInvoice.create({
      data: {
        companyId: d.companyId,
        projectId,
        name: r.name,
        description: d.items.map((i) => i.description).join(', ').slice(0, 500),
        cycle: r.cycle,
        startDate: start,
        endDate,
        nextIssueDate: start,
        dueDays: r.dueDays,
        isActive: true,
        subtotal,
        tax,
        discount: d.discount,
        total,
        currency: 'GHS',
        lateFeePercent: d.lateFeePercent ?? null,
        templateJson: template as unknown as Prisma.InputJsonValue,
      },
    })

    // If the schedule starts today (or earlier), raise the first invoice now.
    let invoice = null
    const endOfToday = new Date(toDay(new Date()).getTime() + 86_400_000 - 1)
    if (start.getTime() <= endOfToday.getTime()) {
      invoice = await issueRecurring(recurring.id, endOfToday, { send })
    }
    return NextResponse.json({ recurring, invoice }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    console.error('Create invoice (wizard) error:', error)
    return NextResponse.json({ error: 'Failed to create invoice' }, { status: 500 })
  }
}
