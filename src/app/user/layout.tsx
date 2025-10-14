'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import SidebarUser from '@/components/SidebarUser'

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Memeriksa token saat komponen dimuat
    const accessToken = localStorage.getItem('access_token')

    if (!accessToken) {
      // Jika tidak ada token, arahkan ke halaman login
      router.replace('/login')
    } else {
      // Jika token ada, selesai loading
      setIsLoading(false)
    }
  }, [router])

  if (isLoading) {
    // Menampilkan loading screen saat pengecekan autentikasi
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="w-10 h-10 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
        <p className="ml-4 text-gray-600">Memuat...</p>
      </div>
    )
  }

  return (
    <div className="flex">
      <SidebarUser />
      <main className="flex-1 bg-gray-50 min-h-screen p-6">{children}</main>
    </div>
  )
}