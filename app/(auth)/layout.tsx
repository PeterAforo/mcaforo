import { getSiteContent, getContactDetails } from '@/lib/site-content/server'
import { SiteContentProvider } from '@/components/providers/site-content-provider'

export const revalidate = 300

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [content, contact] = await Promise.all([getSiteContent(), getContactDetails()])
  return (
    <SiteContentProvider content={content} contact={contact}>
      {children}
    </SiteContentProvider>
  )
}
