import Image from 'next/image'
import { cn } from '@/lib/utils'

interface ImageFeatureProps {
  src: string
  alt: string
  caption?: string
  aspectRatio?: 'square' | 'video' | 'portrait' | 'wide'
  overlay?: 'none' | 'light' | 'dark'
  className?: string
}

const aspectClasses = {
  square: 'aspect-square',
  video: 'aspect-video',
  portrait: 'aspect-[3/4]',
  wide: 'aspect-[21/9]',
}

export function ImageFeature({
  src,
  alt,
  caption,
  aspectRatio = 'video',
  overlay = 'none',
  className,
}: ImageFeatureProps) {
  return (
    <figure className={cn('relative overflow-hidden rounded-xl', className)}>
      <div className={cn('relative w-full', aspectClasses[aspectRatio])}>
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover grayscale"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        {overlay === 'dark' && (
          <div className="absolute inset-0 bg-black/40" />
        )}
        {overlay === 'light' && (
          <div className="absolute inset-0 bg-white/10" />
        )}
      </div>
      {caption && (
        <figcaption className="mt-3 text-sm text-white/40">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}
