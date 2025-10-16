'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ArrowLeft, Trash2, XCircle, Link2, FileText, Calendar, Clock, MapPin, Hash, CheckCircle2 } from 'lucide-react'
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
  menunggu_persetujuan: { 
    text: 'Menunggu Persetujuan', 
    color: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800',
    icon: Clock
  },
  disetujui: { 
    text: 'Disetujui', 
    color: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800',
    icon: CheckCircle2
  },
  ditolak: { 
    text: 'Ditolak', 
    color: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800',
    icon: XCircle
  },
  dibatalkan: { 
    text: 'Dibatalkan', 
    color: 'bg-gray-100 text-gray-600 dark:bg-gray-800/50 dark:text-gray-400 border border-gray-200 dark:border-gray-700',
    icon: XCircle
  },
}

export default function DetailPeminjamanPage() {
  const router = useRouter()
  const params = useParams()
  const id = params?.id as string

  const [item, setItem] = useState<Permohonan | null>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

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
        const response = await fetchMyPermohonan()
        const found = response.permohonan.find((x: Permohonan) => String(x.id) === String(id))
        setItem(found || null)
        setError('')
      } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : 'Gagal memuat detail permohonan.'
        setError(errorMessage)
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
      await cancelPermohonan(item.id, 'Dibatalkan oleh user')
      
      setItem((prev) => {
        if (!prev) return null
        const user = JSON.parse(localStorage.getItem('user') || '{}')
        return {
          ...prev,
          status: 'dibatalkan',
          dibatalkanOlehId: user.id,
          alasanPenolakan: 'Dibatalkan oleh user'
        }
      })
      
      alert('Permohonan berhasil dibatalkan.')
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Gagal membatalkan permohonan.'
      setError(errorMessage)
    } finally {
      setProcessing(false)
    }
  }

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950 flex flex-col items-center justify-center animate-fade-in">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-purple-100 dark:border-purple-900/30 rounded-full" />
          <div className="w-16 h-16 border-4 border-transparent border-t-purple-600 dark:border-t-purple-500 rounded-full animate-spin absolute top-0 left-0" />
        </div>
        <p className="mt-6 text-gray-600 dark:text-gray-400 font-medium">Memuat detail peminjaman...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950 flex items-center justify-center p-6 animate-fade-in">
        <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-6 py-4 rounded-2xl shadow-lg max-w-md" role="alert">
          <div className="flex items-start gap-3">
            <XCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <span className="block">{error}</span>
          </div>
        </div>
      </div>
    )
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950 p-6 animate-fade-in">
        <button
          onClick={handleBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors duration-200 mb-8 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 dark:focus:ring-offset-neutral-900 rounded-lg px-2 py-1"
          aria-label="Kembali ke halaman riwayat"
        >
          <ArrowLeft size={18} /> Kembali
        </button>

        <div className="mt-8 bg-white/90 dark:bg-neutral-900/70 backdrop-blur-sm rounded-2xl shadow-md border border-gray-100 dark:border-neutral-800 p-8 text-center max-w-2xl mx-auto">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-gray-400" />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">Detail Tidak Ditemukan</h2>
          <p className="text-gray-600 dark:text-gray-400">Detail peminjaman tidak ditemukan.</p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Mungkin sudah dihapus atau ID salah.</p>
        </div>
      </div>
    )
  }

  const statusInfo = statusLabels[item.status]
  const StatusIcon = statusInfo.icon
  const isCancellable = ['menunggu_persetujuan', 'disetujui'].includes(item.status)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950 animate-fade-in">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <button
            onClick={handleBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors duration-200 mb-6 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 dark:focus:ring-offset-neutral-900 rounded-lg px-2 py-1"
            aria-label="Kembali ke halaman riwayat"
          >
            <ArrowLeft size={18} /> Kembali
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2 tracking-tight">
                Detail Peminjaman
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Informasi lengkap permohonan Anda
              </p>
            </div>

            <div className="flex-shrink-0">
              <span className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold ${statusInfo.color} shadow-sm transition-all duration-200`}>
                <StatusIcon size={18} className="flex-shrink-0" />
                {statusInfo.text}
              </span>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Rincian Kegiatan */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white/90 dark:bg-neutral-900/70 backdrop-blur-sm rounded-2xl shadow-md hover:shadow-lg border border-gray-100 dark:border-neutral-800 p-6 md:p-8 transition-all duration-200">
              <div className="mb-6 pb-4 border-b border-gray-100 dark:border-neutral-800">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">
                  Rincian Kegiatan
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Detail nama kegiatan & deskripsi
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Nama Kegiatan */}
                <div className="group">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="w-4 h-4 text-purple-500" />
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Nama Kegiatan
                    </p>
                  </div>
                  <p className="text-gray-900 dark:text-white font-semibold text-lg">
                    {item.namaKegiatan}
                  </p>
                </div>

                {/* Ruangan */}
                <div className="group">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4 text-blue-500" />
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Ruangan
                    </p>
                  </div>
                  <p className="text-gray-900 dark:text-white font-semibold text-lg">
                    {item.ruangan.nama}
                  </p>
                </div>

                {/* Tanggal */}
                <div className="group">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="w-4 h-4 text-orange-500" />
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Tanggal
                    </p>
                  </div>
                  <p className="text-gray-900 dark:text-white font-semibold">
                    {format(new Date(item.mulaiAt), 'd MMMM yyyy', { locale: localeId })}
                  </p>
                </div>

                {/* Waktu */}
                <div className="group">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-4 h-4 text-green-500" />
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Waktu
                    </p>
                  </div>
                  <p className="text-gray-900 dark:text-white font-semibold">
                    {format(new Date(item.mulaiAt), 'HH:mm')} — {format(new Date(item.selesaiAt), 'HH:mm')}
                  </p>
                </div>
              </div>

              {/* Deskripsi */}
              {item.deskripsi && (
                <div className="mt-8">
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                    Deskripsi Kegiatan
                  </p>
                  <div className="p-5 bg-gradient-to-br from-gray-50 to-gray-100/50 dark:from-neutral-800 dark:to-neutral-800/50 rounded-xl text-gray-700 dark:text-gray-300 leading-relaxed border border-gray-200 dark:border-neutral-700">
                    {item.deskripsi}
                  </div>
                </div>
              )}

              {/* Alasan Penolakan */}
              {item.alasanPenolakan && item.status === 'ditolak' && (
                <div className="mt-8">
                  <p className="text-xs font-semibold text-red-600 dark:text-red-400 uppercase tracking-wider mb-3">
                    Alasan Penolakan
                  </p>
                  <div className="p-5 bg-gradient-to-br from-red-50 to-red-100/50 dark:from-red-900/20 dark:to-red-900/10 rounded-xl text-red-700 dark:text-red-400 leading-relaxed border-l-4 border-red-500">
                    {item.alasanPenolakan}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Informasi Pengajuan */}
          <aside className="lg:sticky lg:top-8 h-fit space-y-6">
            <div className="bg-white/90 dark:bg-neutral-900/70 backdrop-blur-sm rounded-2xl shadow-md hover:shadow-lg border border-gray-100 dark:border-neutral-800 p-6 transition-all duration-200">
              <div className="mb-6 pb-4 border-b border-gray-100 dark:border-neutral-800">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Informasi Pengajuan
                </h2>
              </div>

              {/* ID Pengajuan */}
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <Hash className="w-4 h-4 text-purple-500" />
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    ID Pengajuan
                  </p>
                </div>
                <p className="text-gray-900 dark:text-white font-mono text-sm break-all bg-gray-50 dark:bg-neutral-800 px-3 py-2 rounded-lg">
                  {item.id}
                </p>
              </div>

              {/* Tanggal Pengajuan */}
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-4 h-4 text-blue-500" />
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Tanggal Pengajuan
                  </p>
                </div>
                <p className="text-gray-900 dark:text-white font-medium">
                  {format(new Date(item.createdAt), 'd MMMM yyyy', { locale: localeId })}
                </p>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  {format(new Date(item.createdAt), 'HH:mm', { locale: localeId })} WIB
                </p>
              </div>

              {/* Actions */}
              <div className="pt-6 border-t border-gray-100 dark:border-neutral-800 space-y-3">
                {isCancellable && (
                  <button
                    onClick={handleCancel}
                    disabled={processing}
                    className={`w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-neutral-900 ${
                      processing
                        ? 'bg-red-400 dark:bg-red-500/50 cursor-not-allowed'
                        : 'bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 shadow-md hover:shadow-lg focus:ring-red-500 transform hover:scale-[1.02]'
                    }`}
                    aria-label="Batalkan pengajuan peminjaman"
                  >
                    <Trash2 size={18} />
                    {processing ? 'Membatalkan...' : 'Batalkan Pengajuan'}
                  </button>
                )}

                {!isCancellable && (
                  <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-neutral-800 p-3 rounded-xl border border-gray-200 dark:border-neutral-700">
                    <XCircle size={18} className="flex-shrink-0" />
                    <span>Tidak bisa dibatalkan pada status ini.</span>
                  </div>
                )}

                <button
                  onClick={handleCopyLink}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-gray-700 dark:text-gray-300 bg-white dark:bg-neutral-800 border-2 border-gray-200 dark:border-neutral-700 hover:border-purple-500 dark:hover:border-purple-500 hover:bg-gray-50 dark:hover:bg-neutral-750 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 dark:focus:ring-offset-neutral-900 transform hover:scale-[1.02]"
                  aria-label="Salin link detail peminjaman"
                >
                  <Link2 size={18} />
                  {copied ? 'Link Tersalin!' : 'Salin Link Detail'}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.4s ease-out;
        }
      `}</style>
    </div>
  )
}