import { NavLink } from 'react-router-dom'
import { BarChart3, Home, ListChecks, User } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.jsx'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: Home },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/habits', label: 'Habits', icon: ListChecks },
  { to: '/profile', label: 'Profile', icon: User },
]

function linkClassName({ isActive }) {
  return [
    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition',
    isActive
      ? 'bg-gold-500/15 text-ink-100 ring-1 ring-gold-500/30'
      : 'text-ink-200/80 hover:bg-white/5 hover:text-ink-100',
  ].join(' ')
}

export function Sidebar() {
  const { signOut, seeding } = useAuth()

  return (
    <div className="flex h-dvh flex-col overflow-y-auto px-3 py-5">
      <div className="flex items-baseline justify-between">
        <div className="font-heading text-xl font-semibold tracking-wide text-ink-100">
          Mizan
        </div>
        <div className="text-xs text-gold-400/90">ميزان</div>
      </div>

      <nav className="mt-8 flex-1 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink key={item.to} to={item.to} className={linkClassName}>
              <Icon size={18} className="text-gold-400/90" />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="mt-auto space-y-3 border-t border-white/10 pt-5">
        <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-ink-200/70">
          {seeding ? 'Seeding default habits…' : 'Signed in.'}
        </div>

        <button
          type="button"
          onClick={signOut}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-ink-100 transition hover:bg-white/10"
        >
          Sign out
        </button>
      </div>
    </div>
  )
}
