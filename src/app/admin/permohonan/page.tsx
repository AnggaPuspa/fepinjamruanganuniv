'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { fetchAdminPermohonan } from '@/lib/api'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import {
  ClipboardList,
  Search,
  Filter,
  Calendar,
  Building2,
  User,
  Clock,
  Eye,
  AlertCircle
} from 'lucide-react'

type Permohonan = {
  id: string
  ruangan: { nama: string }
  peminjam: { nama: string }
  namaKegiatan: string
  status: 'menunggu_persetujuan' | 'disetujui' | 'ditolak' | 'dibatalkan' | 'selesai'
  mulaiAt: string
  selesaiAt: string
}

const statusLabels: Record<
  Permohonan['status'],
  { text: string; color: string; dotColor: string }
> = {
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
}

export default function KelolaPermohonanPage() {
  const [data, setData] = useState<Permohonan[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const router = useRouter()

  // Filter states (UI only - no actual filtering logic)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('semua')

  useEffect(() => {
    const getPermohonan = async () => {
      try {
        setIsLoading(true)
        const accessToken = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null

        if (!accessToken) {
          router.replace('/login')
          return
        }

        const response = await fetchAdminPermohonan()
        setData(response.permohonan || [])
        setError('')
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message)
        } else {
          setError('Gagal memuat data permohonan.')
        }
      } finally {
        setIsLoading(false)
      }
    }

    getPermohonan()
  }, [router])

  // Loading State - Modern Skeleton
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-indigo-50">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Header Skeleton */}
          <div className="mb-8">
            <div className="h-8 bg-gray-200 rounded-lg w-64 mb-2 animate-pulse" />
            <div className="h-4 bg-gray-100 rounded w-96 animate-pulse" />
          </div>

          {/* Filter Skeleton */}
          <div className="bg-white rounded-2xl shadow-sm ring-1 ring-black/5 p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="h-12 bg-gray-100 rounded-xl animate-pulse md:col-span-2" />
              <div className="h-12 bg-gray-100 rounded-xl animate-pulse" />
            </div>
          </div>

          {/* Table Skeleton */}
          <div className="bg-white rounded-2xl shadow-sm ring-1 ring-black/5 p-6">
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Error State - Modern Alert
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-indigo-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl shadow-xl ring-1 ring-black/5 p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="text-rose-600" size={32} />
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-indigo-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header - Clean & Modern */}
        <header className="mb-8">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-gradient-to-br from-[#7C4DFF] to-[#68B4F6] rounded-xl shadow-lg">
              <ClipboardList className="text-white" size={28} />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Kelola Permohonan
              </h1>
              <p className="text-gray-600">
                Lihat dan kelola semua permohonan peminjaman ruangan yang masuk
              </p>
            </div>
          </div>
        </header>

        {/* Filter Bar - Modern & Functional */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md ring-1 ring-black/5 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search Input */}
            <div className="md:col-span-2">
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <Search className="text-gray-400" size={20} />
                </div>
                <input
                  type="text"
                  placeholder="Cari kegiatan/ruangan/peminjam..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl bg-white text-gray-900 placeholder:text-gray-400 hover:border-[#7C4DFF]/30 focus:outline-none focus:ring-2 focus:ring-[#7C4DFF]/20 focus:border-[#7C4DFF] transition-all duration-200"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <Filter className="text-gray-400" size={20} />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  title="Filter berdasarkan status"
                  className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl bg-white text-gray-900 font-medium hover:border-[#7C4DFF]/30 focus:outline-none focus:ring-2 focus:ring-[#7C4DFF]/20 focus:border-[#7C4DFF] transition-all duration-200 appearance-none cursor-pointer"
                >
                  <option value="semua">Semua Status</option>
                  <option value="menunggu_persetujuan">Menunggu</option>
                  <option value="disetujui">Disetujui</option>
                  <option value="ditolak">Ditolak</option>
                  <option value="dibatalkan">Dibatalkan</option>
                </select>
              </div>
            </div>
          </div>

          {/* Info Badge */}
          <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
            <div className="w-2 h-2 bg-[#68B4F6] rounded-full animate-pulse" />
            <span>
              Menampilkan {data.length} permohonan
            </span>
          </div>
        </div>

        {/* Table Card - Premium Design */}
        {data.length === 0 ? (
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md ring-1 ring-black/5 p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <ClipboardList className="text-gray-400" size={36} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Tidak Ada Permohonan
            </h3>
            <p className="text-gray-600">
              Belum ada permohonan yang masuk saat ini
            </p>
          </div>
        ) : (
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md ring-1 ring-black/5 overflow-hidden">
            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table 
                className="w-full text-left"
                aria-label="Kelola Permohonan"
              >
                <thead>
                  <tr className="bg-gradient-to-r from-gray-50 to-indigo-50/30 border-b border-gray-200">
                    <th scope="col" className="px-6 py-4 text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Nama Kegiatan
                    </th>
                    <th scope="col" className="px-6 py-4 text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Peminjam
                    </th>
                    <th scope="col" className="px-6 py-4 text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Ruangan
                    </th>
                    <th scope="col" className="px-6 py-4 text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Tanggal
                    </th>
                    <th scope="col" className="px-6 py-4 text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Waktu
                    </th>
                    <th scope="col" className="px-6 py-4 text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-4 text-xs font-bold text-gray-700 uppercase tracking-wider text-center">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.map((item, index) => (
                    <tr 
                      key={item.id} 
                      className={`
                        transition-all duration-150 hover:bg-indigo-50/40
                        ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}
                      `}
                    >
                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-900">{item.namaKegiatan}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-gray-700">
                          <User size={16} className="text-[#68B4F6]" />
                          <span>{item.peminjam.nama}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-gray-700">
                          <Building2 size={16} className="text-[#7C4DFF]" />
                          <span className="font-medium">{item.ruangan.nama}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-700">
                          {format(new Date(item.mulaiAt), 'd MMM yyyy', { locale: id })}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1 text-sm text-gray-700">
                          <Clock size={14} className="text-gray-400" />
                          {format(new Date(item.mulaiAt), 'HH:mm')} - {format(new Date(item.selesaiAt), 'HH:mm')}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${statusLabels[item.status].color}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${statusLabels[item.status].dotColor}`} />
                          {statusLabels[item.status].text}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Link
                          href={`/admin/permohonan/${item.id}`}
                          className="inline-flex items-center gap-2 text-[#7C4DFF] hover:text-[#68B4F6] font-semibold hover:underline focus:outline-none focus:ring-2 focus:ring-[#7C4DFF]/20 rounded px-2 py-1 transition-all duration-200"
                        >
                          <Eye size={16} />
                          Lihat Detail
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card Stack */}
            <div className="lg:hidden divide-y divide-gray-100">
              {data.map((item) => (
                <div 
                  key={item.id} 
                  className="p-5 hover:bg-indigo-50/40 transition-colors duration-150"
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <h3 className="font-bold text-gray-900 flex-1">
                      {item.namaKegiatan}
                    </h3>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${statusLabels[item.status].color}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${statusLabels[item.status].dotColor}`} />
                      {statusLabels[item.status].text}
                    </span>
                  </div>
                  
                  <div className="space-y-2 text-sm mb-4">
                    <div className="flex items-center gap-2">
                      <User size={16} className="text-[#68B4F6] flex-shrink-0" />
                      <span className="text-gray-600 text-xs uppercase font-semibold">Peminjam:</span>
                      <span className="text-gray-900">{item.peminjam.nama}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Building2 size={16} className="text-[#7C4DFF] flex-shrink-0" />
                      <span className="text-gray-600 text-xs uppercase font-semibold">Ruangan:</span>
                      <span className="font-medium text-gray-900">{item.ruangan.nama}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-gray-400 flex-shrink-0" />
                      <span className="text-gray-600 text-xs uppercase font-semibold">Tanggal:</span>
                      <span className="text-gray-900">{format(new Date(item.mulaiAt), 'd MMMM yyyy', { locale: id })}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-gray-400 flex-shrink-0" />
                      <span className="text-gray-600 text-xs uppercase font-semibold">Waktu:</span>
                      <span className="text-gray-900">
                        {format(new Date(item.mulaiAt), 'HH:mm')} - {format(new Date(item.selesaiAt), 'HH:mm')}
                      </span>
                    </div>
                  </div>

                  <Link
                    href={`/admin/permohonan/${item.id}`}
                    className="inline-flex items-center gap-2 text-[#7C4DFF] hover:text-[#68B4F6] font-semibold text-sm hover:underline focus:outline-none focus:ring-2 focus:ring-[#7C4DFF]/20 rounded px-2 py-1.5 transition-all duration-200"
                  >
                    <Eye size={16} />
                    Lihat Detail
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer Info */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            Terakhir diperbarui: {format(new Date(), "d MMMM yyyy, HH:mm 'WIB'", { locale: id })}
          </p>
        </div>
      </div>
    </div>
  )
}
