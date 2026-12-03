import Image from 'next/image'
import { cn } from '@/lib/utils'

interface EditorialImageCardProps {
  src: string
  alt: string
  title?: string
  description?: string
  className?: string
}

export function EditorialImageCard({
  src,
  alt,
  title,
  description,
  className,
}: EditorialImageCardProps) {
  return (
    <div className={cn('group overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.02]', className)}>
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover grayscale transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <div className="absolute inset-0 bg-black/20" />
      </div>
      {(title || description) && (
        <div className="p-5">
          {title && (
            <h3 className="text-base font-semibold text-white mb-1">{title}</h3>
          )}
          {description && (
            <p className="text-sm text-white/40 leading-relaxed">{description}</p>
          )}
        </div>
      )}
    </div>
  )
}
