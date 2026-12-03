import Image from 'next/image'
import { cn } from '@/lib/utils'

interface ImageHeroProps {
  src: string
  alt: string
  children?: React.ReactNode
  className?: string
  overlayOpacity?: number
}

export function ImageHero({
  src,
  alt,
  children,
  className,
  overlayOpacity = 0.6,
}: ImageHeroProps) {
  return (
    <section className={cn('relative min-h-[60vh] flex items-center justify-center overflow-hidden', className)}>
      <Image
        src={src}
        alt={alt}
        fill
        className="object-cover grayscale"
        priority
        sizes="100vw"
      />
      <div
        className="absolute inset-0"
        style={{ backgroundColor: `rgba(0, 0, 0, ${overlayOpacity})` }}
      />
      <div className="relative z-10 container px-4">
        {children}
      </div>
    </section>
  )
}
