import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Trash2, Star, Loader2 } from 'lucide-react'
import AdminLayout from '@/components/AdminLayout'
import ErrorState from '@/components/ErrorState'
import { useAllMovies } from '@/hooks/useMovies'
import { supabase } from '@/lib/supabase'
import { removeFromBucket, pathFromPublicUrl, deleteVideoFromR2 } from '@/lib/storage'
import type { Movie } from '@/types'

export default function AdminMovies() {
  const { movies, loading, error, refetch } = useAllMovies()
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  async function handleDelete(movie: Movie) {
    setDeletingId(movie.id)
    try {
      const { error: deleteError } = await supabase.from('movies').delete().eq('id', movie.id)
      if (deleteError) throw deleteError

      const posterPath = pathFromPublicUrl('posters', movie.poster_url)
      const backdropPath = pathFromPublicUrl('posters', movie.backdrop_url)

      await Promise.all([
        deleteVideoFromR2(movie.video_url),
        posterPath ? removeFromBucket('posters', posterPath) : Promise.resolve(),
        backdropPath ? removeFromBucket('posters', backdropPath) : Promise.resolve(),
      ])

      refetch()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete movie.')
    } finally {
      setDeletingId(null)
      setConfirmId(null)
    }
  }

  return (
    <AdminLayout>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Manage Movies</h1>
        <Link
          to="/admin/upload"
          className="rounded bg-kusu-red px-4 py-2 text-sm font-semibold text-white transition hover:bg-kusu-red-dark"
        >
          Upload Movie
        </Link>
      </div>

      {error && <ErrorState message={error} onRetry={refetch} />}

      {!error && (
        <div className="overflow-x-auto rounded-lg bg-kusu-black-elevated">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-gray-400">
                <th className="px-4 py-3 font-medium">Poster</th>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Genres</th>
                <th className="px-4 py-3 font-medium">Year</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Featured</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading &&
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-white/5">
                    <td className="px-4 py-3" colSpan={7}>
                      <div className="skeleton h-10 w-full rounded" />
                    </td>
                  </tr>
                ))}

              {!loading && movies.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                    No movies yet. Upload your first one!
                  </td>
                </tr>
              )}

              {!loading &&
                movies.map((movie) => (
                  <tr key={movie.id} className="border-b border-white/5 text-gray-200">
                    <td className="px-4 py-3">
                      {movie.poster_url ? (
                        <img src={movie.poster_url} alt={movie.title} className="h-14 w-10 rounded object-cover" />
                      ) : (
                        <div className="h-14 w-10 rounded bg-white/10" />
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium text-white">{movie.title}</td>
                    <td className="px-4 py-3 text-gray-400">{movie.genre?.join(', ')}</td>
                    <td className="px-4 py-3">{movie.release_year ?? '—'}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs ${
                          movie.is_published
                            ? 'bg-green-900/40 text-green-400'
                            : 'bg-gray-700/40 text-gray-300'
                        }`}
                      >
                        {movie.is_published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {movie.is_featured && <Star size={16} className="fill-kusu-red text-kusu-red" />}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-3">
                        <Link
                          to={`/admin/movies/${movie.id}/edit`}
                          className="text-gray-400 hover:text-white"
                          aria-label="Edit"
                        >
                          <Pencil size={16} />
                        </Link>
                        {confirmId === movie.id ? (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleDelete(movie)}
                              disabled={deletingId === movie.id}
                              className="text-xs font-semibold text-red-400 hover:text-red-300"
                            >
                              {deletingId === movie.id ? <Loader2 size={14} className="animate-spin" /> : 'Confirm'}
                            </button>
                            <button
                              onClick={() => setConfirmId(null)}
                              className="text-xs text-gray-400 hover:text-white"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmId(movie.id)}
                            className="text-gray-400 hover:text-red-400"
                            aria-label="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  )
}
