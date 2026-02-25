import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

const titleMap = {
  '/dashboard': 'Dashboard',
  '/schools': 'Schools',
  '/schools/create': 'Add School',
  '/plans': 'Plans',
  '/billing': 'Billing',
  '/transactions': 'Transactions',
  '/notifications': 'Notifications',
  '/support': 'Support',
  '/settings': 'Settings',
}

export function AppLayout() {
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  const isSchoolDetails =
    location.pathname.startsWith('/schools/') && location.pathname !== '/schools/create'

  const title = isSchoolDetails ? 'School Details' : titleMap[location.pathname] || 'Super Admin'

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((prev) => !prev)} />

      {mobileSidebarOpen ? (
        <div className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden" onClick={() => setMobileSidebarOpen(false)}>
          <div className="h-full w-72" onClick={(event) => event.stopPropagation()}>
            <Sidebar mobile collapsed={false} onToggle={() => setMobileSidebarOpen(false)} />
          </div>
        </div>
      ) : null}

      <div className={`transition-all ${collapsed ? 'lg:pl-20' : 'lg:pl-64'}`}>
        <Topbar title={title} onOpenSidebar={() => setMobileSidebarOpen(true)} />
        <main className="p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
