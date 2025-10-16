'use client'

import { useEffect, useState } from 'react'
import { fetchMe } from '@/lib/api'
import { User, Mail, ShieldCheck } from 'lucide-react'

type Me = {
  id: string
  nama: string
  email: string
  role: 'user' | 'admin'
}

export default function ProfilePage() {
  const [me, setMe] = useState<Me | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        setIsLoading(true)
        const data = await fetchMe()
        if (mounted) {
          setMe(data)
          setError('')
        }
      } catch (err: unknown) {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Gagal memuat profile.')
        }
      } finally {
        if (mounted) setIsLoading(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [])

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 bg-gray-50 dark:bg-gray-950 min-h-screen">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Profil Saya</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Informasi akun yang sedang digunakan.</p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 md:p-8">
            <div className="animate-pulse">
              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4" />
              <div className="h-40 bg-gray-200 dark:bg-gray-700 rounded" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6 md:p-8 bg-gray-50 dark:bg-gray-950 min-h-screen">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Profil Saya</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Informasi akun yang sedang digunakan.</p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 md:p-8">
            <h2 className="text-xl font-semibold text-rose-700">Gagal memuat profile</h2>
            <p className="mt-2 text-sm text-gray-600">{error}</p>
          </div>
        </div>
      </div>
    )
  }

  if (!me) return null

  return (
    <div className="p-6 md:p-8 bg-gray-50 dark:bg-gray-950 min-h-screen">
      {/* Header */}
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Profil Saya</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Informasi akun yang sedang digunakan.</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 md:p-8">
          <div className="flex items-center gap-6 md:gap-8">
            <div className="w-24 h-24 md:w-28 md:h-28 rounded-lg bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center">
              <User className="text-purple-600" size={28} />
            </div>

            <div className="flex-1">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">{me.nama}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">ID: {me.id}</p>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Mail className="text-gray-500" />
                    <div>
                      <p className="text-xs text-gray-500">Email</p>
                      <p className="font-medium text-gray-900 dark:text-white">{me.email}</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="text-gray-500" />
                    <div>
                      <p className="text-xs text-gray-500">Role</p>
                      <p className="font-medium text-gray-900 dark:text-white capitalize">{me.role}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
