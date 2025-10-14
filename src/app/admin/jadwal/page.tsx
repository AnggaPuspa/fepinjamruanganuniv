'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { fetchAdminSchedule } from '@/lib/api'
import { format, subMonths, addMonths } from 'date-fns'
import { id } from 'date-fns/locale'
import axios from 'axios'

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
  const router = useRouter()

  const [startDate, setStartDate] = useState(format(subMonths(new Date(), 1), 'yyyy-MM-dd'))
  const [endDate, setEndDate] = useState(format(addMonths(new Date(), 1), 'yyyy-MM-dd'))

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

  useEffect(() => {
    getSchedule()
  }, [startDate, endDate])

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-gray-500 animate-pulse">
        <div className="w-10 h-10 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin mb-4" />
        Memuat jadwal...
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl shadow-md" role="alert">
          <span className="block sm:inline">{error}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold text-gray-800 mb-4">Jadwal Ruangan</h1>
      <p className="text-gray-600 mb-6">
        Lihat jadwal peminjaman semua ruangan yang telah disetujui.
      </p>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Mulai Tanggal</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Sampai Tanggal</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          />
        </div>
      </div>
      
      {schedule.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-6 text-center text-gray-500">
          Tidak ada jadwal ditemukan dalam rentang tanggal ini.
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden border border-gray-100">
          <table className="w-full text-left text-gray-700">
            <thead className="bg-gray-50 text-sm uppercase text-gray-500">
              <tr>
                <th className="p-4">Kegiatan</th>
                <th className="p-4">Ruangan</th>
                <th className="p-4">Peminjam</th>
                <th className="p-4">Waktu</th>
              </tr>
            </thead>
            <tbody>
              {schedule.map((item) => (
                <tr key={item.id} className="border-t hover:bg-gray-50 transition">
                  <td className="p-4">{item.title}</td>
                  <td className="p-4">{item.ruangan.nama}</td>
                  <td className="p-4">{item.peminjam.nama}</td>
                  <td className="p-4">
                    {format(new Date(item.start), 'd MMMM yyyy, HH:mm', { locale: id })} -{' '}
                    {format(new Date(item.end), 'HH:mm', { locale: id })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}