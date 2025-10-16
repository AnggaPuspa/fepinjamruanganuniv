'use client'

import { useEffect, useState } from 'react'
import { Search, List } from 'lucide-react'
import SkeletonTable from '@/components/SkeletonTable'
import JadwalModal from '@/components/JadwalModal'
import { useRooms } from '@/lib/useRooms'
import { useSchedule } from '@/lib/useSchedule'

type Ruangan = {
  id: string
  nama: string
  kapasitas: number
  tersedia_sekarang: boolean
}

export default function CekRuanganPage() {
  const { rooms, isLoading, error, getRooms } = useRooms()
  const { scheduleData, isScheduleLoading, scheduleError, fetchSchedule } = useSchedule()
  const [search, setSearch] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState<Ruangan | null>(null)

  useEffect(() => {
    getRooms()
  }, [getRooms])

  const handleOpenModal = async (room: Ruangan) => {
    setSelectedRoom(room)
    setIsModalOpen(true)
    await fetchSchedule(room.id)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setTimeout(() => {
      setSelectedRoom(null)
    }, 300)
  }

  const filteredRooms = rooms.filter((room) =>
    room.nama.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-6 md:p-8 bg-gray-50 dark:bg-gray-950 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Daftar Ruangan</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Lihat ketersediaan ruangan dan jadwal untuk merencanakan kegiatan Anda.
        </p>
      </div>

      {/* Search Bar */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-4 md:p-6 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Cari nama ruangan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
          />
        </div>
      </div>

      {/* Konten Utama */}
      {error && (
        <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-2xl p-6 flex flex-col items-center text-center mb-6">
          <p className="text-rose-800 dark:text-rose-300 font-semibold mb-4">{error}</p>
          <button
            onClick={() => getRooms()}
            className="px-6 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl transition-colors"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {isLoading ? (
        <SkeletonTable />
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 dark:bg-gray-800 sticky top-0 z-10">
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="p-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">Nama Ruangan</th>
                  <th className="p-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">Kapasitas</th>
                  <th className="p-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">Status Saat Ini</th>
                  <th className="p-4 text-center text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredRooms.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-12 text-gray-500">
                      <List size={40} className="mx-auto mb-2 text-gray-400" />
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Tidak Ada Ruangan</h3>
                      <p className="text-gray-600 dark:text-gray-400">Tidak ada ruangan yang cocok dengan pencarian Anda.</p>
                    </td>
                  </tr>
                ) : (
                  filteredRooms.map((room, index) => (
                    <tr
                      key={room.id}
                      className={`border-b border-gray-100 dark:border-gray-800 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors cursor-pointer ${
                        index % 2 === 0 ? 'bg-white dark:bg-gray-900' : 'bg-gray-50 dark:bg-gray-800/50'
                      }`}
                    >
                      <td className="p-4 font-semibold text-gray-900 dark:text-white">{room.nama}</td>
                      <td className="p-4 text-gray-700 dark:text-gray-300">{room.kapasitas} orang</td>
                      <td className="p-4">
                        <span
                          className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold ${
                            room.tersedia_sekarang
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300'
                          }`}
                        >
                          {room.tersedia_sekarang ? '✓ Tersedia' : '✗ Dipakai'}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => handleOpenModal(room)}
                          className="text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 font-semibold text-sm transition-colors hover:underline"
                        >
                          Lihat Jadwal
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
      
      {/* Modal Jadwal */}
      {selectedRoom && (
        <JadwalModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          room={selectedRoom}
          scheduleData={scheduleData}
          isLoading={isScheduleLoading}
          error={scheduleError}
        />
      )}
    </div>
  )
}