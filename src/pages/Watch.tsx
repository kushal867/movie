import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { useMovie } from '@/hooks/useMovies'
import { useWatchProgressFor } from '@/hooks/useWatchProgress'
import VideoPlayer from '@/components/VideoPlayer'
import ErrorState from '@/components/ErrorState'

export default function Watch() {
  const { id } = useParams<{ id: string }>()
  const { movie, loading, error } = useMovie(id)
  const { progressSeconds, loaded, saveProgress } = useWatchProgressFor(id)

  if (loading || !loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <Loader2 className="animate-spin text-kusu-red" size={40} />
      </div>
    )
  }

  if (error) return <ErrorState message={error} />

  if (!movie || !movie.is_published || !movie.video_url) {
    return <ErrorState message="This video isn't available." />
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="relative">
        <Link
          to={`/movie/${movie.id}`}
          className="absolute left-4 top-4 z-30 flex items-center gap-2 text-white/90 transition hover:text-white"
        >
          <ArrowLeft size={22} />
        </Link>
        <VideoPlayer
          src={movie.video_url}
          poster={movie.backdrop_url}
          startAt={progressSeconds}
          onProgress={saveProgress}
        />
      </div>
      <div className="px-4 py-6 md:px-10">
        <h1 className="text-xl font-bold text-white md:text-2xl">{movie.title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-gray-300">{movie.description}</p>
      </div>
    </div>
  )
}
