import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminLayout from '@/components/AdminLayout'
import MovieForm, { type MovieFormFiles, type MovieFormValues } from '@/components/admin/MovieForm'
import { supabase } from '@/lib/supabase'
import { uploadToBucket, uploadVideoToR2 } from '@/lib/storage'

export default function AdminUpload() {
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const [progressLabel, setProgressLabel] = useState<string | null>(null)
  const [progressPercent, setProgressPercent] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(values: MovieFormValues, files: MovieFormFiles) {
    setSaving(true)
    setError(null)
    setProgressPercent(null)
    try {
      let video: { publicUrl: string } | null = null
      if (files.video) {
        setProgressLabel('Uploading video…')
        setProgressPercent(0)
        video = await uploadVideoToR2(files.video, setProgressPercent)
        setProgressPercent(null)
      }

      setProgressLabel('Uploading poster…')
      const poster = files.poster ? await uploadToBucket('posters', files.poster, 'poster') : null

      setProgressLabel('Uploading backdrop…')
      const backdrop = files.backdrop ? await uploadToBucket('posters', files.backdrop, 'backdrop') : null

      setProgressLabel('Saving movie…')
      const castMembers = values.cast_members
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)

      const { error: insertError } = await supabase.from('movies').insert({
        title: values.title,
        description: values.description,
        genre: values.genre,
        release_year: Number(values.release_year),
        duration_minutes: Number(values.duration_minutes),
        cast_members: castMembers,
        poster_url: poster?.publicUrl ?? null,
        backdrop_url: backdrop?.publicUrl ?? null,
        video_url: video?.publicUrl ?? null,
        is_featured: values.is_featured,
        is_published: values.is_published,
      })

      if (insertError) throw insertError

      navigate('/admin/movies')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload movie.')
    } finally {
      setSaving(false)
      setProgressLabel(null)
      setProgressPercent(null)
    }
  }

  return (
    <AdminLayout>
      <h1 className="mb-6 text-2xl font-bold text-white">Upload Movie</h1>
      {error && (
        <div className="mb-4 max-w-3xl rounded bg-red-900/40 px-4 py-3 text-sm text-red-300">{error}</div>
      )}
      <MovieForm
        submitLabel="Upload Movie"
        requireVideo
        requirePoster
        saving={saving}
        progressLabel={progressLabel}
        progressPercent={progressPercent}
        onSubmit={handleSubmit}
      />
    </AdminLayout>
  )
}
