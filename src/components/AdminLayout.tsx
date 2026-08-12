import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, Upload, Film, Users, ExternalLink } from 'lucide-react'

const LINKS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { to: '/admin/upload', label: 'Upload Movie', icon: Upload },
  { to: '/admin/movies', label: 'Manage Movies', icon: Film },
  { to: '/admin/users', label: 'Users', icon: Users },
]

export default function AdminLayout({ children }: { children: ReactNode }) {
  const location = useLocation()

  return (
    <div className="flex min-h-screen bg-kusu-black">
      <aside className="hidden w-56 shrink-0 flex-col border-r border-white/10 bg-kusu-black-soft px-4 py-6 md:flex">
        <Link to="/" className="mb-8 px-2 text-xl font-black text-kusu-red">
          KUSU <span className="text-xs font-normal text-gray-400">Admin</span>
        </Link>
        <nav className="flex flex-col gap-1">
          {LINKS.map(({ to, label, icon: Icon, exact }) => {
            const active = exact ? location.pathname === to : location.pathname.startsWith(to)
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 rounded px-3 py-2 text-sm transition ${
                  active ? 'bg-kusu-red text-white' : 'text-gray-300 hover:bg-white/5'
                }`}
              >
                <Icon size={18} />
                {label}
              </Link>
            )
          })}
        </nav>
        <Link
          to="/"
          className="mt-auto flex items-center gap-2 px-3 py-2 text-sm text-gray-400 hover:text-white"
        >
          <ExternalLink size={16} />
          View site
        </Link>
      </aside>

      <div className="flex-1 overflow-x-hidden">
        <header className="flex items-center justify-between border-b border-white/10 px-4 py-3 md:hidden">
          <Link to="/" className="text-lg font-black text-kusu-red">
            KUSU Admin
          </Link>
        </header>
        <nav className="flex gap-1 overflow-x-auto border-b border-white/10 px-4 py-2 md:hidden">
          {LINKS.map(({ to, label, exact }) => {
            const active = exact ? location.pathname === to : location.pathname.startsWith(to)
            return (
              <Link
                key={to}
                to={to}
                className={`shrink-0 rounded px-3 py-1.5 text-xs ${
                  active ? 'bg-kusu-red text-white' : 'text-gray-300'
                }`}
              >
                {label}
              </Link>
            )
          })}
        </nav>
        <main className="px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  )
}
