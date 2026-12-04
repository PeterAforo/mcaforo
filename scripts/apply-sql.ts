/**
 * Apply an additive SQL file (e.g. prisma/sql/*.sql) in one transaction using
 * Prisma Client. Used because `prisma db push` can't reach the Neon DB from
 * some machines. Refuses to run if the file contains DROP / TRUNCATE / DELETE FROM.
 *
 *   npx tsx scripts/apply-sql.ts prisma/sql/2026-12-04-leads-phase1.sql
 */
import { PrismaClient } from '@prisma/client'
import fs from 'node:fs'

const file = process.argv[2]
if (!file) {
  console.error('Usage: npx tsx scripts/apply-sql.ts <file.sql>')
  process.exit(1)
}

const prisma = new PrismaClient()

async function main() {
  const sql = fs
    .readFileSync(file, 'utf8')
    .split('\n')
    .filter((l) => !l.trim().startsWith('--'))
    .join('\n')
  if (/\b(drop|truncate)\b|\bdelete\s+from\b/i.test(sql)) throw new Error('Refusing: file contains DROP/TRUNCATE/DELETE FROM')
  const stmts = sql.split(';').map((s) => s.trim()).filter(Boolean)
  await prisma.$transaction(stmts.map((s) => prisma.$executeRawUnsafe(s)))
  console.log(`Applied ${stmts.length} statements from ${file}`)
}

main()
  .catch((e) => {
    console.error('FAILED (nothing was changed):', e.message)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
