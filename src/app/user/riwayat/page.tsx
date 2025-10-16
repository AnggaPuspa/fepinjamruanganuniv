'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { fetchMyPermohonan } from '@/lib/api'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import { Search, Download, ChevronDown, X, ChevronLeft, ChevronRight } from 'lucide-react'

type Permohonan = {
  id: string
  ruangan: {
    nama: string
  }
  namaKegiatan: string
  deskripsi: string | null
  mulaiAt: string
  selesaiAt: string
  status: 'menunggu_persetujuan' | 'disetujui' | 'ditolak' | 'dibatalkan'
  createdAt: string
}

const STATUS_CONFIG = {
  menunggu_persetujuan: {
    text: 'Menunggu Persetujuan',
    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
    icon: '⏳',
  },
  disetujui: {
    text: 'Disetujui',
    badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
    icon: '✓',
  },
  ditolak: {
    text: 'Ditolak',
    badge: 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300',
    icon: '✗',
  },
  dibatalkan: {
    text: 'Dibatalkan',
    badge: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    icon: '–',
  },
}

// Status Badge Component
function StatusBadge({ status }: { status: keyof typeof STATUS_CONFIG }) {
  const config = STATUS_CONFIG[status]
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold transition-all ${config.badge}`}
      aria-label={`Status: ${config.text}`}
    >
      <span className="text-base">{config.icon}</span>
      {config.text}
    </span>
  )
}

// Skeleton Loading Component
function SkeletonRow() {
  return (
    <tr className="border-b border-gray-100 dark:border-gray-800">
      <td className="p-4">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 animate-pulse" />
      </td>
      <td className="p-4">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 animate-pulse" />
      </td>
      <td className="p-4">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/5 animate-pulse" />
      </td>
      <td className="p-4">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/5 animate-pulse" />
      </td>
      <td className="p-4">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-full w-1/3 animate-pulse" />
      </td>
      <td className="p-4 text-center">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mx-auto animate-pulse" />
      </td>
    </tr>
  )
}

// Detail Drawer Component
function DetailDrawer({
  item,
  isOpen,
  onClose,
}: {
  item: Permohonan | null
  isOpen: boolean
  onClose: () => void
}) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose()
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  if (!item) return null

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm z-40 transition-opacity"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed right-0 top-0 h-screen w-full max-w-md bg-white dark:bg-gray-900 shadow-2xl z-50 transform transition-transform duration-300 overflow-y-auto ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 flex justify-between items-start">
          <div className="flex-1 pr-4">
            <h2 className="text-xl font-bold mb-2">{item.namaKegiatan}</h2>
            <StatusBadge status={item.status} />
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            aria-label="Close drawer"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Info Grid */}
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Ruangan
              </label>
              <p className="text-lg font-semibold text-gray-900 dark:text-white mt-1">
                {item.ruangan.nama}
              </p>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Tanggal Kegiatan
              </label>
              <p className="text-lg font-semibold text-gray-900 dark:text-white mt-1">
                {format(new Date(item.mulaiAt), 'eeee, d MMMM yyyy', { locale: id })}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Jam Mulai
                </label>
                <p className="text-lg font-semibold text-gray-900 dark:text-white mt-1">
                  {format(new Date(item.mulaiAt), 'HH:mm')} WIB
                </p>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Jam Selesai
                </label>
                <p className="text-lg font-semibold text-gray-900 dark:text-white mt-1">
                  {format(new Date(item.selesaiAt), 'HH:mm')} WIB
                </p>
              </div>
            </div>

            {item.deskripsi && (
              <div>
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Catatan
                </label>
                <p className="text-gray-700 dark:text-gray-300 mt-1 line-clamp-3">{item.deskripsi}</p>
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="h-px bg-gray-200 dark:bg-gray-800" />

          {/* Actions */}
          <div className="space-y-3">
            <button
              onClick={() => window.print()}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl transition-colors"
            >
              <Download size={18} />
              Cetak PDF
            </button>
            {item.status === 'menunggu_persetujuan' && (
              <Link
                href={`/user/riwayat/${item.id}`}
                className="w-full flex items-center justify-center px-4 py-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-900 dark:text-white font-semibold rounded-xl transition-colors"
              >
                Lihat Detail Lengkap
              </Link>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default function RiwayatPage() {
  const [data, setData] = useState<Permohonan[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedItem, setSelectedItem] = useState<Permohonan | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  // Filter & Search
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<keyof typeof STATUS_CONFIG | 'all'>('all')
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'a-z'>('newest')

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  const fetchData = useCallback(async () => {
    setIsLoading(true)
    const accessToken = localStorage.getItem('access_token')

    if (!accessToken) {
      setError('Autentikasi gagal. Silakan login ulang.')
      setIsLoading(false)
      return
    }   

    try {
      const response = await fetchMyPermohonan()

      // Normalize response shapes to an array of permohonan
      let items: Permohonan[] = []
      if (!response) {
        items = []
      } else if (Array.isArray(response)) {
        items = response
      } else if (response.permohonan && Array.isArray(response.permohonan)) {
        items = response.permohonan
      } else if (response.data && Array.isArray(response.data)) {
        items = response.data
      } else {
        // Defensive fallback: try to coerce single object into array if it looks like a permohonan
        if (response.id && response.ruangan) items = [response as unknown as Permohonan]
        else items = []
      }

      setData(items)
      setError('')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal memuat riwayat permohonan.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Filter & Sort Logic
  const filteredData = data
    .filter((item) => {
      const matchSearch =
        item.namaKegiatan.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.ruangan.nama.toLowerCase().includes(searchQuery.toLowerCase())
      const matchStatus = statusFilter === 'all' || item.status === statusFilter
      return matchSearch && matchStatus
    })
    .sort((a, b) => {
      if (sortOrder === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      if (sortOrder === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      if (sortOrder === 'a-z') return a.namaKegiatan.localeCompare(b.namaKegiatan)
      return 0
    })

  // Pagination
  const totalPages = Math.ceil(filteredData.length / itemsPerPage)
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const handleRowClick = (item: Permohonan) => {
    setSelectedItem(item)
    setIsDrawerOpen(true)
  }

  const handleRetry = () => {
    setError('')
    fetchData()
  }

  if (error) {
    return (
      <div className="p-6 md:p-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Riwayat Peminjaman</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          Lihat semua pengajuan peminjaman yang telah kamu buat.
        </p>

        <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-2xl p-6 flex flex-col items-center text-center">
          <p className="text-rose-800 dark:text-rose-300 font-semibold mb-4">{error}</p>
          <button
            onClick={handleRetry}
            className="px-6 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl transition-colors"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 md:p-8 bg-gray-50 dark:bg-gray-950 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Riwayat Peminjaman</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Lihat semua pengajuan peminjaman yang telah kamu buat.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-4 md:p-6 mb-6 space-y-4 md:space-y-0">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Cari nama kegiatan / ruangan..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setCurrentPage(1)
                }}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
              />
            </div>
          </div>

          {/* Sort Dropdown */}
          <div className="relative">
            <select
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(e.target.value as 'newest' | 'oldest' | 'a-z')
                setCurrentPage(1)
              }}
              aria-label="Urutkan data"
              className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all appearance-none pr-10"
            >
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
              <option value="a-z">A – Z</option>
            </select>
            <ChevronDown
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              size={18}
            />
          </div>

          {/* Export Button removed as requested */}
        </div>

        {/* Status Pills */}
  <div className="flex flex-wrap gap-2 pt-2 md:pt-0 mt-4">
          <button
            onClick={() => {
              setStatusFilter('all')
              setCurrentPage(1)
            }}
            className={`px-4 py-2 rounded-full font-semibold text-sm transition-all ${
              statusFilter === 'all'
                ? 'bg-purple-600 text-white shadow-lg'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            Semua
          </button>
          {Object.entries(STATUS_CONFIG).map(([key, config]) => (
            <button
              key={key}
              onClick={() => {
                setStatusFilter(key as keyof typeof STATUS_CONFIG)
                setCurrentPage(1)
              }}
              className={`px-4 py-2 rounded-full font-semibold text-sm transition-all ${
                statusFilter === key
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {config.text}
            </button>
          ))}
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
        {isLoading ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800 sticky top-0 z-10">
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="p-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    Nama Kegiatan
                  </th>
                  <th className="p-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    Ruangan
                  </th>
                  <th className="p-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    Tanggal
                  </th>
                  <th className="p-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    Waktu
                  </th>
                  <th className="p-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    Status
                  </th>
                  <th className="p-4 text-center text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {[...Array(5)].map((_, i) => (
                  <SkeletonRow key={i} />
                ))}
              </tbody>
            </table>
          </div>
        ) : paginatedData.length === 0 ? (
          <div className="p-12 text-center">
            <div className="inline-block p-4 bg-purple-100 dark:bg-purple-900/30 rounded-full mb-4">
              <svg
                className="w-12 h-12 text-purple-600 dark:text-purple-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Belum ada riwayat peminjaman
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Mulai buat pengajuan peminjaman ruangan sekarang!
            </p>
            <Link
              href="/user/cek-ruangan"
              className="inline-block px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl transition-colors"
            >
              Ajukan Peminjaman
            </Link>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800 sticky top-0 z-10">
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="p-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                      Nama Kegiatan
                    </th>
                    <th className="p-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                      Ruangan
                    </th>
                    <th className="p-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                      Tanggal
                    </th>
                    <th className="p-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                      Waktu
                    </th>
                    <th className="p-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                      Status
                    </th>
                    <th className="p-4 text-center text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.map((item, index) => (
                    <tr
                      key={item.id}
                      className={`border-b border-gray-100 dark:border-gray-800 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors cursor-pointer ${
                        index % 2 === 0 ? 'bg-white dark:bg-gray-900' : 'bg-gray-50 dark:bg-gray-800/50'
                      }`}
                      onClick={() => handleRowClick(item)}
                    >
                      <td className="p-4 font-semibold text-gray-900 dark:text-white">{item.namaKegiatan}</td>
                      <td className="p-4 text-gray-700 dark:text-gray-300">{item.ruangan.nama}</td>
                      <td className="p-4 text-gray-700 dark:text-gray-300">
                        {format(new Date(item.mulaiAt), 'd MMM yyyy', { locale: id })}
                      </td>
                      <td className="p-4 text-gray-700 dark:text-gray-300">
                        {format(new Date(item.mulaiAt), 'HH:mm')} – {format(new Date(item.selesaiAt), 'HH:mm')}
                      </td>
                      <td className="p-4">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleRowClick(item)
                          }}
                          className="text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 font-semibold text-sm transition-colors hover:underline"
                        >
                          Lihat Detail
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-gray-200 dark:divide-gray-800">
              {paginatedData.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleRowClick(item)}
                  className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-semibold text-gray-900 dark:text-white flex-1 line-clamp-2">
                        {item.namaKegiatan}
                      </h3>
                      <StatusBadge status={item.status} />
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                      <p>
                        <span className="font-medium">Ruangan:</span> {item.ruangan.nama}
                      </p>
                      <p>
                        <span className="font-medium">Tanggal:</span>{' '}
                        {format(new Date(item.mulaiAt), 'd MMM yyyy', { locale: id })}
                      </p>
                      <p>
                        <span className="font-medium">Waktu:</span> {format(new Date(item.mulaiAt), 'HH:mm')} –{' '}
                        {format(new Date(item.selesaiAt), 'HH:mm')}
                      </p>
                    </div>
                    <button
                      className="w-full mt-3 px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold text-sm rounded-lg transition-colors"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleRowClick(item)
                      }}
                    >
                      Lihat Detail
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Pagination */}
      {!isLoading && paginatedData.length > 0 && totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Menampilkan {(currentPage - 1) * itemsPerPage + 1}–
            {Math.min(currentPage * itemsPerPage, filteredData.length)} dari {filteredData.length} data
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i + 1}
                onClick={() => setCurrentPage(i + 1)}
                aria-current={currentPage === i + 1 ? 'page' : undefined}
                className={`px-3 py-2 rounded-lg font-semibold text-sm transition-colors ${
                  currentPage === i + 1
                    ? 'bg-purple-600 text-white'
                    : 'border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Detail Drawer */}
      <DetailDrawer item={selectedItem} isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
    </div>
  )
}