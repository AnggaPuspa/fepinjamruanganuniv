'use client'

import { useRouter, usePathname } from 'next/navigation'
import { LayoutDashboard, Building2, Clock, LogOut, Menu } from 'lucide-react'
import { useState } from 'react'
import Link from 'next/link'

export default function SidebarUser() {
  const router = useRouter()
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(true)

  const menuItems = [
    {
      name: 'Dashboard',
      icon: <LayoutDashboard size={20} />,
      path: '/user',
    },
    {
      name: 'Cek Ruangan',
      icon: <Building2 size={20} />,
      path: '/user/cek-ruangan',
    },
    {
      name: 'Riwayat',
      icon: <Clock size={20} />,
      path: '/user/riwayat',
    },
  ]

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    router.push('/login')
  }

  return (
    <aside
      className={`${
        isOpen ? 'w-64' : 'w-20'
      } bg-white border-r border-gray-200 flex flex-col transition-all duration-300 min-h-screen sticky top-0 z-20`}
    >
      {/* Top Section */}
      <div>
        {/* Logo */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-gray-200">
          {isOpen && (
            <h1 className="text-xl font-semibold text-blue-600 tracking-tight">
              Peminjaman App
            </h1>
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <Menu className="text-gray-600" size={20} />
          </button>
        </div>

        {/* Menu */}
        <nav className="flex-1 mt-4 flex flex-col gap-1 px-2">
          {menuItems.map((item) => {
            const active = pathname === item.path
            return (
              <Link
                key={item.name}
                href={item.path}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all
                  ${
                    active
                      ? 'bg-blue-50 text-blue-600 border-l-4 border-blue-500' 
                      : 'text-gray-700 hover:bg-gray-50 hover:text-blue-600'
                  }`}
              >
                {item.icon}
                {isOpen && <span>{item.name}</span>}
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Logout Section: Menggunakan mt-auto agar menempel di bagian bawah */}
      <div className="mt-auto border-t border-gray-200 px-2 py-4">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-2.5 rounded-lg w-full text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-red-600 transition"
        >
          <LogOut size={20} />
          {isOpen && <span>Logout</span>}
        </button>
      </div>
    </aside>
  )
}
