// Supabase Edge Function: r2
//
// The browser can't talk to Cloudflare R2 directly for writes — that would
// require shipping the R2 secret key to the client. Instead, an admin's
// browser calls this function (with their Supabase session token) to:
//   - action "presign-upload": get a short-lived signed PUT URL for a video,
//     then PUT the file bytes straight to R2 from the browser (fast, no
//     proxying through this function).
//   - action "delete": have this function delete an object from R2 directly
//     (small/instant, no need to presign).
//
// Every request is checked against the caller's `profiles.role` before any
// R2 credentials are touched.

import { createClient } from 'npm:@supabase/supabase-js@2'
import { AwsClient } from 'npm:aws4fetch@1.0.20'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

function slugify(filename: string) {
  const dot = filename.lastIndexOf('.')
  const ext = dot >= 0 ? filename.slice(dot) : ''
  const base = (dot >= 0 ? filename.slice(0, dot) : filename)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
  return `${base || 'file'}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return json({ error: 'Missing Authorization header' }, 401)

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    )

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()
    if (userError || !user) return json({ error: 'Invalid session' }, 401)

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
    if (profile?.role !== 'admin') return json({ error: 'Admin access required' }, 403)

    const accountId = Deno.env.get('R2_ACCOUNT_ID')!
    const bucket = Deno.env.get('R2_BUCKET')!
    const publicUrl = Deno.env.get('R2_PUBLIC_URL')!.replace(/\/$/, '')
    const endpoint = `https://${accountId}.r2.cloudflarestorage.com`

    const client = new AwsClient({
      accessKeyId: Deno.env.get('R2_ACCESS_KEY_ID')!,
      secretAccessKey: Deno.env.get('R2_SECRET_ACCESS_KEY')!,
      region: 'auto',
      service: 's3',
    })

    const body = await req.json()

    if (body.action === 'presign-upload') {
      const { filename, contentType } = body
      if (!filename || !contentType) return json({ error: 'filename and contentType are required' }, 400)

      const key = `videos/${slugify(filename)}`
      const objectUrl = new URL(`${endpoint}/${bucket}/${key}`)
      objectUrl.searchParams.set('X-Amz-Expires', '3600')

      const signed = await client.sign(
        new Request(objectUrl, { method: 'PUT', headers: { 'Content-Type': contentType } }),
        { aws: { signQuery: true } }
      )

      return json({
        uploadUrl: signed.url,
        publicUrl: `${publicUrl}/${key}`,
        key,
      })
    }

    if (body.action === 'delete') {
      const { videoUrl } = body
      if (!videoUrl || !videoUrl.startsWith(publicUrl)) {
        return json({ error: 'videoUrl is required and must be an R2 public URL' }, 400)
      }
      const key = decodeURIComponent(videoUrl.slice(publicUrl.length + 1))
      const objectUrl = `${endpoint}/${bucket}/${key}`

      const signed = await client.sign(new Request(objectUrl, { method: 'DELETE' }))
      const res = await fetch(signed)
      if (!res.ok && res.status !== 404) {
        return json({ error: `R2 delete failed: ${res.status}` }, 502)
      }
      return json({ success: true })
    }

    return json({ error: 'Unknown action' }, 400)
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : String(err) }, 500)
  }
})
