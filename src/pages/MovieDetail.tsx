import { useParams, Link } from 'react-router-dom'
import { Play, Plus, Check } from 'lucide-react'
import { useMovie } from '@/hooks/useMovies'
import { useWatchlist } from '@/hooks/useWatchlist'
import { useAuth } from '@/contexts/AuthContext'
import { DetailSkeleton } from '@/components/Skeletons'
import ErrorState from '@/components/ErrorState'

export default function MovieDetail() {
  const { id } = useParams<{ id: string }>()
  const { movie, loading, error } = useMovie(id)
  const { user } = useAuth()
  const { ids, toggle } = useWatchlist()

  if (loading) return <DetailSkeleton />
  if (error) return <ErrorState message={error} />
  if (!movie || !movie.is_published) {
    return <ErrorState message="This title isn't available." />
  }

  const inList = ids.has(movie.id)

  return (
    <div className="min-h-screen pb-16">
      <div className="relative h-[45vw] max-h-[70vh] min-h-[320px] w-full">
        {movie.backdrop_url ? (
          <img
            src={movie.backdrop_url}
            alt={movie.title}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-kusu-black-elevated" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-kusu-black via-kusu-black/40 to-transparent" />
      </div>

      <div className="relative z-10 -mt-24 flex flex-col gap-6 px-4 md:-mt-32 md:flex-row md:px-10">
        {movie.poster_url && (
          <img
            src={movie.poster_url}
            alt={movie.title}
            className="h-56 w-40 shrink-0 rounded-lg object-cover shadow-2xl md:h-72 md:w-52"
          />
        )}

        <div className="flex-1">
          <h1 className="mb-2 text-3xl font-black text-white md:text-4xl">{movie.title}</h1>
          <div className="mb-4 flex flex-wrap items-center gap-2 text-sm text-gray-300">
            {movie.release_year && <span>{movie.release_year}</span>}
            {movie.duration_minutes && <span>&middot; {movie.duration_minutes}m</span>}
          </div>

          {movie.genre?.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {movie.genre.map((g) => (
                <Link
                  key={g}
                  to={`/browse/${g}`}
                  className="rounded-full bg-white/10 px-3 py-1 text-xs text-gray-200 transition hover:bg-white/20"
                >
                  {g}
                </Link>
              ))}
            </div>
          )}

          <p className="mb-6 max-w-2xl text-gray-200">{movie.description}</p>

          {movie.cast_members && movie.cast_members.length > 0 && (
            <p className="mb-6 text-sm text-gray-400">
              <span className="text-gray-500">Cast: </span>
              {movie.cast_members.join(', ')}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <Link
              to={`/watch/${movie.id}`}
              className="flex items-center gap-2 rounded bg-kusu-red px-6 py-3 font-semibold text-white transition hover:bg-kusu-red-dark"
            >
              <Play size={20} fill="currentColor" />
              Play
            </Link>
            {user && (
              <button
                onClick={() => toggle(movie.id)}
                className="flex items-center gap-2 rounded bg-white/10 px-6 py-3 font-semibold text-white transition hover:bg-white/20"
              >
                {inList ? <Check size={20} /> : <Plus size={20} />}
                {inList ? 'In My List' : 'Add to My List'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
