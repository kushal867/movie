export type UserRole = 'user' | 'admin'

export interface Profile {
  id: string
  full_name: string | null
  avatar_url: string | null
  role: UserRole
  created_at: string
}

export interface Movie {
  id: string
  title: string
  description: string | null
  genre: string[]
  release_year: number | null
  duration_minutes: number | null
  cast_members: string[] | null
  poster_url: string | null
  backdrop_url: string | null
  video_url: string | null
  is_featured: boolean
  is_published: boolean
  created_at: string
}

export type MovieInput = Omit<Movie, 'id' | 'created_at'>

export interface WatchlistItem {
  id: string
  user_id: string
  movie_id: string
  created_at: string
  movie?: Movie
}

export interface WatchProgress {
  id: string
  user_id: string
  movie_id: string
  progress_seconds: number
  duration_seconds: number | null
  updated_at: string
  movie?: Movie
}

export const GENRES = [
  'Action',
  'Comedy',
  'Drama',
  'Horror',
  'Sci-Fi',
  'Romance',
  'Thriller',
  'Documentary',
  'Animation',
  'Fantasy',
] as const
