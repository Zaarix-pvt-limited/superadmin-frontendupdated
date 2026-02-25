import { NavLink } from 'react-router-dom'

const icons = {
  dashboard: (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z" />
    </svg>
  ),
  schools: (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 9l9-5 9 5-9 5-9-5Z" />
      <path d="M7 12v6m10-6v6M4 20h16" />
    </svg>
  ),
  plans: (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 3h12l3 6-3 6H6L3 9l3-6Z" />
      <path d="M10 9h4M9 15h6" />
    </svg>
  ),
  billing: (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 10h18" />
    </svg>
  ),
  transactions: (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 7h11M4 17h11" />
      <path d="M17 4l3 3-3 3M17 14l3 3-3 3" />
    </svg>
  ),
  notifications: (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 8a6 6 0 0 1 12 0v4l2 3H4l2-3Z" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </svg>
  ),
  support: (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 2-2.5 2-2.5 4" />
      <path d="M12 17h.01" />
    </svg>
  ),
  settings: (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 8a4 4 0 1 0 4 4 4 4 0 0 0-4-4Z" />
      <path d="M4 12a8 8 0 0 1 .1-1.3l-1.6-1.2 2-3.4 1.9.7A8 8 0 0 1 8 5.4L8.3 3h4l.3 2.4a8 8 0 0 1 1.6.7l1.9-.7 2 3.4-1.6 1.2A8 8 0 0 1 20 12a8 8 0 0 1-.1 1.3l1.6 1.2-2 3.4-1.9-.7a8 8 0 0 1-1.6.7l-.3 2.4h-4l-.3-2.4a8 8 0 0 1-1.6-.7l-1.9.7-2-3.4 1.6-1.2A8 8 0 0 1 4 12Z" />
    </svg>
  ),
}

const menu = [
  { to: '/dashboard', label: 'Dashboard', icon: icons.dashboard },
  { to: '/schools', label: 'Schools', icon: icons.schools },
  { to: '/plans', label: 'Plans', icon: icons.plans },
  { to: '/billing', label: 'Billing', icon: icons.billing },
  { to: '/transactions', label: 'Transactions', icon: icons.transactions },
  { to: '/notifications', label: 'Notifications', icon: icons.notifications },
  { to: '/support', label: 'Support', icon: icons.support },
  { to: '/settings', label: 'Settings', icon: icons.settings },
]

export function Sidebar({ collapsed, onToggle, mobile = false }) {
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-30 border-r border-slate-200 bg-white transition-all dark:border-slate-800 dark:bg-slate-950 ${
        mobile ? 'block w-72' : 'hidden lg:block'
      } ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4 dark:border-slate-800">
          <div className={`${collapsed ? 'hidden' : 'block'}`}>
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">Zaarix Edge</p>
            <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">Super Admin</h1>
          </div>
          <button
            type="button"
            onClick={onToggle}
            className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {collapsed ? '>' : '<'}
          </button>
        </div>
        <nav className="flex-1 p-3">
          <ul className="space-y-1">
            {menu.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                    }`
                  }
                  title={collapsed ? item.label : ''}
                >
                  <span className="shrink-0">{item.icon}</span>
                  <span className={collapsed ? 'hidden' : 'block'}>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </aside>
  )
}


