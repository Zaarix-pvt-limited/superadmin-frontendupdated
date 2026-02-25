import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './ProtectedRoute'
import { AppLayout } from '../components/layout/AppLayout'

const LoginPage = lazy(() => import('../features/auth/LoginPage').then((m) => ({ default: m.LoginPage })))
const DashboardPage = lazy(() => import('../pages/DashboardPage').then((m) => ({ default: m.DashboardPage })))
const SchoolsPage = lazy(() => import('../pages/SchoolsPage').then((m) => ({ default: m.SchoolsPage })))
const SchoolCreatePage = lazy(() => import('../pages/SchoolCreatePage').then((m) => ({ default: m.SchoolCreatePage })))
const SchoolDetailsPage = lazy(() => import('../pages/SchoolDetailsPage').then((m) => ({ default: m.SchoolDetailsPage })))
const PlansPage = lazy(() => import('../pages/PlansPage').then((m) => ({ default: m.PlansPage })))
const BillingPage = lazy(() => import('../pages/BillingPage').then((m) => ({ default: m.BillingPage })))
const TransactionsPage = lazy(() => import('../pages/TransactionsPage').then((m) => ({ default: m.TransactionsPage })))
const NotificationsPage = lazy(() => import('../pages/NotificationsPage').then((m) => ({ default: m.NotificationsPage })))
const SupportPage = lazy(() => import('../pages/SupportPage').then((m) => ({ default: m.SupportPage })))
const SettingsPage = lazy(() => import('../pages/SettingsPage').then((m) => ({ default: m.SettingsPage })))
const NotFoundPage = lazy(() => import('../pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })))

function RouteLoader() {
  return (
    <div className="grid min-h-[50vh] place-items-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-300 border-t-blue-600 dark:border-slate-700 dark:border-t-blue-500" />
    </div>
  )
}

export function AppRouter() {
  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes>
        <Route path="/auth/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/schools" element={<SchoolsPage />} />
            <Route path="/schools/create" element={<SchoolCreatePage />} />
            <Route path="/schools/:id" element={<SchoolDetailsPage />} />
            <Route path="/plans" element={<PlansPage />} />
            <Route path="/billing" element={<BillingPage />} />
            <Route path="/transactions" element={<TransactionsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
