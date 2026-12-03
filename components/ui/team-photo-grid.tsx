import Image from 'next/image'
import { cn } from '@/lib/utils'

interface TeamMember {
  src: string
  alt: string
  name?: string
  role?: string
}

interface TeamPhotoGridProps {
  members: TeamMember[]
  columns?: 2 | 3 | 4
  className?: string
}

export function TeamPhotoGrid({ members, columns = 3, className }: TeamPhotoGridProps) {
  const gridCols = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
  }

  return (
    <div className={cn('grid gap-6', gridCols[columns], className)}>
      {members.map((member, i) => (
        <div key={i} className="group relative overflow-hidden rounded-xl">
          <div className="relative aspect-[3/4]">
            <Image
              src={member.src}
              alt={member.alt}
              fill
              className="object-cover grayscale transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
          {(member.name || member.role) && (
            <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
              {member.name && (
                <p className="text-sm font-semibold text-white">{member.name}</p>
              )}
              {member.role && (
                <p className="text-xs text-white/40">{member.role}</p>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
