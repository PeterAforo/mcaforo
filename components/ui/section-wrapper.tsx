'use client'

import { cn } from '@/lib/utils'

interface SectionWrapperProps {
  children: React.ReactNode
  background?: 'white' | 'black' | 'light-gray'
  className?: string
  id?: string
  noPadding?: boolean
}

export function SectionWrapper({
  children,
  background = 'white',
  className,
  id,
  noPadding = false,
}: SectionWrapperProps) {
  return (
    <section
      id={id}
      className={cn(
        'relative w-full overflow-hidden',
        !noPadding && 'py-20 sm:py-28 lg:py-32',
        background === 'white' && 'bg-white text-black',
        background === 'black' && 'bg-black text-white',
        background === 'light-gray' && 'bg-[rgba(88,88,91,0.04)] text-black',
        className
      )}
    >
      {children}
    </section>
  )
}
