'use client'

import { useEffect, useState } from 'react'
import { fetchAdminSchedule } from '@/lib/api'
import { format, subMonths, addMonths } from 'date-fns'
import { id } from 'date-fns/locale'
import axios from 'axios'
import { 
  Calendar, 
  CalendarDays, 
  Building2, 
  User, 
  Clock,
  AlertCircle
} from 'lucide-react'

type ScheduleEvent = {
  id: string
  title: string
  start: string
  end: string
  ruangan: {
    nama: string
  }
  peminjam: {
    nama: string
  }
}

export default function JadwalAdminPage() {
  const [schedule, setSchedule] = useState<ScheduleEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const [startDate, setStartDate] = useState(format(subMonths(new Date(), 1), 'yyyy-MM-dd'))
  const [endDate, setEndDate] = useState(format(addMonths(new Date(), 1), 'yyyy-MM-dd'))

  useEffect(() => {
    const getSchedule = async () => {
      setIsLoading(true)
      try {
        const response = await fetchAdminSchedule(startDate, endDate)
        setSchedule(response.schedule || [])
        setError('')
      } catch (err: unknown) {
        if (axios.isAxiosError(err)) {
          setError(err.response?.data?.message || 'Gagal memuat jadwal.')
        } else if (err instanceof Error) {
          setError(err.message)
        }
      } finally {
        setIsLoading(false)
      }
    }

    getSchedule()
  }, [startDate, endDate])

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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="h-12 bg-gray-100 rounded-xl animate-pulse" />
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
        {/* Header - Clean & Academic */}
        <header className="mb-8">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-gradient-to-br from-[#7C4DFF] to-[#68B4F6] rounded-xl shadow-lg">
              <CalendarDays className="text-white" size={28} />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Jadwal Ruangan
              </h1>
              <p className="text-gray-600 flex items-center gap-2">
                <Clock size={16} className="text-gray-400" />
                Lihat jadwal peminjaman semua ruangan yang telah disetujui
              </p>
            </div>
          </div>
        </header>

        {/* Filter Bar - Sticky & Modern */}
        <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-sm rounded-2xl shadow-md ring-1 ring-black/5 p-6 mb-6 transition-all duration-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Mulai Tanggal */}
            <div className="space-y-2">
              <label 
                htmlFor="startDate" 
                className="block text-sm font-semibold text-gray-700"
              >
                Mulai Tanggal
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <Calendar className="text-gray-400" size={20} />
                </div>
                <input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl bg-white text-gray-900 font-medium hover:border-[#7C4DFF]/30 focus:outline-none focus:ring-2 focus:ring-[#7C4DFF]/20 focus:border-[#7C4DFF] transition-all duration-200"
                />
              </div>
            </div>

            {/* Sampai Tanggal */}
            <div className="space-y-2">
              <label 
                htmlFor="endDate" 
                className="block text-sm font-semibold text-gray-700"
              >
                Sampai Tanggal
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <Calendar className="text-gray-400" size={20} />
                </div>
                <input
                  id="endDate"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl bg-white text-gray-900 font-medium hover:border-[#7C4DFF]/30 focus:outline-none focus:ring-2 focus:ring-[#7C4DFF]/20 focus:border-[#7C4DFF] transition-all duration-200"
                />
              </div>
            </div>
          </div>

          {/* Info Badge */}
          <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
            <div className="w-2 h-2 bg-[#68B4F6] rounded-full animate-pulse" />
            <span>
              Menampilkan {schedule.length} jadwal peminjaman
            </span>
          </div>
        </div>

        {/* Table Card - Premium Design */}
        {schedule.length === 0 ? (
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md ring-1 ring-black/5 p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CalendarDays className="text-gray-400" size={36} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Tidak Ada Jadwal
            </h3>
            <p className="text-gray-600">
              Tidak ada jadwal ditemukan dalam rentang tanggal ini
            </p>
          </div>
        ) : (
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md ring-1 ring-black/5 overflow-hidden">
            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table 
                className="w-full text-left"
                aria-label="Jadwal Ruangan"
              >
                <thead>
                  <tr className="bg-gradient-to-r from-gray-50 to-indigo-50/30 border-b border-gray-200">
                    <th scope="col" className="px-6 py-4 text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Kegiatan
                    </th>
                    <th scope="col" className="px-6 py-4 text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Ruangan
                    </th>
                    <th scope="col" className="px-6 py-4 text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Peminjam
                    </th>
                    <th scope="col" className="px-6 py-4 text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Waktu
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {schedule.map((item, index) => (
                    <tr 
                      key={item.id} 
                      className={`
                        transition-all duration-150 hover:bg-indigo-50/40
                        ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}
                      `}
                    >
                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-900">{item.title}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-gray-700">
                          <Building2 size={16} className="text-[#7C4DFF]" />
                          <span className="font-medium">{item.ruangan.nama}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-gray-700">
                          <User size={16} className="text-[#68B4F6]" />
                          <span>{item.peminjam.nama}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-700">
                          <div className="font-semibold">
                            {format(new Date(item.start), 'd MMMM yyyy', { locale: id })}
                          </div>
                          <div className="text-gray-600 flex items-center gap-1 mt-1">
                            <Clock size={14} />
                            {format(new Date(item.start), 'HH:mm', { locale: id })} - {format(new Date(item.end), 'HH:mm', { locale: id })}
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card Stack */}
            <div className="lg:hidden divide-y divide-gray-100">
              {schedule.map((item, index) => (
                <div 
                  key={item.id} 
                  className="p-5 hover:bg-indigo-50/40 transition-colors duration-150"
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <h3 className="font-bold text-gray-900 text-lg flex-1">
                      {item.title}
                    </h3>
                    <span className="text-xs font-semibold text-[#7C4DFF] bg-indigo-50 px-2 py-1 rounded-full">
                      #{index + 1}
                    </span>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Building2 size={16} className="text-[#7C4DFF] flex-shrink-0" />
                      <span className="text-gray-600 text-xs uppercase font-semibold">Ruangan:</span>
                      <span className="font-medium text-gray-900">{item.ruangan.nama}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <User size={16} className="text-[#68B4F6] flex-shrink-0" />
                      <span className="text-gray-600 text-xs uppercase font-semibold">Peminjam:</span>
                      <span className="text-gray-900">{item.peminjam.nama}</span>
                    </div>
                    
                    <div className="flex items-start gap-2 pt-2 border-t border-gray-100">
                      <Clock size={16} className="text-gray-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="font-semibold text-gray-900">
                          {format(new Date(item.start), 'd MMMM yyyy', { locale: id })}
                        </div>
                        <div className="text-gray-600 text-xs">
                          {format(new Date(item.start), 'HH:mm', { locale: id })} - {format(new Date(item.end), 'HH:mm', { locale: id })}
                        </div>
                      </div>
                    </div>
                  </div>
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