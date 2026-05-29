import { Outlet } from 'react-router-dom'
import { Header } from './Header.jsx'
import { MobileNav } from './MobileNav.jsx'
import { Sidebar } from './Sidebar.jsx'

export function AppLayout() {
  return (
    <div className="min-h-dvh bg-ink-950 text-ink-200">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-52 flex-col border-r border-white/10 bg-ink-950 md:flex">
        <Sidebar />
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-col md:ml-52">
        <div className="border-b border-white/10 px-4 py-4 md:px-6 md:py-5">
          <Header />
        </div>
        <main className="flex-1 overflow-y-auto px-4 py-5 pb-24 md:px-6 md:pb-6">
          <Outlet />
        </main>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-ink-950/95 backdrop-blur md:hidden">
        <MobileNav />
      </div>
    </div>
  )
}
