'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

interface ImagePlatformCardProps {
  title: string
  description: string
  imageSrc: string
  imageAlt: string
  metrics: string[]
  href?: string
  index?: number
}

export function ImagePlatformCard({
  title,
  description,
  imageSrc,
  imageAlt,
  metrics,
  href = '#',
  index = 0,
}: ImagePlatformCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="group"
    >
      <Link href={href} className="block rounded-2xl border border-[#0066FF]/30/15 bg-white overflow-hidden hover:shadow-xl hover:shadow-black/5 transition-all duration-500">
        {/* Image */}
        <div className="relative h-52 sm:h-60 overflow-hidden">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            className="object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
          <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-all duration-500" />
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8">
          <h3 className="font-heading text-xl sm:text-2xl font-bold text-black mb-3 group-hover:text-white/40 transition-colors">
            {title}
          </h3>
          <p className="text-white/40 mb-5 leading-relaxed text-sm sm:text-base">
            {description}
          </p>

          {/* Metrics */}
          <div className="flex flex-wrap gap-2 mb-5">
            {metrics.map((metric) => (
              <span
                key={metric}
                className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium border border-[#0066FF]/30/15 bg-[rgba(88,88,91,0.04)] text-white/40"
              >
                {metric}
              </span>
            ))}
          </div>

          <span className="inline-flex items-center gap-2 text-sm font-semibold text-black group-hover:gap-3 transition-all">
            Learn More <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </Link>
    </motion.div>
  )
}
