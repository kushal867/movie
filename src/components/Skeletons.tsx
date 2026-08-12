export function HeroSkeleton() {
  return (
    <div className="skeleton h-[56vw] max-h-[85vh] min-h-[400px] w-full rounded-b-xl md:rounded-none" />
  )
}

export function RowSkeleton() {
  return (
    <div className="px-4 py-4 md:px-10">
      <div className="skeleton mb-3 h-5 w-40 rounded" />
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton h-40 w-28 shrink-0 rounded md:h-48 md:w-36" />
        ))}
      </div>
    </div>
  )
}

export function CardSkeleton() {
  return <div className="skeleton aspect-2/3 w-full rounded" />
}

export function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-24">
      <div className="skeleton mb-6 h-72 w-full rounded-xl md:h-96" />
      <div className="skeleton mb-4 h-8 w-2/3 rounded" />
      <div className="skeleton mb-2 h-4 w-full rounded" />
      <div className="skeleton mb-2 h-4 w-5/6 rounded" />
      <div className="skeleton h-4 w-3/4 rounded" />
    </div>
  )
}

export function GridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 px-4 py-6 sm:grid-cols-3 md:grid-cols-4 md:px-10 lg:grid-cols-6">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  )
}
