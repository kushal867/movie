import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shield } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { useWatchlist } from '@/hooks/useWatchlist'
import MovieCard from '@/components/MovieCard'

export default function Profile() {
  const { user, profile, signOut, refreshProfile } = useAuth()
  const { movies: watchlistMovies } = useWatchlist()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState(profile?.full_name ?? '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  if (!user) return null

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setSaved(false)
    await supabase.from('profiles').update({ full_name: fullName }).eq('id', user!.id)
    await refreshProfile()
    setSaving(false)
    setSaved(true)
  }

  return (
    <div className="min-h-screen px-4 pb-16 pt-24 md:px-10">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded bg-kusu-red text-2xl font-bold text-white">
            {profile?.full_name?.[0]?.toUpperCase() ?? user.email?.[0]?.toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{profile?.full_name || 'Your Profile'}</h1>
            <p className="text-sm text-gray-400">{user.email}</p>
            {profile?.role === 'admin' && (
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-kusu-red/20 px-2 py-0.5 text-xs font-medium text-kusu-red">
                <Shield size={12} /> Admin
              </span>
            )}
          </div>
        </div>

        <form onSubmit={handleSave} className="mb-10 flex flex-col gap-3 rounded bg-kusu-black-elevated p-6">
          <label className="text-sm text-gray-300" htmlFor="fullName">
            Display name
          </label>
          <input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="rounded bg-kusu-black px-4 py-2.5 text-white outline-none ring-1 ring-white/10 focus:ring-white/40"
          />
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="w-fit rounded bg-kusu-red px-5 py-2 text-sm font-semibold text-white transition hover:bg-kusu-red-dark disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save changes'}
            </button>
            {saved && <span className="text-sm text-green-400">Saved!</span>}
          </div>
        </form>

        <h2 className="mb-3 text-lg font-semibold text-white">My List ({watchlistMovies.length})</h2>
        {watchlistMovies.length === 0 ? (
          <p className="text-sm text-gray-400">You haven't saved any titles yet.</p>
        ) : (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
            {watchlistMovies.slice(0, 12).map((movie) => (
              <MovieCard key={movie.id} movie={movie} fullWidth />
            ))}
          </div>
        )}

        <button
          onClick={async () => {
            await signOut()
            navigate('/')
          }}
          className="mt-10 rounded bg-white/10 px-5 py-2 text-sm font-medium text-white transition hover:bg-white/20"
        >
          Sign out
        </button>
      </div>
    </div>
  )
}
