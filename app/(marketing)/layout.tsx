import { getHeaderNav, getFooterNav } from '@/lib/cms/get-nav'
import { MarketingShell } from '@/components/layout/marketing-shell'

export const revalidate = 300

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [headerNav, footerNav] = await Promise.all([
    getHeaderNav(),
    getFooterNav(),
  ])

  return (
    <MarketingShell headerNav={headerNav} footerNav={footerNav}>
      {children}
    </MarketingShell>
  )
}
