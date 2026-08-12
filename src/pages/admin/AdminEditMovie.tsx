import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AdminLayout from '@/components/AdminLayout'
import MovieForm, { type MovieFormFiles, type MovieFormValues } from '@/components/admin/MovieForm'
import ErrorState from '@/components/ErrorState'
import { DetailSkeleton } from '@/components/Skeletons'
import { useMovie } from '@/hooks/useMovies'
import { supabase } from '@/lib/supabase'
import { uploadToBucket, uploadVideoToR2, deleteVideoFromR2, removeFromBucket, pathFromPublicUrl } from '@/lib/storage'

export default function AdminEditMovie() {
  const { id } = useParams<{ id: string }>()
  const { movie, loading, error: loadError } = useMovie(id)
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const [progressLabel, setProgressLabel] = useState<string | null>(null)
  const [progressPercent, setProgressPercent] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(values: MovieFormValues, files: MovieFormFiles) {
    if (!movie) return
    setSaving(true)
    setError(null)
    setProgressPercent(null)
    try {
      let videoUrl = movie.video_url
      if (files.video) {
        setProgressLabel('Replacing video…')
        setProgressPercent(0)
        const oldVideoUrl = movie.video_url
        const uploaded = await uploadVideoToR2(files.video, setProgressPercent)
        videoUrl = uploaded.publicUrl
        setProgressPercent(null)
        await deleteVideoFromR2(oldVideoUrl)
      }

      let posterUrl = movie.poster_url
      if (files.poster) {
        setProgressLabel('Replacing poster…')
        const oldPath = pathFromPublicUrl('posters', movie.poster_url)
        const uploaded = await uploadToBucket('posters', files.poster, 'poster')
        posterUrl = uploaded.publicUrl
        if (oldPath) await removeFromBucket('posters', oldPath).catch(() => {})
      }

      let backdropUrl = movie.backdrop_url
      if (files.backdrop) {
        setProgressLabel('Replacing backdrop…')
        const oldPath = pathFromPublicUrl('posters', movie.backdrop_url)
        const uploaded = await uploadToBucket('posters', files.backdrop, 'backdrop')
        backdropUrl = uploaded.publicUrl
        if (oldPath) await removeFromBucket('posters', oldPath).catch(() => {})
      }

      setProgressLabel('Saving changes…')
      const castMembers = values.cast_members
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)

      const { error: updateError } = await supabase
        .from('movies')
        .update({
          title: values.title,
          description: values.description,
          genre: values.genre,
          release_year: Number(values.release_year),
          duration_minutes: Number(values.duration_minutes),
          cast_members: castMembers,
          poster_url: posterUrl,
          backdrop_url: backdropUrl,
          video_url: videoUrl,
          is_featured: values.is_featured,
          is_published: values.is_published,
        })
        .eq('id', movie.id)

      if (updateError) throw updateError

      navigate('/admin/movies')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save changes.')
    } finally {
      setSaving(false)
      setProgressLabel(null)
      setProgressPercent(null)
    }
  }

  if (loading) {
    return (
      <AdminLayout>
        <DetailSkeleton />
      </AdminLayout>
    )
  }

  if (loadError || !movie) {
    return (
      <AdminLayout>
        <ErrorState message={loadError ?? 'Movie not found.'} />
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <h1 className="mb-6 text-2xl font-bold text-white">Edit Movie</h1>
      {error && (
        <div className="mb-4 max-w-3xl rounded bg-red-900/40 px-4 py-3 text-sm text-red-300">{error}</div>
      )}
      <MovieForm
        initial={movie}
        submitLabel="Save Changes"
        saving={saving}
        progressLabel={progressLabel}
        progressPercent={progressPercent}
        onSubmit={handleSubmit}
      />
    </AdminLayout>
  )
}
