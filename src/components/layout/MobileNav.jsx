import { NavLink } from 'react-router-dom'
import { BarChart3, Home, ListChecks, User } from 'lucide-react'

const items = [
  { to: '/dashboard', label: 'Today', icon: Home },
  { to: '/analytics', label: 'Stats', icon: BarChart3 },
  { to: '/habits', label: 'Habits', icon: ListChecks },
  { to: '/profile', label: 'Profile', icon: User },
]

function linkClassName({ isActive }) {
  return [
    'flex flex-1 flex-col items-center gap-1 py-3 text-xs transition',
    isActive ? 'text-gold-400' : 'text-ink-200/70 hover:text-ink-100',
  ].join(' ')
}

export function MobileNav() {
  return (
    <nav className="mx-auto max-w-6xl px-3" aria-label="Primary navigation">
      <div className="flex">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <NavLink key={item.to} to={item.to} className={linkClassName}>
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}

