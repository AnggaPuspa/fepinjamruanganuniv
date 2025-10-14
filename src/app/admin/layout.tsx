'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Sidebar from '@/components/Sidebar'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    const accessToken = localStorage.getItem('access_token')
    const user = localStorage.getItem('user')

    if (!accessToken || !user) {
      router.replace('/login')
      return
    }

    const userData = JSON.parse(user)
    if (userData.role !== 'admin') {
      router.replace('/user')
      return
    }

    setIsReady(true)
  }, [router])

  if (!isReady) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="w-10 h-10 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
        <p className="ml-4 text-gray-600">Memuat autentikasi...</p>
      </div>
    )
  }

  return (
    <div className="flex w-full min-h-screen bg-gray-50">
      <div className="z-20 sticky top-0 h-screen">
        <Sidebar />
      </div>
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  )
}
