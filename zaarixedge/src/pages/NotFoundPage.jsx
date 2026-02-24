import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-100 px-4 dark:bg-slate-950">
      <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">Error 404</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">Page not found</h1>
        <p className="mt-2 text-sm text-slate-500">The page you requested does not exist or was moved.</p>
        <Link
          to="/dashboard"
          className="mt-5 inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Go to Dashboard
        </Link>
      </div>
    </main>
  )
}
