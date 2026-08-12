import { useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { usePublishedMovies } from '@/hooks/useMovies'
import MovieCard from '@/components/MovieCard'
import { GridSkeleton } from '@/components/Skeletons'
import ErrorState from '@/components/ErrorState'

export default function Browse() {
  const { genre } = useParams<{ genre: string }>()
  const { movies, loading, error, refetch } = usePublishedMovies()

  const filtered = useMemo(
    () => movies.filter((m) => m.genre?.some((g) => g.toLowerCase() === genre?.toLowerCase())),
    [movies, genre]
  )

  return (
    <div className="min-h-screen px-4 pb-16 pt-24 md:px-10">
      <h1 className="mb-4 text-2xl font-bold text-white md:text-3xl">{genre}</h1>

      {loading && <GridSkeleton />}
      {error && <ErrorState message={error} onRetry={refetch} />}
      {!loading && !error && filtered.length === 0 && (
        <p className="py-16 text-center text-gray-400">No titles found in this genre yet.</p>
      )}
      {!loading && !error && filtered.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {filtered.map((movie) => (
            <MovieCard key={movie.id} movie={movie} fullWidth />
          ))}
        </div>
      )}
    </div>
  )
}
