import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'

export default function Signup() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (!fullName || !email || !password) {
      setError('Please fill in all fields.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    setLoading(true)
    const { error } = await signUp(email, password, fullName)
    setLoading(false)
    if (error) {
      setError(error)
      return
    }
    setSuccess(true)
    setTimeout(() => navigate('/'), 1500)
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-kusu-black px-4">
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-kusu-black to-kusu-black" />
      <Link to="/" className="absolute left-6 top-6 text-2xl font-black text-kusu-red">
        KUSU
      </Link>
      <div className="relative z-10 w-full max-w-md rounded-md bg-black/75 p-8 md:p-12">
        <h1 className="mb-6 text-2xl font-bold text-white md:text-3xl">Sign Up</h1>
        {success ? (
          <p className="text-sm text-green-400">Account created! Redirecting…</p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && (
              <div className="rounded bg-yellow-900/40 px-3 py-2 text-sm text-yellow-300">{error}</div>
            )}
            <input
              type="text"
              placeholder="Full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="rounded bg-kusu-black-elevated px-4 py-3 text-white placeholder-gray-400 outline-none ring-1 ring-white/10 focus:ring-white/40"
              autoComplete="name"
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded bg-kusu-black-elevated px-4 py-3 text-white placeholder-gray-400 outline-none ring-1 ring-white/10 focus:ring-white/40"
              autoComplete="email"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded bg-kusu-black-elevated px-4 py-3 text-white placeholder-gray-400 outline-none ring-1 ring-white/10 focus:ring-white/40"
              autoComplete="new-password"
            />
            <button
              type="submit"
              disabled={loading}
              className="mt-2 rounded bg-kusu-red py-3 font-semibold text-white transition hover:bg-kusu-red-dark disabled:opacity-60"
            >
              {loading ? 'Creating account…' : 'Sign Up'}
            </button>
          </form>
        )}
        <p className="mt-6 text-sm text-gray-400">
          Already have an account?{' '}
          <Link to="/login" className="text-white hover:underline">
            Sign in
          </Link>
          .
        </p>
      </div>
    </div>
  )
}
