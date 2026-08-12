import { useMemo } from 'react'
import { usePublishedMovies, groupByGenre } from '@/hooks/useMovies'
import HeroBanner from '@/components/HeroBanner'
import MovieRow from '@/components/MovieRow'
import ErrorState from '@/components/ErrorState'
import { HeroSkeleton, RowSkeleton } from '@/components/Skeletons'
import { useContinueWatching } from '@/hooks/useWatchProgress'

export default function Home() {
  const { movies, loading, error, refetch } = usePublishedMovies()
  const { items: continueWatching } = useContinueWatching()

  const featured = useMemo(() => movies.find((m) => m.is_featured) ?? movies[0], [movies])
  const genreGroups = useMemo(() => groupByGenre(movies), [movies])
  const trending = useMemo(() => movies.slice(0, 15), [movies])
  const newReleases = useMemo(
    () => [...movies].sort((a, b) => (b.release_year ?? 0) - (a.release_year ?? 0)).slice(0, 15),
    [movies]
  )

  if (loading) {
    return (
      <div>
        <HeroSkeleton />
        <div className="-mt-16 space-y-2 md:-mt-24">
          <RowSkeleton />
          <RowSkeleton />
          <RowSkeleton />
        </div>
      </div>
    )
  }

  if (error) {
    return <ErrorState message={`Failed to load movies: ${error}`} onRetry={refetch} />
  }

  if (movies.length === 0) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center text-gray-400">
        <p className="text-lg">No movies published yet.</p>
        <p className="text-sm">Check back soon, or sign in as an admin to upload content.</p>
      </div>
    )
  }

  return (
    <div>
      {featured && <HeroBanner movie={featured} />}

      <div className="relative z-10 -mt-16 space-y-2 pb-16 md:-mt-24">
        {continueWatching.length > 0 && (
          <MovieRow title="Continue Watching" movies={continueWatching} />
        )}
        <MovieRow title="Trending Now" movies={trending} />
        <MovieRow title="New Releases" movies={newReleases} />
        {Object.entries(genreGroups).map(([genre, list]) => (
          <MovieRow key={genre} title={genre} movies={list} />
        ))}
      </div>
    </div>
  )
}
