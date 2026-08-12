import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import type { Movie } from '@/types'

export function useContinueWatching() {
  const { user } = useAuth()
  const [items, setItems] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setItems([])
      setLoading(false)
      return
    }
    let mounted = true
    setLoading(true)
    supabase
      .from('watch_progress')
      .select('progress_seconds, duration_seconds, updated_at, movie:movies(*)')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })
      .limit(15)
      .then(({ data, error }) => {
        if (!mounted) return
        if (!error && data) {
          const movies = data
            .filter((row) => {
              const m = row.movie as unknown as Movie | null
              if (!m || !m.is_published) return false
              if (row.duration_seconds && row.progress_seconds >= row.duration_seconds * 0.95) {
                return false
              }
              return true
            })
            .map((row) => row.movie as unknown as Movie)
          setItems(movies)
        }
        setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [user])

  return { items, loading }
}

export function useWatchProgressFor(movieId: string | undefined) {
  const { user } = useAuth()
  const [progressSeconds, setProgressSeconds] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const lastSaved = useRef(0)

  useEffect(() => {
    if (!user || !movieId) {
      setLoaded(true)
      return
    }
    let mounted = true
    supabase
      .from('watch_progress')
      .select('progress_seconds')
      .eq('user_id', user.id)
      .eq('movie_id', movieId)
      .maybeSingle()
      .then(({ data }) => {
        if (!mounted) return
        setProgressSeconds(data?.progress_seconds ?? 0)
        setLoaded(true)
      })
    return () => {
      mounted = false
    }
  }, [user, movieId])

  const saveProgress = useCallback(
    async (currentTime: number, duration: number) => {
      if (!user || !movieId) return
      if (Math.abs(currentTime - lastSaved.current) < 5) return
      lastSaved.current = currentTime
      await supabase.from('watch_progress').upsert(
        {
          user_id: user.id,
          movie_id: movieId,
          progress_seconds: currentTime,
          duration_seconds: duration || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,movie_id' }
      )
    },
    [user, movieId]
  )

  return { progressSeconds, loaded, saveProgress }
}
