'use client'

import { useRouter, usePathname } from 'next/navigation'
import { LayoutDashboard, Building2, Clock, LogOut, Menu, X, Search, ChevronRight, User as UserIcon } from 'lucide-react'
import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function SidebarUser() {
  const router = useRouter()
  const pathname = usePathname()
  const [isExpanded, setIsExpanded] = useState(true)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [userInfo, setUserInfo] = useState<{ nama: string; email: string } | null>(null)

  // Load sidebar state from localStorage
  useEffect(() => {
    const savedState = localStorage.getItem('sidebar_expanded')
    if (savedState !== null) {
      setIsExpanded(JSON.parse(savedState))
    }
    // Ambil info user dari localStorage
    const userRaw = localStorage.getItem('user')
    if (userRaw) {
      try {
        const user = JSON.parse(userRaw)
        setUserInfo({ nama: user.nama || 'Mahasiswa', email: user.email || '-' })
      } catch {
        setUserInfo({ nama: 'Mahasiswa', email: '-' })
      }
    } else {
      setUserInfo({ nama: 'Mahasiswa', email: '-' })
    }
  }, [])

  // Save sidebar state to localStorage
  const toggleSidebar = () => {
    const newState = !isExpanded
    setIsExpanded(newState)
    localStorage.setItem('sidebar_expanded', JSON.stringify(newState))
  }

  const menuItems = [
    {
      name: 'Dashboard',
      icon: LayoutDashboard,
      path: '/user',
      description: 'Ringkasan aktivitas'
    },
    {
      name: 'Cek Ruangan',
      icon: Building2,
      path: '/user/cek-ruangan',
      description: 'Lihat daftar ruangan'
    },
    {
      name: 'Riwayat',
      icon: Clock,
      path: '/user/riwayat',
      description: 'Status peminjaman'
    },
        {
      name: 'Profil',
      icon: UserIcon,
      path: '/user/profile',
      description: 'Lihat profil Anda'
    },
  ]

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    localStorage.removeItem('sidebar_expanded')
    router.push('/login')
  }

  // Close mobile sidebar when route changes
  useEffect(() => {
    setIsMobileOpen(false)
  }, [pathname])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMobileOpen) {
        setIsMobileOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMobileOpen])

  const SidebarContent = () => (
    <>
    {/* Brand Area */}
  <div className="flex items-center justify-between pt-8 ml-4">
            <div className={`flex items-center gap-3 ${!isExpanded && 'justify-center'}`}>
              {/* Logo */}
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              {isExpanded && (
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h1 className="text-lg font-bold text-gray-800 dark:text-white tracking-tight">
                      Primakara
                    </h1>
                    <span className="px-2 py-0.5 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 text-xs font-semibold rounded-full">
                      Beta
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Student Portal</p>
                </div>
              )}
            </div>
            <button
              onClick={toggleSidebar}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors lg:flex hidden"
              aria-label={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
            >
              {isExpanded ? (
                <Menu className="text-gray-600 dark:text-gray-400" size={18} />
              ) : (
                <ChevronRight className="text-gray-600 dark:text-gray-400" size={18} />
              )}
            </button>
          </div>      {/* Search Bar */}
      {isExpanded && (
        <div className="px-4 py-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" size={18} />
            <input
              type="text"
              placeholder="Cari menu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
            />
          </div>
        </div>
      )}

      {/* Navigation Menu */}
      <nav className="flex-1 px-3 py-4" role="navigation" aria-label="Sidebar">
        <div className="space-y-1">
          {menuItems
            .filter(item => 
              searchQuery === '' || 
              item.name.toLowerCase().includes(searchQuery.toLowerCase())
            )
            .map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.path
              
              return (
                <Link
                  key={item.name}
                  href={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  className={`
                    group relative flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200
                    ${isActive 
                      ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-200 dark:shadow-purple-900/30' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-blue-50 dark:hover:from-gray-800 dark:hover:to-gray-800'
                    }
                    ${!isExpanded && 'justify-center'}
                  `}
                  title={!isExpanded ? item.name : undefined}
                >
                  {/* Active Indicator */}
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full" />
                  )}
                  
                  <Icon 
                    size={20} 
                    className={`flex-shrink-0 ${isActive ? 'stroke-[2.5]' : 'stroke-[2]'}`}
                  />
                  
                  {isExpanded && (
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="truncate">{item.name}</span>
                        {isActive && (
                          <ChevronRight size={16} className="flex-shrink-0 ml-2" />
                        )}
                      </div>
                      <p className={`text-xs mt-0.5 truncate ${
                        isActive ? 'text-white/80' : 'text-gray-500 dark:text-gray-400'
                      }`}>
                        {item.description}
                      </p>
                    </div>
                  )}

                  {/* Tooltip for collapsed state */}
                  {!isExpanded && (
                    <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 dark:bg-gray-700 text-white text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 shadow-xl">
                      <div className="font-medium">{item.name}</div>
                      <div className="text-xs text-gray-300 mt-0.5">{item.description}</div>
                      <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900 dark:border-r-gray-700" />
                    </div>
                  )}
                </Link>
              )
            })}
        </div>
      </nav>

      {/* User Info Section */}
      {isExpanded && (
        <div className="px-6 py-4 border-t border-gray-200/50 dark:border-gray-700/50">
          <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-xl border border-purple-100 dark:border-purple-800/30">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {userInfo?.nama ? userInfo.nama[0].toUpperCase() : 'M'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-800 dark:text-white truncate">{userInfo?.nama || 'Mahasiswa'}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{userInfo?.email || '-'}</p>
            </div>
          </div>
        </div>
      )}

      {/* Logout Button */}
      <div className="px-3 py-4 border-t border-gray-200/50 dark:border-gray-700/50">
        <button
          onClick={handleLogout}
          className={`
            group w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium
            text-gray-700 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400
            transition-all duration-200
            ${!isExpanded && 'justify-center'}
          `}
          title={!isExpanded ? 'Logout' : undefined}
        >
          <LogOut size={20} className="flex-shrink-0" />
          {isExpanded && <span>Logout</span>}

          {/* Tooltip for collapsed state */}
          {!isExpanded && (
            <div className="absolute left-full ml-2 px-3 py-2 bg-gray-900 dark:bg-gray-700 text-white text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 shadow-xl">
              Logout
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900 dark:border-r-gray-700" />
            </div>
          )}
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 p-3 bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700"
        aria-label="Open menu"
      >
        <Menu className="text-gray-600 dark:text-gray-400" size={20} />
      </button>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity"
          onClick={() => setIsMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Desktop Sidebar */}
      <aside
        className={`
          hidden lg:flex flex-col
          ${isExpanded ? 'w-80' : 'w-20'}
          bg-white/90 dark:bg-gray-900/90 backdrop-blur-md
          border-r border-gray-200/50 dark:border-gray-700/50
          transition-all duration-300 ease-in-out
          min-h-screen sticky top-0 z-30
          shadow-xl shadow-gray-200/20 dark:shadow-black/20
          rounded-r-2xl
          overflow-hidden
        ` + ' h-screen'}
        role="navigation"
        aria-label="Sidebar"
      >
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Drawer */}
      <aside
        className={`
          lg:hidden fixed top-0 left-0 z-50
          w-80 h-screen
          bg-white dark:bg-gray-900
          border-r border-gray-200 dark:border-gray-700
          shadow-2xl
          transform transition-transform duration-300 ease-in-out
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
          flex flex-col
        `}
        role="navigation"
        aria-label="Mobile Sidebar"
      >
        {/* Mobile Close Button */}
        <div className="px-6 py-6 border-b border-gray-200/50 dark:border-gray-700/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-gray-800 dark:text-white">Primakara</h1>
                <span className="px-2 py-0.5 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 text-xs font-semibold rounded-full">
                  Beta
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Student Portal</p>
            </div>
          </div>
          <button
            onClick={() => setIsMobileOpen(false)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Close menu"
          >
            <X className="text-gray-600 dark:text-gray-400" size={20} />
          </button>
        </div>
        
        <SidebarContent />
      </aside>
    </>
  )
}