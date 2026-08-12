import { useState } from 'react'
import type { FormEvent } from 'react'
import { UploadCloud, Loader2, X } from 'lucide-react'
import { GENRES } from '@/types'
import type { Movie } from '@/types'
import { validateFile } from '@/lib/storage'

export interface MovieFormValues {
  title: string
  description: string
  genre: string[]
  release_year: string
  duration_minutes: string
  cast_members: string
  is_featured: boolean
  is_published: boolean
}

export interface MovieFormFiles {
  video: File | null
  poster: File | null
  backdrop: File | null
}

interface MovieFormProps {
  initial?: Movie
  submitLabel: string
  requireVideo?: boolean
  requirePoster?: boolean
  saving: boolean
  progressLabel?: string | null
  progressPercent?: number | null
  onSubmit: (values: MovieFormValues, files: MovieFormFiles) => Promise<void> | void
}

function toFormValues(movie?: Movie): MovieFormValues {
  return {
    title: movie?.title ?? '',
    description: movie?.description ?? '',
    genre: movie?.genre ?? [],
    release_year: movie?.release_year ? String(movie.release_year) : '',
    duration_minutes: movie?.duration_minutes ? String(movie.duration_minutes) : '',
    cast_members: movie?.cast_members?.join(', ') ?? '',
    is_featured: movie?.is_featured ?? false,
    is_published: movie?.is_published ?? false,
  }
}

export default function MovieForm({
  initial,
  submitLabel,
  requireVideo = false,
  requirePoster = false,
  saving,
  progressLabel,
  progressPercent,
  onSubmit,
}: MovieFormProps) {
  const [values, setValues] = useState<MovieFormValues>(toFormValues(initial))
  const [files, setFiles] = useState<MovieFormFiles>({ video: null, poster: null, backdrop: null })
  const [errors, setErrors] = useState<Record<string, string>>({})

  function set<K extends keyof MovieFormValues>(key: K, value: MovieFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }))
  }

  function toggleGenre(genre: string) {
    setValues((v) =>
      v.genre.includes(genre) ? { ...v, genre: v.genre.filter((g) => g !== genre) } : { ...v, genre: [...v.genre, genre] }
    )
  }

  function handleFile(kind: keyof MovieFormFiles, kindType: 'video' | 'image', file: File | null) {
    if (!file) {
      setFiles((f) => ({ ...f, [kind]: null }))
      return
    }
    const err = validateFile(file, kindType)
    setErrors((e) => ({ ...e, [kind]: err ?? '' }))
    if (!err) setFiles((f) => ({ ...f, [kind]: file }))
  }

  function validate(): boolean {
    const newErrors: Record<string, string> = {}
    if (!values.title.trim()) newErrors.title = 'Title is required.'
    if (!values.description.trim()) newErrors.description = 'Description is required.'
    if (values.genre.length === 0) newErrors.genre = 'Select at least one genre.'
    if (!values.release_year || Number(values.release_year) < 1900)
      newErrors.release_year = 'Enter a valid release year.'
    if (!values.duration_minutes || Number(values.duration_minutes) <= 0)
      newErrors.duration_minutes = 'Enter a valid duration in minutes.'
    if (requireVideo && !files.video) newErrors.video = 'A video file is required.'
    if (requirePoster && !files.poster) newErrors.poster = 'A poster image is required.'

    setErrors((e) => ({ ...e, ...newErrors }))
    return Object.keys(newErrors).length === 0
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!validate()) return
    await onSubmit(values, files)
  }

  const inputClass =
    'w-full rounded bg-kusu-black px-4 py-2.5 text-white outline-none ring-1 ring-white/10 focus:ring-white/40'
  const labelClass = 'mb-1.5 block text-sm font-medium text-gray-300'
  const errorClass = 'mt-1 text-xs text-red-400'

  return (
    <form onSubmit={handleSubmit} className="flex max-w-3xl flex-col gap-6">
      <div>
        <label className={labelClass} htmlFor="title">
          Title *
        </label>
        <input
          id="title"
          className={inputClass}
          value={values.title}
          onChange={(e) => set('title', e.target.value)}
        />
        {errors.title && <p className={errorClass}>{errors.title}</p>}
      </div>

      <div>
        <label className={labelClass} htmlFor="description">
          Description *
        </label>
        <textarea
          id="description"
          rows={4}
          className={inputClass}
          value={values.description}
          onChange={(e) => set('description', e.target.value)}
        />
        {errors.description && <p className={errorClass}>{errors.description}</p>}
      </div>

      <div>
        <label className={labelClass}>Genre(s) *</label>
        <div className="flex flex-wrap gap-2">
          {GENRES.map((g) => (
            <button
              type="button"
              key={g}
              onClick={() => toggleGenre(g)}
              className={`rounded-full px-3 py-1.5 text-xs transition ${
                values.genre.includes(g)
                  ? 'bg-kusu-red text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
        {errors.genre && <p className={errorClass}>{errors.genre}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="release_year">
            Release Year *
          </label>
          <input
            id="release_year"
            type="number"
            className={inputClass}
            value={values.release_year}
            onChange={(e) => set('release_year', e.target.value)}
          />
          {errors.release_year && <p className={errorClass}>{errors.release_year}</p>}
        </div>
        <div>
          <label className={labelClass} htmlFor="duration_minutes">
            Duration (minutes) *
          </label>
          <input
            id="duration_minutes"
            type="number"
            className={inputClass}
            value={values.duration_minutes}
            onChange={(e) => set('duration_minutes', e.target.value)}
          />
          {errors.duration_minutes && <p className={errorClass}>{errors.duration_minutes}</p>}
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="cast_members">
          Cast (comma-separated, optional)
        </label>
        <input
          id="cast_members"
          className={inputClass}
          placeholder="e.g. Jane Doe, John Smith"
          value={values.cast_members}
          onChange={(e) => set('cast_members', e.target.value)}
        />
      </div>

      <FileField
        label={`Video file${requireVideo ? ' *' : ''}`}
        accept="video/mp4,video/webm,video/quicktime,video/x-matroska"
        file={files.video}
        currentUrl={initial?.video_url}
        error={errors.video}
        onChange={(f) => handleFile('video', 'video', f)}
      />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <FileField
          label={`Poster image${requirePoster ? ' *' : ''}`}
          accept="image/png,image/jpeg,image/webp,image/avif"
          file={files.poster}
          currentUrl={initial?.poster_url}
          error={errors.poster}
          onChange={(f) => handleFile('poster', 'image', f)}
          preview
        />
        <FileField
          label="Backdrop / banner image"
          accept="image/png,image/jpeg,image/webp,image/avif"
          file={files.backdrop}
          currentUrl={initial?.backdrop_url}
          error={errors.backdrop}
          onChange={(f) => handleFile('backdrop', 'image', f)}
          preview
        />
      </div>

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm text-gray-200">
          <input
            type="checkbox"
            checked={values.is_featured}
            onChange={(e) => set('is_featured', e.target.checked)}
            className="h-4 w-4 accent-kusu-red"
          />
          Feature on homepage hero
        </label>
        <label className="flex items-center gap-2 text-sm text-gray-200">
          <input
            type="checkbox"
            checked={values.is_published}
            onChange={(e) => set('is_published', e.target.checked)}
            className="h-4 w-4 accent-kusu-red"
          />
          Published (visible to users)
        </label>
      </div>

      {saving && typeof progressPercent === 'number' && (
        <div className="max-w-sm">
          <div className="mb-1 flex items-center justify-between text-xs text-gray-400">
            <span>{progressLabel ?? 'Uploading…'}</span>
            <span>{progressPercent}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-kusu-red transition-[width] duration-200"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded bg-kusu-red px-6 py-3 font-semibold text-white transition hover:bg-kusu-red-dark disabled:opacity-60"
        >
          {saving && <Loader2 size={18} className="animate-spin" />}
          {saving ? progressLabel ?? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  )
}

function FileField({
  label,
  accept,
  file,
  currentUrl,
  error,
  preview = false,
  onChange,
}: {
  label: string
  accept: string
  file: File | null
  currentUrl?: string | null
  error?: string
  preview?: boolean
  onChange: (file: File | null) => void
}) {
  const previewUrl = file ? URL.createObjectURL(file) : currentUrl

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-gray-300">{label}</label>
      <div className="flex items-center gap-3">
        <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded border border-dashed border-white/20 px-4 py-6 text-sm text-gray-400 transition hover:border-white/40 hover:text-gray-200">
          <UploadCloud size={18} />
          {file ? file.name : 'Choose file'}
          <input
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => onChange(e.target.files?.[0] ?? null)}
          />
        </label>
        {file && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-gray-400 hover:text-white"
            aria-label="Remove file"
          >
            <X size={18} />
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
      {preview && previewUrl && (
        <img src={previewUrl} alt="Preview" className="mt-2 h-24 w-40 rounded object-cover" />
      )}
    </div>
  )
}
