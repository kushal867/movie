import type { ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { Loader2, ShieldAlert } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-kusu-black">
        <Loader2 className="animate-spin text-kusu-red" size={40} />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <>{children}</>
}

export function AdminRoute({ children }: { children: ReactNode }) {
  const { user, profile, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-kusu-black">
        <Loader2 className="animate-spin text-kusu-red" size={40} />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (profile?.role !== 'admin') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-kusu-black px-4 text-center">
        <ShieldAlert className="text-kusu-red" size={40} />
        <h1 className="text-xl font-bold text-white">Admin access required</h1>
        <p className="max-w-sm text-sm text-gray-400">
          Signed in as <span className="text-gray-200">{user.email}</span>, but this account doesn't have the
          admin role yet. Ask an existing admin to promote it, or run the promotion SQL from the README.
        </p>
        <Link
          to="/"
          className="mt-2 rounded bg-white/10 px-5 py-2 text-sm font-medium text-white transition hover:bg-white/20"
        >
          Back to home
        </Link>
      </div>
    )
  }

  return <>{children}</>
}
