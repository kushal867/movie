import { Link } from 'react-router-dom'
import { Play, Info } from 'lucide-react'
import type { Movie } from '@/types'

export default function HeroBanner({ movie }: { movie: Movie }) {
  return (
    <section className="relative h-[56vw] max-h-[85vh] min-h-[400px] w-full overflow-hidden">
      {movie.backdrop_url ? (
        <img
          src={movie.backdrop_url}
          alt={movie.title}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-kusu-black-elevated" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-kusu-black via-kusu-black/20 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-kusu-black/80 via-transparent to-transparent" />

      <div className="absolute bottom-[8%] left-4 max-w-xl md:left-10">
        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-kusu-red">
          Featured
        </p>
        <h1 className="text-shadow-lg mb-4 text-3xl font-black text-white sm:text-5xl md:text-6xl">
          {movie.title}
        </h1>
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-gray-200">
          {movie.release_year && <span>{movie.release_year}</span>}
          {movie.duration_minutes && <span>&middot; {movie.duration_minutes}m</span>}
          {movie.genre?.length > 0 && <span>&middot; {movie.genre.join(', ')}</span>}
        </div>
        <p className="text-shadow-lg mb-6 line-clamp-3 text-sm text-gray-100 sm:text-base">
          {movie.description}
        </p>
        <div className="flex gap-3">
          <Link
            to={`/watch/${movie.id}`}
            className="flex items-center gap-2 rounded bg-white px-5 py-2.5 font-semibold text-black transition hover:bg-white/80"
          >
            <Play size={20} fill="currentColor" />
            Play
          </Link>
          <Link
            to={`/movie/${movie.id}`}
            className="flex items-center gap-2 rounded bg-white/20 px-5 py-2.5 font-semibold text-white backdrop-blur-sm transition hover:bg-white/30"
          >
            <Info size={20} />
            More Info
          </Link>
        </div>
      </div>
    </section>
  )
}
