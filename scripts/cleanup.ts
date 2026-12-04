import { PrismaClient } from '@prisma/client'
const p = new PrismaClient()
;(async () => {
  // 1. Delete all contact submissions (all were spam)
  const subs = await p.contactSubmission.deleteMany({})
  console.log('Deleted contact submissions:', subs.count)

  // 2. Delete spam user + company (transaction)
  const user = await p.user.findUnique({ where: { email: 'tajowap717@icotz.com' } })
  if (user) {
    await p.$transaction(async (tx) => {
      await tx.userRole.deleteMany({ where: { userId: user.id } })
      const cu = await tx.companyUser.findMany({ where: { userId: user.id } })
      for (const c of cu) {
        // delete company only if this user is its only member
        const members = await tx.companyUser.count({ where: { companyId: c.companyId } })
        if (members === 1) {
          await tx.company.delete({ where: { id: c.companyId } })
        }
      }
      await tx.companyUser.deleteMany({ where: { userId: user.id } })
      await tx.user.delete({ where: { id: user.id } })
    })
    console.log('Deleted user + company:', user.email)
  } else {
    console.log('User not found')
  }
})().finally(() => p.$disconnect())
