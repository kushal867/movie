import { useWatchlist } from '@/hooks/useWatchlist'
import { useAuth } from '@/contexts/AuthContext'
import MovieCard from '@/components/MovieCard'
import { GridSkeleton } from '@/components/Skeletons'

export default function MyList() {
  const { user } = useAuth()
  const { movies, loading } = useWatchlist()

  if (!user) return null

  return (
    <div className="min-h-screen px-4 pb-16 pt-24 md:px-10">
      <h1 className="mb-4 text-2xl font-bold text-white md:text-3xl">My List</h1>

      {loading && <GridSkeleton />}

      {!loading && movies.length === 0 && (
        <p className="py-16 text-center text-gray-400">
          Your list is empty. Add titles from a movie page to see them here.
        </p>
      )}

      {!loading && movies.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} fullWidth />
          ))}
        </div>
      )}
    </div>
  )
}
