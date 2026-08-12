import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from '@/contexts/AuthContext'
import { ProtectedRoute, AdminRoute } from '@/components/ProtectedRoute'
import Navbar from '@/components/Navbar'
import ConfigWarningBanner from '@/components/ConfigWarningBanner'

import Home from '@/pages/Home'
import MovieDetail from '@/pages/MovieDetail'
import Watch from '@/pages/Watch'
import Browse from '@/pages/Browse'
import Search from '@/pages/Search'
import MyList from '@/pages/MyList'
import Login from '@/pages/Login'
import Signup from '@/pages/Signup'
import Profile from '@/pages/Profile'

import AdminDashboard from '@/pages/admin/AdminDashboard'
import AdminUpload from '@/pages/admin/AdminUpload'
import AdminMovies from '@/pages/admin/AdminMovies'
import AdminEditMovie from '@/pages/admin/AdminEditMovie'
import AdminUsers from '@/pages/admin/AdminUsers'

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      {children}
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <ConfigWarningBanner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
          <Route path="/movie/:id" element={<PublicLayout><MovieDetail /></PublicLayout>} />
          <Route path="/watch/:id" element={<Watch />} />
          <Route path="/browse/:genre" element={<PublicLayout><Browse /></PublicLayout>} />
          <Route path="/search" element={<PublicLayout><Search /></PublicLayout>} />
          <Route
            path="/my-list"
            element={
              <PublicLayout>
                <ProtectedRoute>
                  <MyList />
                </ProtectedRoute>
              </PublicLayout>
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route
            path="/profile"
            element={
              <PublicLayout>
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              </PublicLayout>
            }
          />

          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/upload"
            element={
              <AdminRoute>
                <AdminUpload />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/movies"
            element={
              <AdminRoute>
                <AdminMovies />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/movies/:id/edit"
            element={
              <AdminRoute>
                <AdminEditMovie />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <AdminRoute>
                <AdminUsers />
              </AdminRoute>
            }
          />

          <Route path="*" element={<PublicLayout><NotFound /></PublicLayout>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-2 px-4 text-center">
      <h1 className="text-4xl font-bold text-white">404</h1>
      <p className="text-gray-400">This page doesn't exist.</p>
    </div>
  )
}
