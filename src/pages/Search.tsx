import { useMemo, useState } from 'react'
import { Search as SearchIcon } from 'lucide-react'
import { usePublishedMovies } from '@/hooks/useMovies'
import MovieCard from '@/components/MovieCard'
import { GridSkeleton } from '@/components/Skeletons'
import ErrorState from '@/components/ErrorState'

export default function Search() {
  const { movies, loading, error, refetch } = usePublishedMovies()
  const [query, setQuery] = useState('')

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return movies.filter((m) => m.title.toLowerCase().includes(q))
  }, [movies, query])

  return (
    <div className="min-h-screen px-4 pb-16 pt-24 md:px-10">
      <div className="relative mx-auto mb-8 max-w-xl">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for movies and shows…"
          autoFocus
          className="w-full rounded bg-kusu-black-elevated py-3 pl-11 pr-4 text-white placeholder-gray-400 outline-none ring-1 ring-white/10 focus:ring-white/40"
        />
      </div>

      {loading && <GridSkeleton />}
      {error && <ErrorState message={error} onRetry={refetch} />}

      {!loading && !error && query && results.length === 0 && (
        <p className="py-16 text-center text-gray-400">No results for "{query}"</p>
      )}

      {!loading && !error && results.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {results.map((movie) => (
            <MovieCard key={movie.id} movie={movie} fullWidth />
          ))}
        </div>
      )}
    </div>
  )
}
