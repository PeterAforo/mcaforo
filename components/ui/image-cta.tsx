'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

interface ImageCTAProps {
  imageSrc: string
  imageAlt: string
  headline: string
  description: string
  primaryCta: { label: string; href: string }
  secondaryCta?: { label: string; href: string }
}

export function ImageCTA({
  imageSrc,
  imageAlt,
  headline,
  description,
  primaryCta,
  secondaryCta,
}: ImageCTAProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])

  return (
    <section ref={ref} className="relative w-full overflow-hidden min-h-[500px] sm:min-h-[550px] flex items-center">
      {/* Parallax background */}
      <motion.div className="absolute inset-0 -top-[8%] -bottom-[8%]" style={{ y }}>
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          className="object-cover grayscale"
          sizes="100vw"
          quality={85}
        />
      </motion.div>

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/75" />

      {/* Content */}
      <div className="relative z-10 w-full">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl mx-auto text-center"
          >
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold text-white mb-6 leading-tight">
              {headline}
            </h2>
            <p className="text-lg sm:text-xl text-white/70 max-w-2xl mx-auto mb-10 leading-relaxed">
              {description}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href={primaryCta.href}
                className="group inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-black bg-white rounded-xl hover:bg-white/90 hover:scale-[1.02] transition-all duration-300"
              >
                {primaryCta.label}
                <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              {secondaryCta && (
                <Link
                  href={secondaryCta.href}
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-white border border-white/20 rounded-xl hover:bg-white/10 transition-all duration-300"
                >
                  {secondaryCta.label}
                </Link>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
