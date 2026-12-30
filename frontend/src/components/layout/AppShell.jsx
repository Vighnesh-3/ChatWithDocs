import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { FileText, MessageSquare, LogOut, BookOpen } from 'lucide-react'
import { clsx } from 'clsx'
import { useAuthStore } from '@/store/authStore'
import toast from 'react-hot-toast'

const navItems = [
  { to: '/documents', icon: FileText,      label: 'Documents' },
  { to: '/chat',      icon: MessageSquare, label: 'Chat'      },
]

export function AppShell() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    toast.success('Logged out')
    navigate('/login')
  }

  return (
    <div className="flex h-dvh overflow-hidden">
      {/* ── Sidebar ─────────────────────────────────────────────── */}
      <aside className="w-60 shrink-0 flex flex-col bg-surface-1 border-r border-surface-3">
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-surface-3">
          <div className="w-8 h-8 rounded-lg bg-brand/20 flex items-center justify-center">
            <BookOpen size={16} className="text-brand" />
          </div>
          <span className="font-semibold text-ink tracking-tight">ChatWithDocs</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'bg-brand/15 text-brand'
                    : 'text-ink-muted hover:text-ink hover:bg-surface-2'
                )
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User / logout */}
        <div className="px-3 pb-4 border-t border-surface-3 pt-3">
          <div className="px-3 py-2 mb-1">
            <p className="text-sm font-medium text-ink truncate">{user?.fullName}</p>
            <p className="text-xs text-ink-faint truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-ink-muted hover:text-danger hover:bg-danger/10 transition-all duration-150"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      {/* ── Main content ─────────────────────────────────────────── */}
      <main className="flex-1 overflow-auto bg-surface">
        <Outlet />
      </main>
    </div>
  )
}
