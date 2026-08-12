import { supabase } from './supabase'

export const MAX_VIDEO_SIZE_BYTES = 5 * 1024 * 1024 * 1024 // 5GB (R2 single-PUT limit)
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024 // 10MB

export const ACCEPTED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-matroska']
export const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/avif']

function slugify(filename: string) {
  const dot = filename.lastIndexOf('.')
  const ext = dot >= 0 ? filename.slice(dot) : ''
  const base = (dot >= 0 ? filename.slice(0, dot) : filename)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
  return `${base || 'file'}-${Date.now()}${ext}`
}

// Posters/backdrops are small and stay on Supabase Storage (fine on the free plan).
export async function uploadToBucket(bucket: 'posters', file: File, folder = '') {
  const path = folder ? `${folder}/${slugify(file.name)}` : slugify(file.name)
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  })
  if (error) throw error
  const { data } = supabase.storage.from(bucket).getPublicUrl(path)
  return { path, publicUrl: data.publicUrl }
}

export async function removeFromBucket(bucket: 'posters', path: string) {
  const { error } = await supabase.storage.from(bucket).remove([path])
  if (error) throw error
}

export function pathFromPublicUrl(bucket: 'posters', url: string | null): string | null {
  if (!url) return null
  const marker = `/object/public/${bucket}/`
  const idx = url.indexOf(marker)
  if (idx === -1) return null
  return decodeURIComponent(url.slice(idx + marker.length))
}

// Video files are too large for Supabase's free-tier 50MB upload cap, so they
// go to Cloudflare R2 instead. The browser can't hold R2's secret key, so a
// Supabase Edge Function (which checks the caller is an admin) hands back a
// short-lived signed PUT URL, and we upload the bytes straight to R2 from
// here using XHR so we get real upload-progress events.
export async function uploadVideoToR2(
  file: File,
  onProgress: (percent: number) => void
): Promise<{ publicUrl: string }> {
  const {
    data: { session },
  } = await supabase.auth.getSession()
  if (!session) throw new Error('You must be signed in to upload.')

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

  const presignRes = await fetch(`${supabaseUrl}/functions/v1/r2`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
      apikey: anonKey,
    },
    body: JSON.stringify({ action: 'presign-upload', filename: file.name, contentType: file.type }),
  })

  if (!presignRes.ok) {
    const body = await presignRes.json().catch(() => ({}))
    throw new Error(body.error || `Failed to get upload URL (${presignRes.status})`)
  }

  const { uploadUrl, publicUrl } = await presignRes.json()

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('PUT', uploadUrl)
    xhr.setRequestHeader('Content-Type', file.type)
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100))
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve()
      else reject(new Error(`Video upload failed (${xhr.status})`))
    }
    xhr.onerror = () => reject(new Error('Network error during video upload.'))
    xhr.send(file)
  })

  return { publicUrl }
}

export async function deleteVideoFromR2(videoUrl: string | null) {
  if (!videoUrl) return
  const {
    data: { session },
  } = await supabase.auth.getSession()
  if (!session) return

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

  await fetch(`${supabaseUrl}/functions/v1/r2`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
      apikey: anonKey,
    },
    body: JSON.stringify({ action: 'delete', videoUrl }),
  }).catch(() => {})
}

export function validateFile(file: File, kind: 'video' | 'image'): string | null {
  const acceptedTypes = kind === 'video' ? ACCEPTED_VIDEO_TYPES : ACCEPTED_IMAGE_TYPES
  const maxSize = kind === 'video' ? MAX_VIDEO_SIZE_BYTES : MAX_IMAGE_SIZE_BYTES
  if (!acceptedTypes.includes(file.type)) {
    return `Unsupported file type: ${file.type || 'unknown'}. Accepted: ${acceptedTypes.join(', ')}`
  }
  if (file.size > maxSize) {
    return `File too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Max ${(maxSize / (1024 * 1024)).toFixed(0)}MB.`
  }
  return null
}
