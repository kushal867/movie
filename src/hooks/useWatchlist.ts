import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import type { Movie } from '@/types'

export function useWatchlist() {
  const { user } = useAuth()
  const [movies, setMovies] = useState<Movie[]>([])
  const [ids, setIds] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!user) {
      setMovies([])
      setIds(new Set())
      setLoading(false)
      return
    }
    setLoading(true)
    const { data, error } = await supabase
      .from('watchlist')
      .select('movie_id, movie:movies(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    if (!error && data) {
      const list = data
        .map((row) => row.movie as unknown as Movie)
        .filter((m): m is Movie => Boolean(m))
      setMovies(list)
      setIds(new Set(data.map((row) => row.movie_id as string)))
    }
    setLoading(false)
  }, [user])

  useEffect(() => {
    load()
  }, [load])

  const toggle = useCallback(
    async (movieId: string) => {
      if (!user) return
      if (ids.has(movieId)) {
        await supabase.from('watchlist').delete().eq('user_id', user.id).eq('movie_id', movieId)
      } else {
        await supabase.from('watchlist').insert({ user_id: user.id, movie_id: movieId })
      }
      await load()
    },
    [user, ids, load]
  )

  return { movies, ids, loading, toggle, refetch: load }
}
