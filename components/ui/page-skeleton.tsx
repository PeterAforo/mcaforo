export function PageSkeleton() {
  return (
    <div className="min-h-screen bg-[#000000] animate-pulse">
      {/* Hero skeleton */}
      <div className="pt-32 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4">
          <div className="h-4 w-32 bg-white/5 rounded-full mx-auto" />
          <div className="h-10 w-96 bg-white/5 rounded-lg mx-auto max-w-full" />
          <div className="h-5 w-80 bg-white/[0.03] rounded-lg mx-auto max-w-full" />
        </div>
      </div>

      {/* Content skeleton */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid md:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-48 rounded-xl bg-white/[0.02] border border-white/5" />
          ))}
        </div>
      </div>
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-48 bg-white/5 rounded-lg" />
        <div className="h-4 w-64 bg-white/[0.03] rounded-lg" />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-32 rounded-xl bg-white/[0.02] border border-white/5" />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="h-64 rounded-xl bg-white/[0.02] border border-white/5" />
        ))}
      </div>
    </div>
  )
}

export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="p-5 rounded-xl bg-white/[0.02] border border-white/5 space-y-3">
          <div className="flex justify-between">
            <div className="h-4 w-24 bg-white/5 rounded" />
            <div className="h-8 w-8 bg-white/5 rounded-lg" />
          </div>
          <div className="h-8 w-16 bg-white/5 rounded" />
          <div className="h-3 w-20 bg-white/[0.03] rounded" />
        </div>
      ))}
    </div>
  )
}
