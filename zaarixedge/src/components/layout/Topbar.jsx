import { analytics } from '../../data/mockData'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { Button } from '../ui/Button'

export function Topbar({ title, onOpenSidebar }) {
  const { theme, toggleTheme } = useTheme()
  const { user, logout } = useAuth()

  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90 lg:px-6">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-md bg-slate-100 px-2 py-1 text-sm dark:bg-slate-800 lg:hidden"
        >
          Menu
        </button>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
      </div>

      <div className="hidden flex-1 justify-center md:flex">
        <input
          readOnly
          value="Quick Search (Ctrl + K)"
          className="w-full max-w-sm cursor-not-allowed rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"
        />
      </div>

      <div className="flex items-center gap-3">
        <div className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300">
          {analytics.renewalAlerts} renewals pending
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          className="group inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:shadow dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          aria-label="Toggle light or dark theme"
        >
          <span className="relative inline-flex h-6 w-11 items-center rounded-full bg-slate-200 transition dark:bg-slate-700">
            <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform dark:translate-x-5 dark:bg-slate-950" />
          </span>
          <span className="flex items-center gap-1">
            {theme === 'dark' ? (
              <>
                <svg className="h-4 w-4 text-amber-400" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 18a6 6 0 1 0-6-6 6 6 0 0 0 6 6Zm0-14a1 1 0 0 1 1 1v1a1 1 0 1 1-2 0V5a1 1 0 0 1 1-1Zm0 14a1 1 0 0 1 1 1v1a1 1 0 1 1-2 0v-1a1 1 0 0 1 1-1Zm10-6a1 1 0 0 1-1 1h-1a1 1 0 1 1 0-2h1a1 1 0 0 1 1 1ZM4 12a1 1 0 0 1-1 1H2a1 1 0 1 1 0-2h1a1 1 0 0 1 1 1Zm14.95-6.95a1 1 0 0 1 0 1.41l-.7.7a1 1 0 0 1-1.41-1.41l.7-.7a1 1 0 0 1 1.41 0ZM6.16 17.84a1 1 0 0 1 0 1.41l-.7.7a1 1 0 0 1-1.41-1.41l.7-.7a1 1 0 0 1 1.41 0Zm12.09 1.41a1 1 0 0 1-1.41 0l-.7-.7a1 1 0 1 1 1.41-1.41l.7.7a1 1 0 0 1 0 1.41ZM6.16 6.16a1 1 0 0 1-1.41 0l-.7-.7A1 1 0 1 1 5.45 4l.7.7a1 1 0 0 1 0 1.41Z" />
                </svg>
                Light
              </>
            ) : (
              <>
                <svg className="h-4 w-4 text-indigo-500" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M21 14.5A8.5 8.5 0 0 1 9.5 3a1 1 0 0 0-1.06 1.47A7.5 7.5 0 1 0 19.53 15.56 1 1 0 0 0 21 14.5Z" />
                </svg>
                Dark
              </>
            )}
          </span>
        </button>
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{user?.name || 'Admin'}</p>
          <p className="text-xs text-slate-500">{user?.email}</p>
        </div>
        <Button variant="ghost" onClick={logout}>
          Logout
        </Button>
      </div>
    </header>
  )
}
