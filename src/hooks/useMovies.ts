import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { Movie } from '@/types'

interface UseMoviesResult {
  movies: Movie[]
  loading: boolean
  error: string | null
  refetch: () => void
}

export function usePublishedMovies(): UseMoviesResult {
  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let mounted = true
    setLoading(true)
    setError(null)
    supabase
      .from('movies')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!mounted) return
        if (error) setError(error.message)
        else setMovies((data ?? []) as Movie[])
        setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [tick])

  const refetch = useCallback(() => setTick((t) => t + 1), [])

  return { movies, loading, error, refetch }
}

export function useAllMovies(): UseMoviesResult {
  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let mounted = true
    setLoading(true)
    setError(null)
    supabase
      .from('movies')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!mounted) return
        if (error) setError(error.message)
        else setMovies((data ?? []) as Movie[])
        setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [tick])

  const refetch = useCallback(() => setTick((t) => t + 1), [])

  return { movies, loading, error, refetch }
}

export function useMovie(id: string | undefined) {
  const [movie, setMovie] = useState<Movie | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    let mounted = true
    setLoading(true)
    setError(null)
    supabase
      .from('movies')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!mounted) return
        if (error) setError(error.message)
        else setMovie(data as Movie | null)
        setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [id])

  return { movie, loading, error }
}

export function groupByGenre(movies: Movie[]): Record<string, Movie[]> {
  const groups: Record<string, Movie[]> = {}
  for (const movie of movies) {
    for (const genre of movie.genre ?? []) {
      if (!groups[genre]) groups[genre] = []
      groups[genre].push(movie)
    }
  }
  return groups
}
