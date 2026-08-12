import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, Menu, X, User as UserIcon } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Action', to: '/browse/Action' },
  { label: 'Comedy', to: '/browse/Comedy' },
  { label: 'Drama', to: '/browse/Drama' },
  { label: 'My List', to: '/my-list' },
]

export default function Navbar() {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed top-0 z-50 w-full transition-colors duration-300 ${
        scrolled || mobileOpen ? 'bg-kusu-black' : 'bg-gradient-to-b from-black/80 to-transparent'
      }`}
    >
      <div className="flex items-center justify-between px-4 py-3 md:px-10">
        <div className="flex items-center gap-8">
          <Link to="/" className="text-2xl font-black tracking-tight text-kusu-red">
            KUSU
          </Link>
          <nav className="hidden items-center gap-5 md:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-sm text-gray-200 transition hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <Link
            to="/search"
            aria-label="Search"
            className="text-gray-200 transition hover:text-white"
          >
            <Search size={20} />
          </Link>

          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex h-8 w-8 items-center justify-center rounded bg-kusu-red text-sm font-semibold text-white"
              >
                {profile?.full_name?.[0]?.toUpperCase() ?? <UserIcon size={16} />}
              </button>
              {menuOpen && (
                <div
                  className="absolute right-0 mt-2 w-48 rounded border border-white/10 bg-kusu-black-soft py-2 shadow-xl"
                  onMouseLeave={() => setMenuOpen(false)}
                >
                  <Link
                    to="/profile"
                    className="block px-4 py-2 text-sm text-gray-200 hover:bg-white/5"
                    onClick={() => setMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  <Link
                    to="/my-list"
                    className="block px-4 py-2 text-sm text-gray-200 hover:bg-white/5"
                    onClick={() => setMenuOpen(false)}
                  >
                    My List
                  </Link>
                  {profile?.role === 'admin' && (
                    <Link
                      to="/admin"
                      className="block px-4 py-2 text-sm text-gray-200 hover:bg-white/5"
                      onClick={() => setMenuOpen(false)}
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    onClick={async () => {
                      setMenuOpen(false)
                      await signOut()
                      navigate('/')
                    }}
                    className="block w-full px-4 py-2 text-left text-sm text-gray-200 hover:bg-white/5"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded bg-kusu-red px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-kusu-red-dark"
            >
              Sign In
            </Link>
          )}

          <button
            className="text-gray-200 md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="flex flex-col gap-1 border-t border-white/10 px-4 py-3 md:hidden">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="rounded px-2 py-2 text-sm text-gray-200 hover:bg-white/5"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  )
}
