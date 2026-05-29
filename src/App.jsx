import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/auth/ProtectedRoute.jsx'
import { AppLayout } from './components/layout/AppLayout.jsx'
import { PageLoader } from './components/shared/PageLoader.jsx'
import { LoginPage } from './pages/Login.jsx'
import { RegisterPage } from './pages/Register.jsx'

const DashboardPage = lazy(() => import('./pages/Dashboard.jsx'))
const AnalyticsPage = lazy(() => import('./pages/Analytics.jsx'))
const HabitsPage = lazy(() => import('./pages/Habits.jsx'))
const ProfilePage = lazy(() => import('./pages/Profile.jsx'))

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route
            path="/dashboard"
            element={
              <Suspense fallback={<PageLoader label="Loading dashboard…" />}>
                <DashboardPage />
              </Suspense>
            }
          />
          <Route
            path="/analytics"
            element={
              <Suspense fallback={<PageLoader label="Loading analytics…" />}>
                <AnalyticsPage />
              </Suspense>
            }
          />
          <Route
            path="/habits"
            element={
              <Suspense fallback={<PageLoader label="Loading habits…" />}>
                <HabitsPage />
              </Suspense>
            }
          />
          <Route
            path="/profile"
            element={
              <Suspense fallback={<PageLoader label="Loading profile…" />}>
                <ProfilePage />
              </Suspense>
            }
          />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default App
