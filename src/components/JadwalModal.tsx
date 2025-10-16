import { Fragment } from 'react'
import { Clock, Users, Calendar, X } from 'lucide-react'
import Link from 'next/link'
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
                {/* Overlay */}
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
                </Transition.Child>

                <div className="fixed inset-0 flex justify-end z-50">
                    <Transition.Child
                        as={Fragment}
                        enter="transform transition ease-in-out duration-300"
                        enterFrom="translate-x-full"
                        enterTo="translate-x-0"
                        leave="transform transition ease-in-out duration-200"
                        leaveFrom="translate-x-0"
                        leaveTo="translate-x-full"
                    >
                        <div className="w-full max-w-md h-screen bg-white dark:bg-gray-900 shadow-2xl overflow-y-auto">
                            {/* Header */}
                            <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 flex justify-between items-start">
                                <div className="flex-1 pr-4">
                                    <h3 className="text-xl font-bold mb-2">Jadwal Ruangan</h3>
                                    <p className="text-sm opacity-90">{room.nama}</p>
                                </div>
                                <button onClick={onClose} aria-label="Tutup" className="p-2 hover:bg-white/20 rounded-lg">
                                    <X size={22} />
                                </button>
                            </div>

                            {/* Content */}
                            <div className="p-6 space-y-6">
                                <p className="text-sm text-gray-500 mb-2">Menampilkan jadwal yang telah disetujui untuk 30 hari ke depan.</p>

                                {isLoading ? (
                                    <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                                        <div className="w-8 h-8 border-4 border-gray-200 border-t-purple-500 rounded-full animate-spin mb-3" />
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

                            {/* Footer Actions */}
                            <div className="p-6 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
                                <Link
                                    href={`/user/peminjaman?ruanganId=${room.id}&ruanganNama=${encodeURIComponent(room.nama)}`}
                                    className="inline-flex items-center justify-center gap-2 py-2.5 px-6 rounded-lg font-semibold transition-colors bg-purple-600 hover:bg-purple-700 text-white focus:outline-none focus:ring-4 focus:ring-purple-300"
                                    onClick={onClose}
                                >
                                    <Calendar size={18} />
                                    <span>Ajukan Peminjaman</span>
                                </Link>
                            </div>
                        </div>
                    </Transition.Child>
                </div>
            </Dialog>
        </Transition>
    )
}

export default JadwalModal;