'use client'

import { useEffect, useState, useCallback, Fragment } from 'react'
import { DoorOpen, Search, Clock, Users, Calendar, X, List } from 'lucide-react'
import Link from 'next/link'
import { fetchRooms, fetchRuanganSchedule } from '@/lib/api'
import { format } from 'date-fns'
import { id as localeId } from 'date-fns/locale'
import { Transition, Dialog } from '@headlessui/react'

type Ruangan = {
  id: string
  nama: string
  kapasitas: number
  tersedia_sekarang: boolean
}

type ScheduleEvent = {
    id: string
    title: string 
    start: string
    end: string
    peminjam: string 
}

// Komponen Skeleton Loading untuk Tabel
const SkeletonTable = () => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-200/80 p-4">
    <div className="animate-pulse">
      <div className="h-8 bg-gray-200 rounded-md w-1/3 mb-6"></div>
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex space-x-4 py-4 border-b border-gray-200">
          <div className="flex-1 h-5 bg-gray-200 rounded"></div>
          <div className="flex-1 h-5 bg-gray-200 rounded"></div>
          <div className="flex-1 h-5 bg-gray-200 rounded"></div>
          <div className="flex-1 h-5 bg-gray-200 rounded"></div>
        </div>
      ))}
    </div>
  </div>
);

export default function CekRuanganPage() {
  const [rooms, setRooms] = useState<Ruangan[]>([])
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState<Ruangan | null>(null)
  const [scheduleData, setScheduleData] = useState<ScheduleEvent[]>([])
  const [isScheduleLoading, setIsScheduleLoading] = useState(false)
  const [scheduleError, setScheduleError] = useState('')

  const getRooms = useCallback(async () => {
    setIsLoading(true)
    setError('')
    try {
      const response = await fetchRooms()
      setRooms(response.ruangan || [])
    } catch (err: any) {
      setError(err.message || 'Gagal memuat data ruangan.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    getRooms()
  }, [getRooms])

  const handleOpenModal = async (room: Ruangan) => {
    setSelectedRoom(room)
    setIsModalOpen(true)
    setIsScheduleLoading(true)
    setScheduleError('')
    
    const today = new Date().toISOString()
    const nextMonth = new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString()

    try {
      const response = await fetchRuanganSchedule(room.id, today, nextMonth) 
      setScheduleData(response.jadwal || [])
    } catch (err: any) {
      setScheduleError(err.message || 'Gagal memuat jadwal ruangan.')
      setScheduleData([])
    } finally {
      setIsScheduleLoading(false)
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setTimeout(() => {
      setSelectedRoom(null)
      setScheduleData([])
      setScheduleError('')
    }, 300)
  }

  const filteredRooms = rooms.filter((room) =>
    room.nama.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 tracking-tight">Daftar Ruangan</h1>
          <p className="text-gray-500 mt-1">
            Lihat ketersediaan ruangan dan jadwal untuk merencanakan kegiatan Anda.
          </p>
        </header>

        {/* Search Bar */}
        <div className="relative mb-6 max-w-lg">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Cari nama ruangan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-gray-300 rounded-full py-3 pl-12 pr-4 text-base focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
          />
        </div>

        {/* Konten Utama */}
        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md shadow-sm" role="alert">
            <p className="font-bold">Terjadi Kesalahan</p>
            <p>{error}</p>
          </div>
        )}

        {isLoading ? (
          <SkeletonTable />
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200/80 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-100 border-b border-gray-200">
                <tr>
                  <th className="p-4 font-semibold text-gray-600">Nama Ruangan</th>
                  <th className="p-4 font-semibold text-gray-600">Kapasitas</th>
                  <th className="p-4 font-semibold text-gray-600">Status Saat Ini</th>
                  <th className="p-4 font-semibold text-gray-600 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredRooms.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-12 text-gray-500">
                      <List size={40} className="mx-auto mb-2 text-gray-400" />
                      <h3 className="text-lg font-semibold">Tidak Ada Ruangan</h3>
                      <p>Tidak ada ruangan yang cocok dengan pencarian Anda.</p>
                    </td>
                  </tr>
                ) : (
                  filteredRooms.map((room) => (
                    <tr key={room.id} className="border-b border-gray-200 last:border-b-0 hover:bg-gray-50 transition-colors">
                      <td className="p-4 font-medium text-gray-800">{room.nama}</td>
                      <td className="p-4 text-gray-600">{room.kapasitas} orang</td>
                      <td className="p-4">
                        <span
                          className={`text-xs px-3 py-1 rounded-full font-semibold ${
                            room.tersedia_sekarang
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {room.tersedia_sekarang ? 'Tersedia' : 'Dipakai'}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => handleOpenModal(room)}
                          className="py-2 px-4 rounded-lg font-semibold transition-all duration-300 bg-blue-600 text-white text-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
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
        )}
      </div>
      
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

// =======================================================
// KOMPONEN MODAL JADWAL (UI BARU, MASALAH OVERLAY DIPERBAIKI)
// =======================================================
interface JadwalModalProps {
    isOpen: boolean;
    onClose: () => void;
    room: Ruangan;
    scheduleData: ScheduleEvent[];
    isLoading: boolean;
    error: string;
}

function JadwalModal({ isOpen, onClose, room, scheduleData, isLoading, error }: JadwalModalProps) {
    return (
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                {/* PERBAIKAN: Overlay/Latar Belakang Gelap */}
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/60" />
                </Transition.Child>

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4 text-center">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 scale-95"
                            enterTo="opacity-100 scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-95"
                        >
                            <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white text-left align-middle shadow-xl transition-all">
                                <Dialog.Title as="div" className="p-6 border-b border-gray-200 flex justify-between items-center">
                                    <div>
                                      <h3 className="text-xl font-bold text-gray-900">Jadwal Ruangan</h3>
                                      <p className="text-gray-500 mt-1">{room.nama}</p>
                                    </div>
                                    <button onClick={onClose} className="p-2 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
                                        <X size={24} />
                                    </button>
                                </Dialog.Title>
                                
                                <div className="p-6 max-h-[60vh] overflow-y-auto">
                                    <p className="text-sm text-gray-500 mb-5">
                                        Menampilkan jadwal yang telah disetujui untuk 30 hari ke depan.
                                    </p>

                                    {isLoading ? (
                                        <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                                            <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin mb-3" />
                                            <p className="font-medium">Memuat jadwal...</p>
                                        </div>
                                    ) : error ? (
                                        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-lg text-sm">
                                            <strong>Gagal memuat jadwal:</strong> {error}
                                        </div>
                                    ) : scheduleData.length === 0 ? (
                                        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-lg text-center">
                                            <h4 className="font-semibold">Ruangan Tersedia</h4>
                                            <p className="text-sm mt-1">Belum ada jadwal peminjaman untuk ruangan ini. Silakan ajukan peminjaman.</p>
                                        </div>
                                    ) : (
                                        <ul className="space-y-4">
                                            {scheduleData.map((event) => (
                                                <li key={event.id} className="p-4 border border-gray-200 rounded-xl bg-gray-50/80">
                                                    <p className="font-semibold text-gray-800">{event.title}</p>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 text-sm text-gray-600 mt-2 gap-x-4 gap-y-2">
                                                        <div className="flex items-center gap-2">
                                                            <Users size={15} className="text-gray-400" />
                                                            <span>Peminjam: <span className="font-medium text-gray-800">{event.peminjam || 'N/A'}</span></span>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <Calendar size={15} className="text-gray-400" />
                                                            <span>{format(new Date(event.start), 'eeee, d MMMM yyyy', { locale: localeId })}</span>
                                                        </div>
                                                        <div className="flex items-center gap-2 sm:col-span-2 text-gray-600">
                                                            <Clock size={15} className="text-gray-400" />
                                                            <span>{format(new Date(event.start), 'HH:mm')} – {format(new Date(event.end), 'HH:mm')} WIB</span>
                                                        </div>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>

                                <div className="p-6 border-t border-gray-200 bg-gray-50 flex justify-end">
                                    <Link
                                        href={`/user/peminjaman?ruanganId=${room.id}&ruanganNama=${encodeURIComponent(room.nama)}`}
                                        className="inline-flex items-center justify-center gap-2 py-2.5 px-6 rounded-lg font-semibold transition-colors bg-green-600 text-white hover:bg-green-700 focus:outline-none focus:ring-4 focus:ring-green-300"
                                        onClick={onClose} 
                                    >
                                        <Calendar size={18} />
                                        <span>Ajukan Peminjaman</span>
                                    </Link>
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition>
    )
}