'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { DoorOpen, ClipboardList } from 'lucide-react'
import { fetchAdminPermohonan } from '@/lib/api'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

type Status =
  | 'menunggu_persetujuan'
  | 'disetujui'
  | 'ditolak'
  | 'dibatalkan'
  | 'selesai'

type Permohonan = {
  id: string
  ruangan: { nama: string }
  namaKegiatan: string
  status: Status
  mulaiAt: string
  selesaiAt: string
}

const statusLabels: Record<Status, { text: string; color: string }> = {
  menunggu_persetujuan: {
    text: 'Menunggu Persetujuan',
    color: 'bg-yellow-100 text-yellow-800',
  },
  disetujui: { text: 'Disetujui', color: 'bg-green-100 text-green-800' },
  ditolak: { text: 'Ditolak', color: 'bg-red-100 text-red-800' },
  dibatalkan: { text: 'Dibatalkan', color: 'bg-gray-100 text-gray-700' },
  selesai: { text: 'Selesai', color: 'bg-gray-200 text-gray-800' },
}

export default function AdminDashboard() {
  const router = useRouter()
  const [permohonan, setPermohonan] = useState<Permohonan[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const getAdminData = async () => {
      setIsLoading(true)
      const accessToken = localStorage.getItem('access_token')

      if (!accessToken) {
        router.replace('/login')
        return
      }

      try {
        // Token dikirim otomatis via interceptor; panggil tanpa parameter
        const response = await fetchAdminPermohonan()
        setPermohonan(response.permohonan || [])
        setError('')
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message)
        } else {
          setError('Gagal memuat data admin.')
        }
      } finally {
        setIsLoading(false)
      }
    }

    getAdminData()
  }, [router])

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-gray-500 animate-pulse">
        <div className="w-10 h-10 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin mb-4" />
        Memuat data dashboard...
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div
          className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl shadow-md"
          role="alert"
        >
          <span className="block sm:inline">{error}</span>
        </div>
      </div>
    )
  }

  const waitingPermohonan = permohonan.filter(
    (p) => p.status === 'menunggu_persetujuan'
  ).length
  const totalPermohonan = permohonan.length

  return (
    <div className="p-8">
      {/* Header */}
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Dashboard Admin
          </h1>
          <p className="text-gray-500 text-sm">
            Ringkasan aktivitas peminjaman ruangan kampus
          </p>
        </div>
      </header>

      {/* Stats Overview */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div className="flex items-center gap-4 p-5 rounded-2xl shadow-sm hover:shadow-md transition bg-blue-50">
          <div className="p-3 bg-white rounded-xl shadow-inner">
            <DoorOpen className="text-blue-500" size={26} />
          </div>
          <div>
            <p className="text-sm text-gray-600">Total Permohonan</p>
            <h3 className="text-2xl font-bold text-gray-800">
              {totalPermohonan}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-4 p-5 rounded-2xl shadow-sm hover:shadow-md transition bg-yellow-50">
          <div className="p-3 bg-white rounded-xl shadow-inner">
            <ClipboardList className="text-yellow-500" size={26} />
          </div>
          <div>
            <p className="text-sm text-gray-600">Menunggu Persetujuan</p>
            <h3 className="text-2xl font-bold text-gray-800">
              {waitingPermohonan}
            </h3>
          </div>
        </div>
      </section>

      {/* Aktivitas Terbaru */}
      <section className="bg-white rounded-2xl shadow p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Aktivitas Terbaru
        </h2>
        {permohonan.length === 0 ? (
          <div className="text-center text-gray-500 py-4">
            Tidak ada permohonan terbaru.
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {permohonan.slice(0, 5).map((item) => (
              <li
                key={item.id}
                className="py-3 flex justify-between items-center"
              >
                <div className="flex-1">
                  <span className="text-gray-700">{item.namaKegiatan}</span>
                  <p className="text-sm text-gray-500">
                    Ruangan: {item.ruangan.nama}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">
                    {format(new Date(item.mulaiAt), 'd MMM, HH:mm', {
                      locale: id,
                    })}
                  </p>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusLabels[item.status].color}`}
                  >
                    {statusLabels[item.status].text}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
