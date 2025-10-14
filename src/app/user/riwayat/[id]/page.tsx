'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ArrowLeft, Trash2, XCircle } from 'lucide-react'
import { fetchMyPermohonan, cancelPermohonan } from '@/lib/api'
import { format } from 'date-fns'
import { id as localeId } from 'date-fns/locale'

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
  alasanPenolakan?: string | null
  createdAt: string
  dibatalkanOlehId?: string | null
}

const statusLabels = {
  menunggu_persetujuan: { text: 'Menunggu Persetujuan', color: 'bg-yellow-100 text-yellow-800' },
  disetujui: { text: 'Disetujui', color: 'bg-green-100 text-green-800' },
  ditolak: { text: 'Ditolak', color: 'bg-red-100 text-red-800' },
  dibatalkan: { text: 'Dibatalkan', color: 'bg-gray-100 text-gray-700' },
}

export default function DetailPeminjamanPage() {
  const router = useRouter()
  const params = useParams()
  const id = params?.id as string

  const [item, setItem] = useState<Permohonan | null>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return

    const getPermohonan = async () => {
      setLoading(true)
      const accessToken = localStorage.getItem('access_token')
      if (!accessToken) {
        setError('Autentikasi gagal. Silakan login ulang.')
        setLoading(false)
        return
      }
      try {
        // Token dikirim otomatis via interceptor
        const response = await fetchMyPermohonan()
        const found = response.permohonan.find((x: Permohonan) => String(x.id) === String(id))
        setItem(found || null)
        setError('')
      } catch (err: any) {
        setError(err.message || 'Gagal memuat detail permohonan.')
      } finally {
        setLoading(false)
      }
    }
    getPermohonan()
  }, [id])

  const handleBack = () => router.push('/user/riwayat')

  const handleCancel = async () => {
    if (!item || processing) return
    const confirmCancel = confirm('Yakin ingin membatalkan permohonan ini?')
    if (!confirmCancel) return
    setProcessing(true)
    setError('')
    const accessToken = localStorage.getItem('access_token')
    if (!accessToken) {
      setError('Sesi berakhir. Silakan login kembali.')
      setProcessing(false)
      return
    }

    try {
      // access token tidak perlu, cukup kirim id & alasan
      await cancelPermohonan(item.id, 'Dibatalkan oleh user') // Alasan bisa diinput user
      
      setItem((prev) => {
        if (!prev) return null
        const user = JSON.parse(localStorage.getItem('user') || '{}')
        return {
          ...prev,
          status: 'dibatalkan',
          dibatalkanOlehId: user.id,
          alasanPenolakan: 'Dibatalkan oleh user' // Menambahkan alasan
        }
      })
      
      alert('Permohonan berhasil dibatalkan.')
    } catch (err: any) {
      setError(err.message || 'Gagal membatalkan permohonan.')
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-gray-500 animate-pulse">
        <div className="w-10 h-10 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin mb-4" />
        Memuat detail peminjaman...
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

  if (!item) {
    return (
      <div className="min-h-[50vh] p-6">
        <button
          onClick={handleBack}
          className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-800"
        >
          <ArrowLeft size={16} /> Kembali
        </button>

        <div className="mt-8 bg-white rounded-2xl shadow p-6 text-center">
          <p className="text-gray-600">Detail peminjaman tidak ditemukan.</p>
          <p className="text-sm text-gray-400 mt-2">Mungkin sudah dihapus atau ID salah.</p>
        </div>
      </div>
    )
  }

  const statusInfo = statusLabels[item.status]
  const isCancellable = ['menunggu_persetujuan', 'disetujui'].includes(item.status);

  return (
    <div className="min-h-[70vh] p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={handleBack}
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft size={16} /> Kembali
          </button>
          <div>
            <h1 className="text-2xl font-semibold text-gray-800">Detail Peminjaman</h1>
            <p className="text-sm text-gray-500">Informasi lengkap permohonan Anda</p>
          </div>
        </div>

        <div>
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${statusInfo.color}`}>
            {statusInfo.text}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Summary */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow p-6 border border-gray-100">
          <div className="mb-4">
            <h2 className="text-lg font-medium text-gray-700">Rincian Kegiatan</h2>
            <p className="text-sm text-gray-500 mt-1">Detail nama kegiatan & deskripsi</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-500">Nama Kegiatan</p>
              <p className="text-gray-800 font-medium">{item.namaKegiatan}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Ruangan</p>
              <p className="text-gray-800 font-medium">{item.ruangan.nama}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Waktu</p>
              <p className="text-gray-800 font-medium">
                {format(new Date(item.mulaiAt), 'd MMMM yyyy', { locale: localeId })}
              </p>
              <p className="text-gray-800 font-medium">
                {format(new Date(item.mulaiAt), 'HH:mm')} — {format(new Date(item.selesaiAt), 'HH:mm')}
              </p>
            </div>
          </div>

          {item.deskripsi && (
            <div className="mt-6">
              <p className="text-xs text-gray-500">Deskripsi Kegiatan</p>
              <div className="mt-2 p-4 bg-gray-50 rounded-lg text-gray-700">
                {item.deskripsi}
              </div>
            </div>
          )}
          
          {item.alasanPenolakan && item.status === 'ditolak' && (
            <div className="mt-6">
              <p className="text-xs text-gray-500">Alasan Penolakan</p>
              <div className="mt-2 p-4 bg-red-50 rounded-lg text-red-700">
                <p>{item.alasanPenolakan}</p>
              </div>
            </div>
          )}
        </div>

            {/* Right: Actions & meta */}
            <aside className="bg-white rounded-2xl shadow p-6 border border-gray-100 flex flex-col gap-4">
              <div>
                <p className="text-xs text-gray-500">ID Pengajuan</p>
                <p className="text-gray-800 font-medium break-all">{item.id}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Tanggal Pengajuan</p>
                <p className="text-gray-800 font-medium">
                  {format(new Date(item.createdAt), 'd MMMM yyyy HH:mm', { locale: localeId })}
                </p>
              </div>
    
              {/* Actions */}
              <div className="mt-auto pt-4 border-t border-gray-100 flex flex-col gap-2">
                {isCancellable && (
                  <button
                    onClick={handleCancel}
                    disabled={processing}
                    className={`w-full inline-flex items-center justify-center gap-2 py-2 rounded-lg text-white transition ${
                      processing
                        ? 'bg-red-400 cursor-not-allowed'
                        : 'bg-red-600 hover:bg-red-700'
                    }`}
                  >
                    <Trash2 size={16} />{' '}
                    {processing ? 'Membatalkan...' : 'Batalkan Pengajuan'}
                  </button>
                )}
                {!isCancellable && (
                  <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-100 p-2 rounded-lg">
                    <XCircle size={16} />
                    <span>Tidak bisa dibatalkan pada status ini.</span>
                  </div>
                )}
                <button
                  onClick={() => navigator.clipboard?.writeText(window.location.href)}
                  className="w-full border border-gray-200 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition"
                >
                  Salin Link Detail
                </button>
              </div>
            </aside>
          </div>
        </div>
      )
    }
