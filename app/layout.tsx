import type { Metadata, Viewport } from 'next'
import { Inter, Space_Grotesk, Fraunces } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/toaster'
import { organizationSchema, websiteSchema } from '@/lib/seo'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
})

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  axes: ['opsz', 'SOFT'],
})

export const metadata: Metadata = {
  title: {
    default: 'McAforo — Websites, School & Hospital Systems in Ghana',
    template: '%s | McAforo',
  },
  description:
    'McAforo builds professional websites, school and hospital management systems, and custom software for businesses, schools, churches and hospitals across Ghana.',
  keywords: [
    'website design Ghana',
    'web developer Tema',
    'school management system Ghana',
    'hospital management system Ghana',
    'church management software Ghana',
    'custom software development Ghana',
    'web design company Accra',
  ],
  authors: [{ name: 'McAforo' }],
  creator: 'McAforo',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: 'McAforo',
    title: 'McAforo — Websites, School & Hospital Systems in Ghana',
    description:
    'McAforo builds professional websites, school and hospital management systems, and custom software for businesses, schools, churches and hospitals across Ghana.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'McAforo — Websites, School & Hospital Systems in Ghana',
    description:
      'Websites, school and hospital management systems, and custom software for organisations across Ghana.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FBF9F5' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable} ${fraunces.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased" suppressHydrationWarning>
        {children}
        <Toaster />
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema()) }}
        />
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema()) }}
        />
      </body>
    </html>
  )
}
