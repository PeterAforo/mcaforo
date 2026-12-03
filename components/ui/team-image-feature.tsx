'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface TeamImageFeatureProps {
  imageSrc: string
  imageAlt: string
  imagePosition?: 'left' | 'right'
  children: React.ReactNode
  className?: string
}

export function TeamImageFeature({
  imageSrc,
  imageAlt,
  imagePosition = 'right',
  children,
  className,
}: TeamImageFeatureProps) {
  return (
    <div
      className={cn(
        'grid lg:grid-cols-2 gap-12 lg:gap-16 items-center',
        className
      )}
    >
      <motion.div
        initial={{ opacity: 0, x: imagePosition === 'right' ? -30 : 30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.7 }}
        className={cn(imagePosition === 'right' ? 'order-1' : 'order-1 lg:order-2')}
      >
        {children}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: imagePosition === 'right' ? 30 : -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.7, delay: 0.15 }}
        className={cn(
          'relative rounded-2xl overflow-hidden',
          imagePosition === 'right' ? 'order-2' : 'order-2 lg:order-1'
        )}
      >
        <div className="relative aspect-[4/3] sm:aspect-[3/2]">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            className="object-cover grayscale hover:grayscale-0 transition-all duration-700"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
          <div className="absolute inset-0 bg-black/5" />
        </div>
      </motion.div>
    </div>
  )
}
