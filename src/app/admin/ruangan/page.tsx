'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { fetchAdminRuangan, deactivateRuangan } from '@/lib/api'
import { 
  PlusCircle, 
  Search, 
  Edit2, 
  PowerOff,
  Building2,
  Users,
  AlertCircle
} from 'lucide-react'

type Ruangan = {
  id: string
  nama: string
  tipe: string
  kapasitas: number
  aktif: boolean
}

export default function KelolaRuanganPage() {
  const [data, setData] = useState<Ruangan[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  const getRuangan = async () => {
    setIsLoading(true)
    try {
      const response = await fetchAdminRuangan(search)
      setData(response?.ruangan ?? response ?? [])
      setError('')
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Gagal memuat data ruangan.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeactivate = async (id: string, namaRuangan: string) => {
    if (isProcessing) return
    const confirmDeactivate = confirm(`Yakin ingin menonaktifkan ruangan "${namaRuangan}"?`)
    if (!confirmDeactivate) return

    setIsProcessing(true)
    try {
      await deactivateRuangan(id)
      alert(`Ruangan "${namaRuangan}" berhasil dinonaktifkan.`)
      await getRuangan()
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Gagal menonaktifkan ruangan.')
      }
    } finally {
      setIsProcessing(false)
    }
  }

  useEffect(() => {
    const handler = setTimeout(() => {
      getRuangan()
    }, 500)
    return () => clearTimeout(handler)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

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

          {/* Search Skeleton */}
          <div className="mb-6">
            <div className="h-12 bg-white rounded-xl w-full max-w-md animate-pulse" />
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
        {/* Header - Modern & Clean */}
        <header className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-gradient-to-br from-[#7C4DFF] to-[#68B4F6] rounded-xl shadow-lg">
                <Building2 className="text-white" size={28} />
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Kelola Ruangan
                </h1>
                <p className="text-gray-600">
                  Kelola daftar ruangan, kapasitas, dan statusnya
                </p>
              </div>
            </div>

            {/* Tombol Tambah Ruangan */}
            <Link
              href="/admin/ruangan/tambah"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#2563EB] hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-[1.02]"
            >
              <PlusCircle size={20} />
              Tambah Ruangan
            </Link>
          </div>
        </header>

        {/* Search Bar - Minimalist & Modern */}
        <div className="mb-6 max-w-md">
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <Search className="text-gray-400" size={20} />
            </div>
            <input
              type="text"
              placeholder="Cari ruangan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 placeholder:text-gray-400 hover:border-[#7C4DFF]/30 focus:outline-none focus:ring-2 focus:ring-[#7C4DFF]/20 focus:border-[#7C4DFF] transition-all duration-200"
            />
          </div>
        </div>

        {/* Table Card - Premium Design */}
        {data.length === 0 ? (
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md ring-1 ring-black/5 p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Building2 className="text-gray-400" size={36} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Tidak Ada Ruangan
            </h3>
            <p className="text-gray-600 mb-6">
              Belum ada ruangan yang terdaftar dalam sistem
            </p>
            <Link
              href="/admin/ruangan/tambah"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2563EB] hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors duration-200"
            >
              <PlusCircle size={18} />
              Tambah Ruangan Pertama
            </Link>
          </div>
        ) : (
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md ring-1 ring-black/5 overflow-hidden">
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gradient-to-r from-gray-50 to-indigo-50/30 border-b border-gray-200">
                    <th scope="col" className="px-6 py-4 text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Nama
                    </th>
                    <th scope="col" className="px-6 py-4 text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Tipe
                    </th>
                    <th scope="col" className="px-6 py-4 text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Kapasitas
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
                        <div className="font-semibold text-gray-900">{item.nama}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-700 capitalize">
                          {item.tipe.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-gray-700">
                          <Users size={16} className="text-gray-400" />
                          <span className="font-medium">{item.kapasitas} orang</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
                            item.aktif
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${item.aktif ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                          {item.aktif ? 'Aktif' : 'Tidak Aktif'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center items-center gap-2">
                          <Link
                            href={`/admin/ruangan/${item.id}/edit`}
                            className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-all duration-200 hover:scale-110"
                            title="Edit Ruangan"
                          >
                            <Edit2 size={18} />
                          </Link>
                          {item.aktif && (
                            <button
                              title="Nonaktifkan Ruangan"
                              className="p-2 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-lg transition-all duration-200 hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
                              onClick={() => handleDeactivate(item.id, item.nama)}
                              disabled={isProcessing}
                            >
                              <PowerOff size={18} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card Stack */}
            <div className="md:hidden divide-y divide-gray-100">
              {data.map((item) => (
                <div 
                  key={item.id} 
                  className="p-5 hover:bg-indigo-50/40 transition-colors duration-150"
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <h3 className="font-bold text-gray-900 flex-1">
                      {item.nama}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                        item.aktif
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${item.aktif ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                      {item.aktif ? 'Aktif' : 'Tidak Aktif'}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm mb-4">
                    <div className="flex items-center gap-2">
                      <Building2 size={16} className="text-[#7C4DFF] flex-shrink-0" />
                      <span className="text-gray-600 text-xs uppercase font-semibold">Tipe:</span>
                      <span className="text-gray-900 capitalize">{item.tipe.replace('_', ' ')}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Users size={16} className="text-gray-400 flex-shrink-0" />
                      <span className="text-gray-600 text-xs uppercase font-semibold">Kapasitas:</span>
                      <span className="font-medium text-gray-900">{item.kapasitas} orang</span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-3 border-t border-gray-100">
                    <Link
                      href={`/admin/ruangan/${item.id}/edit`}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 font-semibold rounded-lg hover:bg-blue-100 transition-colors duration-200"
                    >
                      <Edit2 size={16} />
                      Edit
                    </Link>
                    {item.aktif && (
                      <button
                        onClick={() => handleDeactivate(item.id, item.nama)}
                        disabled={isProcessing}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 bg-rose-50 text-rose-700 font-semibold rounded-lg hover:bg-rose-100 transition-colors duration-200 disabled:opacity-50"
                      >
                        <PowerOff size={16} />
                        Nonaktifkan
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer Info */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            Total {data.length} ruangan terdaftar
          </p>
        </div>
      </div>

      {/* Mobile Sticky Button */}
      <div className="md:hidden fixed bottom-6 right-6 z-50">
        <Link
          href="/admin/ruangan/tambah"
          className="flex items-center justify-center w-14 h-14 bg-[#2563EB] hover:bg-blue-700 text-white rounded-full shadow-2xl hover:shadow-3xl transition-all duration-200 hover:scale-110"
          title="Tambah Ruangan"
        >
          <PlusCircle size={24} />
        </Link>
      </div>
    </div>
  )
}
