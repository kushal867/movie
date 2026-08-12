import { AlertTriangle } from 'lucide-react'
import { isSupabaseConfigured } from '@/lib/supabase'

export default function ConfigWarningBanner() {
  if (isSupabaseConfigured) return null

  return (
    <div className="fixed inset-x-0 bottom-0 z-[100] flex items-center justify-center gap-2 bg-yellow-900/90 px-4 py-2 text-center text-xs text-yellow-200 backdrop-blur-sm">
      <AlertTriangle size={14} className="shrink-0" />
      Supabase isn't configured yet — copy <code className="rounded bg-black/30 px-1">.env.example</code> to{' '}
      <code className="rounded bg-black/30 px-1">.env</code>, fill in your project URL/anon key, and restart the
      dev server.
    </div>
  )
}
