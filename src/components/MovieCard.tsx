import { Link } from 'react-router-dom'
import { Play } from 'lucide-react'
import type { Movie } from '@/types'

export default function MovieCard({
  movie,
  fullWidth = false,
}: {
  movie: Movie
  fullWidth?: boolean
}) {
  return (
    <Link
      to={`/movie/${movie.id}`}
      className={`group relative block aspect-2/3 overflow-hidden rounded bg-kusu-black-elevated transition-transform duration-300 ease-out hover:z-10 hover:scale-110 ${
        fullWidth ? 'w-full' : 'w-28 shrink-0 md:w-36'
      }`}
    >
      {movie.poster_url ? (
        <img
          src={movie.poster_url}
          alt={movie.title}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-kusu-black-elevated p-2 text-center text-xs text-gray-400">
          {movie.title}
        </div>
      )}
      <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/10 to-transparent p-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <div className="mb-1 flex h-6 w-6 items-center justify-center rounded-full bg-white text-black">
          <Play size={12} fill="currentColor" />
        </div>
        <p className="line-clamp-2 text-[11px] font-semibold text-white">{movie.title}</p>
      </div>
    </Link>
  )
}
