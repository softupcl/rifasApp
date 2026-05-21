'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils/cn'
import { useAuth } from '@/hooks/useAuth'
import { Avatar } from '@/components/ui/Avatar'

const sidebarLinks = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: '📊',
  },
  {
    label: 'Rifas',
    href: '/dashboard/rifas',
    icon: '🎰',
  },
  {
    label: 'Pagos',
    href: '/dashboard/pagos',
    icon: '💰',
  },
  {
    label: 'Colaboradores',
    href: '/dashboard/colaboradores',
    icon: '🤝',
  },
  {
    label: 'Usuarios',
    href: '/dashboard/usuarios',
    icon: '👥',
  },
  {
    label: 'Sorteos',
    href: '/dashboard/sorteos',
    icon: '🎲',
  },
]

interface SidebarProps {
  isOpen?: boolean
  onClose?: () => void
}

export function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname()
  const { user } = useAuth()

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-50 lg:z-40 h-screen w-64 bg-white border-r border-gray-100 transition-transform duration-300 ease-in-out lg:translate-x-0 lg:pt-16',
        isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
      )}
    >
      <div className="p-6 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar
            src={user?.profile?.avatar_url}
            fallback={user?.profile?.full_name || user?.email || 'A'}
            size="md"
          />
          <div className="min-w-0">
            <p className="font-medium text-gray-900 truncate">
              {user?.profile?.full_name || 'Admin'}
            </p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-2 rounded-xl text-gray-400 hover:text-gray-900 hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100"
            aria-label="Cerrar menú"
          >
            <span className="text-lg">✕</span>
          </button>
        )}
      </div>

      <nav className="p-4 space-y-1">
        {sidebarLinks.map((link) => {
          const isActive = pathname === link.href ||
            (link.href !== '/dashboard' && pathname.startsWith(link.href + '/'))

          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all',
                isActive
                  ? 'bg-brand-50 text-brand-600'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )}
            >
              <span className="text-xl">{link.icon}</span>
              {link.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}