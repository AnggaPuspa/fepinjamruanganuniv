'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { fetchAdminPermohonan } from '@/lib/api'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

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
  { text: string; color: string }
> = {
  menunggu_persetujuan: { text: 'Menunggu Persetujuan', color: 'bg-yellow-100 text-yellow-800' },
  disetujui: { text: 'Disetujui', color: 'bg-green-100 text-green-800' },
  ditolak: { text: 'Ditolak', color: 'bg-red-100 text-red-800' },
  dibatalkan: { text: 'Dibatalkan', color: 'bg-gray-100 text-gray-700' },
  selesai: { text: 'Selesai', color: 'bg-gray-200 text-gray-800' },
}

export default function KelolaPermohonanPage() {
  const [data, setData] = useState<Permohonan[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const router = useRouter()

  useEffect(() => {
    const getPermohonan = async () => {
      try {
        setIsLoading(true)
        const accessToken = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null

        if (!accessToken) {
          router.replace('/login')
          return
        }

        // panggilan API tidak butuh accessToken karena sudah otomatis lewat interceptor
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

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-gray-500 animate-pulse">
        <div className="w-10 h-10 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin mb-4" />
        Memuat data permohonan...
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
      <h1 className="text-2xl font-semibold text-gray-800 mb-4">Kelola Permohonan</h1>
      <p className="text-gray-600 mb-6">
        Lihat dan kelola semua permohonan peminjaman ruangan yang masuk.
      </p>

      {data.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-6 text-center text-gray-500">
          Tidak ada permohonan yang ditemukan.
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden border border-gray-100">
          <table className="w-full text-left text-gray-700">
            <thead className="bg-gray-50 text-sm uppercase text-gray-500">
              <tr>
                <th className="p-4">Nama Kegiatan</th>
                <th className="p-4">Peminjam</th>
                <th className="p-4">Ruangan</th>
                <th className="p-4">Tanggal</th>
                <th className="p-4">Waktu</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id} className="border-t hover:bg-gray-50 transition">
                  <td className="p-4">{item.namaKegiatan}</td>
                  <td className="p-4">{item.peminjam.nama}</td>
                  <td className="p-4">{item.ruangan.nama}</td>
                  <td className="p-4">
                    {format(new Date(item.mulaiAt), 'd MMMM yyyy', { locale: id })}
                  </td>
                  <td className="p-4">
                    {format(new Date(item.mulaiAt), 'HH:mm')} -{' '}
                    {format(new Date(item.selesaiAt), 'HH:mm')}
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        statusLabels[item.status].color
                      }`}
                    >
                      {statusLabels[item.status].text}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <Link
                      href={`/admin/permohonan/${item.id}`}
                      className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Lihat Detail
                    </Link>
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
