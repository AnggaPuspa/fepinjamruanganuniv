'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Home, Calendar, LogOut, Menu, ClipboardList, Building2, Search, ChevronRight, Users } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'

export default function Sidebar() {
  const [isExpanded, setIsExpanded] = useState(true)
  const pathname = usePathname()
  const router = useRouter()

  // Menu untuk admin
  const menus = [
    { name: 'Dashboard', path: '/admin', icon: <Home size={20} /> },
    { name: 'Jadwal Ruangan', path: '/admin/jadwal', icon: <Calendar size={20} /> },
    { name: 'Kelola Permohonan', path: '/admin/permohonan', icon: <ClipboardList size={20} /> },
    { name: 'Kelola Ruangan', path: '/admin/ruangan', icon: <Building2 size={20} /> },
    { name: 'Kelola Akun', path: '/admin/kelola-akun', icon: <Users size={20} /> },
  ]

  const handleLogout = () => {
    // Menghapus token dan data user saat logout
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    router.push('/login')
  }

  return (
    <aside
      className={`hidden lg:flex flex-col ${isExpanded ? 'w-80' : 'w-20'} bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-r border-gray-200/50 dark:border-gray-700/50 transition-all duration-300 min-h-screen sticky top-0 z-30 rounded-r-2xl overflow-hidden` + ' h-screen'}
      role="navigation"
      aria-label="Sidebar"
    >
      {/* Brand Area */}
      <div className="flex items-center justify-between pt-6 px-6">
        <div className={`flex items-center gap-3 ${!isExpanded && 'justify-center'}`}>
          <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          {isExpanded && (
            <div>
              <h1 className="text-lg font-bold text-gray-800 dark:text-white tracking-tight">Primakara</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">Admin Panel</p>
            </div>
          )}
        </div>

        <button
          onClick={() => setIsExpanded((s) => !s)}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors lg:flex hidden"
          aria-label={isExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          {isExpanded ? <Menu className="text-gray-600 dark:text-gray-400" size={18} /> : <ChevronRight className="text-gray-600 dark:text-gray-400" size={18} />}
        </button>
      </div>

      {/* Search (only expanded) */}
      {isExpanded && (
        <div className="px-4 py-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" size={18} />
            <input
              type="text"
              placeholder="Cari menu..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
            />
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4" role="navigation" aria-label="Sidebar">
        <div className="space-y-1">
          {menus.map((menu) => {
            const active = pathname === menu.path
            return (
              <Link
                key={menu.name}
                href={menu.path}
                aria-current={active ? 'page' : undefined}
                className={`group relative flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${active ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-200 dark:shadow-purple-900/30' : 'text-gray-700 dark:text-gray-300 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-blue-50 dark:hover:from-gray-800 dark:hover:to-gray-800'} ${!isExpanded && 'justify-center'}`}
                title={!isExpanded ? menu.name : undefined}
              >
                <div className="flex-shrink-0 text-gray-700 dark:text-gray-300">{menu.icon}</div>
                {isExpanded && (
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="truncate">{menu.name}</span>
                    </div>
                    <p className={`text-xs mt-0.5 truncate ${active ? 'text-white/80' : 'text-gray-500 dark:text-gray-400'}`}>{menu.path.replace('/admin/', '')}</p>
                  </div>
                )}
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Logout Button */}
      <div className="px-3 py-4 border-t border-gray-200/50 dark:border-gray-700/50">
        <button
          onClick={handleLogout}
          className={`group w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 transition-all duration-200 ${!isExpanded && 'justify-center'}`}
          title={!isExpanded ? 'Logout' : undefined}
        >
          <LogOut size={20} className="flex-shrink-0" />
          {isExpanded && <span>Logout</span>}
        </button>
      </div>
    </aside>
  )
}