'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { 
  Building2, 
  Calendar, 
  CheckCircle2, 
  XCircle,
  TrendingUp,
  Clock
} from 'lucide-react'
import { fetchAdminPermohonan } from '@/lib/api'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import axios from 'axios'

type Permohonan = {
  id: string
  ruangan: { nama: string }
  namaKegiatan: string
  status: 'menunggu_persetujuan' | 'disetujui' | 'ditolak' | 'dibatalkan' | 'selesai'
  mulaiAt: string
  selesaiAt: string
}

const statusLabels = {
  menunggu_persetujuan: { 
    text: 'Menunggu Persetujuan', 
    color: 'bg-amber-100 text-amber-700',
    dotColor: 'bg-amber-500'
  },
  disetujui: { 
    text: 'Disetujui', 
    color: 'bg-emerald-100 text-emerald-700',
    dotColor: 'bg-emerald-500'
  },
  ditolak: { 
    text: 'Ditolak', 
    color: 'bg-rose-100 text-rose-700',
    dotColor: 'bg-rose-500'
  },
  dibatalkan: { 
    text: 'Dibatalkan', 
    color: 'bg-gray-100 text-gray-700',
    dotColor: 'bg-gray-500'
  },
  selesai: { 
    text: 'Selesai', 
    color: 'bg-indigo-100 text-indigo-700',
    dotColor: 'bg-indigo-500'
  },
} as const

type Status = keyof typeof statusLabels

export default function AdminDashboard() {
  const router = useRouter()
  const [permohonan, setPermohonan] = useState<Permohonan[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    const getAdminData = async () => {
      setIsLoading(true)
      const accessToken = localStorage.getItem('access_token')

      if (!accessToken) {
        router.replace('/login')
        return
      }

      try {
        const response = await fetchAdminPermohonan()
        setPermohonan(response.permohonan || response || [])
        setError('')
      } catch (err: unknown) {
        if (axios.isAxiosError(err)) {
          setError(err.response?.data?.message || 'Gagal memuat data admin.')
        } else if (err instanceof Error) {
          setError(err.message)
        } else {
          setError('Terjadi kesalahan tidak diketahui.')
        }
      } finally {
        setIsLoading(false)
      }
    }

    getAdminData()
  }, [router])

  // Loading state dengan skeleton modern
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/20">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Header skeleton */}
          <div className="mb-10">
            <div className="h-8 bg-gray-200 rounded-lg w-64 mb-2 animate-pulse" />
            <div className="h-4 bg-gray-100 rounded w-96 animate-pulse" />
          </div>

          {/* Cards skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-gray-200 rounded-xl" />
                  <div className="flex-1">
                    <div className="h-3 bg-gray-200 rounded w-24 mb-2" />
                    <div className="h-8 bg-gray-300 rounded w-16" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* List skeleton */}
          <div className="bg-white rounded-3xl shadow-sm p-6">
            <div className="h-6 bg-gray-200 rounded w-48 mb-6 animate-pulse" />
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/20 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl shadow-xl ring-1 ring-black/5 p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <XCircle className="text-rose-600" size={32} />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Terjadi Kesalahan</h3>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2.5 bg-gradient-to-r from-[#7C4DFF] to-[#68B4F6] text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200"
          >
            Muat Ulang
          </button>
        </div>
      </div>
    )
  }

  const waitingPermohonan = permohonan.filter(p => p.status === 'menunggu_persetujuan').length
  const disetujuiPermohonan = permohonan.filter(p => p.status === 'disetujui').length
  const ditolakPermohonan = permohonan.filter(p => p.status === 'ditolak' || p.status === 'dibatalkan').length
  const totalPermohonan = permohonan.length

  const statsCards = [
    {
      title: 'Total Permohonan',
      value: totalPermohonan,
      icon: Building2,
      gradient: 'from-blue-500 to-cyan-500',
      bgColor: 'bg-blue-50/80',
      iconBg: 'bg-gradient-to-br from-blue-500 to-cyan-500',
      trend: '+12%'
    },
    {
      title: 'Menunggu Persetujuan',
      value: waitingPermohonan,
      icon: Calendar,
      gradient: 'from-amber-500 to-orange-500',
      bgColor: 'bg-amber-50/80',
      iconBg: 'bg-gradient-to-br from-amber-500 to-orange-500',
      trend: `${waitingPermohonan} pending`
    },
    {
      title: 'Disetujui',
      value: disetujuiPermohonan,
      icon: CheckCircle2,
      gradient: 'from-emerald-500 to-teal-500',
      bgColor: 'bg-emerald-50/80',
      iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-500',
      trend: 'Bulan ini'
    },
    {
      title: 'Ditolak/Dibatalkan',
      value: ditolakPermohonan,
      icon: XCircle,
      gradient: 'from-rose-500 to-pink-500',
      bgColor: 'bg-rose-50/80',
      iconBg: 'bg-gradient-to-br from-rose-500 to-pink-500',
      trend: 'Total'
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/20">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header - Modern & Clean */}
        <header className="mb-10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-[#7C4DFF] to-[#68B4F6] bg-clip-text text-transparent mb-2">
                Dashboard Admin
              </h1>
              <p className="text-gray-600 flex items-center gap-2">
                <Clock size={16} className="text-gray-400" />
                Ringkasan aktivitas peminjaman ruangan kampus
              </p>
            </div>
            
            {/* Filter dropdown - Coming soon indicator */}
            <div className="flex items-center gap-3">
              <select 
                title="Filter periode waktu"
                className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white/80 backdrop-blur-sm text-sm font-medium text-gray-700 hover:border-[#7C4DFF]/30 focus:outline-none focus:ring-2 focus:ring-[#7C4DFF]/20 transition-all duration-200 cursor-pointer"
              >
                <option>Hari ini</option>
                <option>Minggu ini</option>
                <option>Bulan ini</option>
              </select>
            </div>
          </div>
        </header>

        {/* Statistik Cards - Fresh & Modern */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {statsCards.map((card, index) => (
            <div
              key={index}
              className="group relative bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm hover:shadow-xl border border-gray-100 hover:border-[#7C4DFF]/20 transition-all duration-300 hover:scale-[1.02] cursor-pointer"
            >
              {/* Gradient accent bar */}
              <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${card.gradient} rounded-t-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
              
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl ${card.iconBg} shadow-lg`}>
                  <card.icon className="text-white" size={24} />
                </div>
                
                <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                  {card.trend}
                </span>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">{card.title}</p>
                <h3 className="text-4xl font-bold text-gray-900 tracking-tight">
                  {card.value}
                </h3>
              </div>

              {/* Decorative gradient overlay on hover */}
              <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity duration-300 pointer-events-none`} />
            </div>
          ))}
        </section>

        {/* Aktivitas Terbaru - Premium List Style */}
        <section className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-md ring-1 ring-black/5 p-8 hover:shadow-xl transition-shadow duration-300">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-[#7C4DFF] to-[#68B4F6] rounded-lg">
                <TrendingUp className="text-white" size={20} />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Aktivitas Terbaru</h2>
            </div>
            
            <button className="text-sm font-medium text-[#7C4DFF] hover:text-[#68B4F6] transition-colors duration-200">
              Lihat Semua →
            </button>
          </div>

          {permohonan.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Building2 className="text-gray-400" size={32} />
              </div>
              <p className="text-gray-500 font-medium">Tidak ada permohonan terbaru</p>
              <p className="text-sm text-gray-400 mt-1">Data akan muncul setelah ada aktivitas peminjaman</p>
            </div>
          ) : (
            <div className="space-y-2">
              {permohonan.slice(0, 8).map((item, index) => (
                <div
                  key={item.id}
                  className="group flex items-center justify-between py-4 px-4 rounded-xl hover:bg-indigo-50/60 transition-all duration-200 border border-transparent hover:border-indigo-100/50"
                >
                  {/* Left side */}
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    {/* Number badge */}
                    <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center text-xs font-bold text-gray-600">
                      {index + 1}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate group-hover:text-[#7C4DFF] transition-colors duration-200">
                        {item.namaKegiatan}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <Building2 size={14} className="text-gray-400 flex-shrink-0" />
                        <p className="text-sm text-gray-600 truncate">{item.ruangan.nama}</p>
                      </div>
                    </div>
                  </div>

                  {/* Right side */}
                  <div className="flex items-center gap-4 flex-shrink-0 ml-4">
                    <div className="text-right hidden sm:block">
                      <p className="text-xs font-medium text-gray-500 mb-1">
                        {format(new Date(item.mulaiAt), 'EEE, d MMM', { locale: id })}
                      </p>
                      <p className="text-sm font-semibold text-gray-700">
                        {format(new Date(item.mulaiAt), 'HH:mm', { locale: id })}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${statusLabels[item.status as Status].color}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${statusLabels[item.status as Status].dotColor}`} />
                        {statusLabels[item.status as Status].text}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Footer info */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Terakhir diperbarui: {format(new Date(), "d MMMM yyyy, HH:mm 'WIB'", { locale: id })}
          </p>
        </div>
      </div>
    </div>
  )
}
