import { getHeaderNav, getFooterNav } from '@/lib/cms/get-nav'
import { getSiteContent, getContactDetails } from '@/lib/site-content/server'
import { MarketingShell } from '@/components/layout/marketing-shell'
import { SiteContentProvider } from '@/components/providers/site-content-provider'

export const revalidate = 300

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [headerNav, footerNav, content, contact] = await Promise.all([
    getHeaderNav(),
    getFooterNav(),
    getSiteContent(),
    getContactDetails(),
  ])

  return (
    <SiteContentProvider content={content} contact={contact}>
      <MarketingShell headerNav={headerNav} footerNav={footerNav}>
        {children}
      </MarketingShell>
    </SiteContentProvider>
  )
}
