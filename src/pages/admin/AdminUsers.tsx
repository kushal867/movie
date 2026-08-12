import { useEffect, useState } from 'react'
import { Shield, ShieldOff } from 'lucide-react'
import AdminLayout from '@/components/AdminLayout'
import ErrorState from '@/components/ErrorState'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import type { Profile } from '@/types'

export default function AdminUsers() {
  const { user: currentUser } = useAuth()
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    setError(null)
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) setError(error.message)
    else setProfiles((data ?? []) as Profile[])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function toggleRole(profile: Profile) {
    setUpdatingId(profile.id)
    const newRole = profile.role === 'admin' ? 'user' : 'admin'
    const { error } = await supabase.from('profiles').update({ role: newRole }).eq('id', profile.id)
    if (!error) {
      setProfiles((prev) => prev.map((p) => (p.id === profile.id ? { ...p, role: newRole } : p)))
    }
    setUpdatingId(null)
  }

  return (
    <AdminLayout>
      <h1 className="mb-6 text-2xl font-bold text-white">Users</h1>

      {error && <ErrorState message={error} onRetry={load} />}

      {!error && (
        <div className="overflow-x-auto rounded-lg bg-kusu-black-elevated">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-gray-400">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Joined</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading &&
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-white/5">
                    <td className="px-4 py-3" colSpan={4}>
                      <div className="skeleton h-6 w-full rounded" />
                    </td>
                  </tr>
                ))}

              {!loading && profiles.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                    No registered users yet.
                  </td>
                </tr>
              )}

              {!loading &&
                profiles.map((profile) => (
                  <tr key={profile.id} className="border-b border-white/5 text-gray-200">
                    <td className="px-4 py-3 font-medium text-white">
                      {profile.full_name || 'Unnamed user'}
                      {profile.id === currentUser?.id && (
                        <span className="ml-2 text-xs text-gray-500">(you)</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs ${
                          profile.role === 'admin'
                            ? 'bg-kusu-red/20 text-kusu-red'
                            : 'bg-white/10 text-gray-300'
                        }`}
                      >
                        {profile.role === 'admin' ? <Shield size={12} /> : null}
                        {profile.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-400">
                      {new Date(profile.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => toggleRole(profile)}
                        disabled={updatingId === profile.id || profile.id === currentUser?.id}
                        className="inline-flex items-center gap-1.5 rounded bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20 disabled:opacity-40"
                      >
                        {profile.role === 'admin' ? (
                          <>
                            <ShieldOff size={14} /> Revoke admin
                          </>
                        ) : (
                          <>
                            <Shield size={14} /> Make admin
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  )
}
