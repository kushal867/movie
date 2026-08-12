import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Film, Users, Upload, CheckCircle2, FileEdit } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import AdminLayout from '@/components/AdminLayout'
import type { Movie } from '@/types'

interface Stats {
  totalMovies: number
  publishedMovies: number
  draftMovies: number
  totalUsers: number
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [recent, setRecent] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    async function load() {
      const [{ count: totalMovies }, { count: publishedMovies }, { count: totalUsers }, { data: recentMovies }] =
        await Promise.all([
          supabase.from('movies').select('*', { count: 'exact', head: true }),
          supabase.from('movies').select('*', { count: 'exact', head: true }).eq('is_published', true),
          supabase.from('profiles').select('*', { count: 'exact', head: true }),
          supabase.from('movies').select('*').order('created_at', { ascending: false }).limit(5),
        ])
      if (!mounted) return
      setStats({
        totalMovies: totalMovies ?? 0,
        publishedMovies: publishedMovies ?? 0,
        draftMovies: (totalMovies ?? 0) - (publishedMovies ?? 0),
        totalUsers: totalUsers ?? 0,
      })
      setRecent((recentMovies ?? []) as Movie[])
      setLoading(false)
    }
    load()
    return () => {
      mounted = false
    }
  }, [])

  const cards = [
    { label: 'Total Movies', value: stats?.totalMovies, icon: Film },
    { label: 'Published', value: stats?.publishedMovies, icon: CheckCircle2 },
    { label: 'Drafts', value: stats?.draftMovies, icon: FileEdit },
    { label: 'Total Users', value: stats?.totalUsers, icon: Users },
  ]

  return (
    <AdminLayout>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <Link
          to="/admin/upload"
          className="flex items-center gap-2 rounded bg-kusu-red px-4 py-2 text-sm font-semibold text-white transition hover:bg-kusu-red-dark"
        >
          <Upload size={16} />
          Upload Movie
        </Link>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-lg bg-kusu-black-elevated p-5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm text-gray-400">{label}</span>
              <Icon size={18} className="text-kusu-red" />
            </div>
            <p className="text-3xl font-bold text-white">
              {loading ? <span className="skeleton inline-block h-8 w-12 rounded" /> : value}
            </p>
          </div>
        ))}
      </div>

      <h2 className="mb-3 text-lg font-semibold text-white">Recent Uploads</h2>
      <div className="overflow-x-auto rounded-lg bg-kusu-black-elevated">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-gray-400">
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Year</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Uploaded</th>
            </tr>
          </thead>
          <tbody>
            {loading &&
              Array.from({ length: 3 }).map((_, i) => (
                <tr key={i} className="border-b border-white/5">
                  <td className="px-4 py-3" colSpan={4}>
                    <div className="skeleton h-4 w-full rounded" />
                  </td>
                </tr>
              ))}
            {!loading && recent.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-gray-400">
                  No movies uploaded yet.
                </td>
              </tr>
            )}
            {!loading &&
              recent.map((movie) => (
                <tr key={movie.id} className="border-b border-white/5 text-gray-200">
                  <td className="px-4 py-3">{movie.title}</td>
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
                  <td className="px-4 py-3 text-gray-400">
                    {new Date(movie.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  )
}
