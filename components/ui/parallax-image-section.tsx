'use client'

import Image from 'next/image'
import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { cn } from '@/lib/utils'

interface ParallaxImageSectionProps {
  imageSrc: string
  imageAlt: string
  overlayOpacity?: number
  children: React.ReactNode
  className?: string
  minHeight?: string
}

export function ParallaxImageSection({
  imageSrc,
  imageAlt,
  overlayOpacity = 0.7,
  children,
  className,
  minHeight = 'min-h-[600px]',
}: ParallaxImageSectionProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const y = useTransform(scrollYProgress, [0, 1], ['-10%', '10%'])

  return (
    <section
      ref={ref}
      className={cn(
        'relative w-full overflow-hidden',
        minHeight,
        className
      )}
    >
      {/* Parallax background image */}
      <motion.div className="absolute inset-0 -top-[10%] -bottom-[10%]" style={{ y }}>
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          className="object-cover grayscale"
          sizes="100vw"
          quality={85}
        />
      </motion.div>

      {/* Dark overlay */}
      <div
        className="absolute inset-0"
        style={{ backgroundColor: `rgba(0, 0, 0, ${overlayOpacity})` }}
      />

      {/* Content */}
      <div className="relative z-10 flex items-center justify-center h-full">
        {children}
      </div>
    </section>
  )
}
