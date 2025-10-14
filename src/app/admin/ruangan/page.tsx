'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { fetchAdminRuangan, deactivateRuangan } from '@/lib/api'
import { PlusCircle, Search, Edit2, PowerOff } from 'lucide-react'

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
  const router = useRouter()

  const getRuangan = async () => {
    setIsLoading(true)
    try {
      const response = await fetchAdminRuangan(search)
      // Pastikan respons memiliki struktur data yang benar
      setData(response?.ruangan ?? response ?? [])
      setError('')
    } catch (err: any) {
      console.error(err)
      setError(err?.message || 'Gagal memuat data ruangan.')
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
    } catch (err: any) {
      console.error(err)
      setError(err?.message || 'Gagal menonaktifkan ruangan.')
    } finally {
      setIsProcessing(false)
    }
  }

  useEffect(() => {
    const handler = setTimeout(() => {
      getRuangan()
    }, 500)
    return () => clearTimeout(handler)
  }, [search])

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-gray-500 animate-pulse">
        <div className="w-10 h-10 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin mb-4" />
        Memuat data ruangan...
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div
          className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl shadow-md"
          role="alert"
        >
          <span className="block sm:inline">{error}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-semibold text-gray-800">Kelola Ruangan</h1>
        <Link
          href="/admin/ruangan/tambah"
          className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg flex items-center gap-2"
        >
          <PlusCircle size={18} /> Tambah Ruangan
        </Link>
      </div>

      <p className="text-gray-600 mb-6">
        Kelola daftar ruangan, kapasitas, dan statusnya.
      </p>

      {/* Search Bar */}
      <div className="relative mb-6 max-w-md">
        <Search className="absolute left-3 top-3 text-gray-400" size={18} />
        <input
          type="text"
          placeholder="Cari ruangan..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-gray-200 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Tabel Ruangan */}
      {data.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-6 text-center text-gray-500">
          Tidak ada ruangan yang ditemukan.
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden border border-gray-100">
          <table className="w-full text-left text-gray-700">
            <thead className="bg-gray-50 text-sm uppercase text-gray-500">
              <tr>
                <th className="p-4">Nama</th>
                <th className="p-4">Tipe</th>
                <th className="p-4">Kapasitas</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id} className="border-t hover:bg-gray-50 transition">
                  <td className="p-4">{item.nama}</td>
                  <td className="p-4">{item.tipe}</td>
                  <td className="p-4">{item.kapasitas}</td>
                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        item.aktif
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {item.aktif ? 'Aktif' : 'Tidak Aktif'}
                    </span>
                  </td>
                  <td className="p-4 flex justify-center items-center gap-2">
                    <Link
                      href={`/admin/ruangan/${item.id}/edit`}
                      className="text-blue-600 hover:text-blue-800 font-medium p-2"
                      title="Edit Ruangan"
                    >
                      <Edit2 size={18} />
                    </Link>
                    {item.aktif && (
                      <button
                        title="Nonaktifkan Ruangan"
                        className="text-red-600 hover:text-red-800 p-2 disabled:opacity-50"
                        onClick={() => handleDeactivate(item.id, item.nama)}
                        disabled={isProcessing}
                      >
                        <PowerOff size={18} />
                      </button>
                    )}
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
