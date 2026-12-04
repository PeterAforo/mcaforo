'use client'

import * as React from 'react'
import * as LucideIcons from 'lucide-react'
import {
  DEFAULTS,
  type ContactDetails,
  type SiteContent,
  type SiteContentPage,
} from '@/lib/site-content/schema'
import { siteConfig } from '@/lib/config/site'

interface Value {
  content: SiteContent
  contact: ContactDetails
}

const fallback: Value = {
  content: DEFAULTS,
  contact: { ...siteConfig.contact },
}

const Ctx = React.createContext<Value>(fallback)

export function SiteContentProvider({
  content,
  contact,
  children,
}: Value & { children: React.ReactNode }) {
  const value = React.useMemo(() => ({ content, contact }), [content, contact])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

/** One page's content, e.g. useSiteContent('home').hero */
export function useSiteContent<K extends SiteContentPage>(page: K): SiteContent[K] {
  return React.useContext(Ctx).content[page]
}

export function useContactDetails(): ContactDetails {
  return React.useContext(Ctx).contact
}

type IconType = React.ComponentType<{ className?: string; strokeWidth?: number }>

/** Resolve a Lucide icon by name, with a fallback. */
export function getLucideIcon(name: string | undefined, fallbackName = 'Sparkles'): IconType {
  const icons = LucideIcons as unknown as Record<string, IconType>
  return (name && icons[name]) || icons[fallbackName]
}
