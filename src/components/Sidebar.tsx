'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Home, Calendar, Clock, LogOut, Menu, ClipboardList, Building2 } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'

export default function Sidebar() {
  const [open, setOpen] = useState(true)
  const pathname = usePathname()
  const router = useRouter()

  // Menu untuk admin
  const menus = [
    { name: 'Dashboard', path: '/admin', icon: <Home size={20} /> },
    { name: 'Jadwal Ruangan', path: '/admin/jadwal', icon: <Calendar size={20} /> },
    { name: 'Kelola Permohonan', path: '/admin/permohonan', icon: <ClipboardList size={20} /> },
    { name: 'Kelola Ruangan', path: '/admin/ruangan', icon: <Building2 size={20} /> },
  ]

  const handleLogout = () => {
    // Menghapus token dan data user saat logout
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    router.push('/login')
  }

  return (
    <aside
      className={`${
        open ? 'w-64' : 'w-20'
      } bg-white border-r border-gray-200 flex flex-col transition-all duration-300`}
    >
      {/* Header / Logo */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-gray-200">
        {open && (
          <h1 className="text-xl font-semibold text-blue-600 tracking-tight">
            Admin Panel
          </h1>
        )}
        <button
          onClick={() => setOpen(!open)}
          className="p-2 rounded-lg hover:bg-gray-100"
        >
          <Menu className="text-gray-600" size={20} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 mt-4 flex flex-col gap-1 px-2">
        {menus.map(menu => {
          const active = pathname === menu.path
          return (
            <Link
              key={menu.name}
              href={menu.path}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all
                ${
                  active
                    ? 'bg-blue-50 text-blue-600 border-l-4 border-blue-500'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-blue-600'
                }`}
            >
              {menu.icon}
              {open && <span>{menu.name}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Footer / Logout */}
      <div className="mt-auto border-t border-gray-200 px-2 py-4">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-2.5 rounded-lg w-full text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-red-600 transition"
        >
          <LogOut size={20} />
          {open && <span>Logout</span>}
        </button>
      </div>
    </aside>
  )
}