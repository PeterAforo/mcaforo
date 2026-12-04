import type { Metadata } from 'next'
import { prisma } from '@/lib/db'
import { offerTitle } from '@/lib/outreach/engine'
import { whatsappUrl } from '@/lib/outreach/render'
import { siteConfig } from '@/lib/config/site'
import { RespondForm } from './respond-form'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Your response', robots: { index: false, follow: false } }

export default async function RespondPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>
  searchParams: Promise<{ a?: string }>
}) {
  const { token } = await params
  const { a } = await searchParams
  const r = await prisma.campaignRecipient.findUnique({
    where: { token },
    select: { status: true, prospect: { select: { name: true } }, campaign: { select: { service: true } } },
  })

  return (
    <main className="theme-light min-h-screen bg-background px-5 py-16 text-foreground">
      <div className="mx-auto max-w-lg">
        <p className="font-display text-2xl tracking-tight">McAforo</p>
        {!r ? (
          <div className="mt-10">
            <h1 className="font-display text-3xl font-medium tracking-tight">This link isn&apos;t valid</h1>
            <p className="mt-3 text-muted-foreground">
              It may have expired. You can still reach us at{' '}
              <a className="underline" href={`mailto:${siteConfig.contact.email}`}>
                {siteConfig.contact.email}
              </a>{' '}
              or {siteConfig.contact.phone}.
            </p>
          </div>
        ) : (
          <RespondForm
            token={token}
            businessName={r.prospect.name}
            offer={await offerTitle(r.campaign.service)}
            initialAction={a}
            alreadyUnsubscribed={r.status === 'UNSUBSCRIBED'}
            whatsapp={whatsappUrl(`Hi McAforo, I got your message for ${r.prospect.name}.`)}
          />
        )}
        <p className="mt-16 text-xs text-muted-foreground">
          McAforo · {siteConfig.contact.address} · {siteConfig.contact.phone}
        </p>
      </div>
    </main>
  )
}
