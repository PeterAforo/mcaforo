-- Invoice workflow (2026-12-21): additive only. Nothing is renamed, changed or dropped.
-- Run once against the database:  npx prisma db execute --file prisma/sql/2026-12-21-invoice-workflow.sql --schema prisma/schema.prisma
-- Safe to re-run (IF NOT EXISTS / guarded constraints).

-- New billing frequency: every 6 months.
ALTER TYPE "RecurrenceCycle" ADD VALUE IF NOT EXISTS 'SEMI_ANNUAL';

-- Link invoices and recurring invoices to a project (optional).
ALTER TABLE "Invoice" ADD COLUMN IF NOT EXISTS "projectId" TEXT;
ALTER TABLE "RecurringInvoice" ADD COLUMN IF NOT EXISTS "projectId" TEXT;
CREATE INDEX IF NOT EXISTS "Invoice_projectId_idx" ON "Invoice"("projectId");

-- Payment plan: instalments of an invoice.
CREATE TABLE IF NOT EXISTS "InvoiceInstallment" (
    "id" TEXT NOT NULL,
    "invoiceId" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "label" TEXT,
    "amount" DECIMAL(10,2) NOT NULL,
    "dueDate" TIMESTAMP(3) NOT NULL,
    "amountPaid" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "paidAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InvoiceInstallment_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "InvoiceInstallment_invoiceId_number_key" ON "InvoiceInstallment"("invoiceId", "number");
CREATE INDEX IF NOT EXISTS "InvoiceInstallment_dueDate_idx" ON "InvoiceInstallment"("dueDate");

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Invoice_projectId_fkey') THEN
    ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_projectId_fkey"
      FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'RecurringInvoice_projectId_fkey') THEN
    ALTER TABLE "RecurringInvoice" ADD CONSTRAINT "RecurringInvoice_projectId_fkey"
      FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'InvoiceInstallment_invoiceId_fkey') THEN
    ALTER TABLE "InvoiceInstallment" ADD CONSTRAINT "InvoiceInstallment_invoiceId_fkey"
      FOREIGN KEY ("invoiceId") REFERENCES "Invoice"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
