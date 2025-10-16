'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { 
  ArrowLeft, 
  Check, 
  X, 
  AlertCircle,
  Building2,
  User,
  Mail,
  Calendar,
  Clock,
  FileText,
  Hash,
  ClipboardCheck
} from 'lucide-react'
import axios from 'axios'
import {
  fetchPermohonanDetail,
  approvePermohonan,
  rejectPermohonan,
  adminCancelPermohonan,
} from '@/lib/api'
import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'

type Permohonan = {
  id: string
  ruangan: {
    id: string
    nama: string
    tipe: string
    kapasitas: number
    fasilitas: string[] | null
    aktif: boolean
  }
  peminjam: {
    id: string
    nama: string
    email: string
    role: 'user' | 'admin'
  }
  namaKegiatan: string
  deskripsi: string | null
  mulaiAt: string
  selesaiAt: string
  status: 'menunggu_persetujuan' | 'disetujui' | 'ditolak' | 'dibatalkan' | 'selesai'
  alasanPenolakan: string | null
  dibatalkanOleh: {
    id: string
    nama: string
    email: string
  } | null
  createdAt: string
  updatedAt: string
  history: Array<{
    event: string
    payload: Record<string, unknown>
    createdAt: string
  }>
}

const statusLabels = {
  menunggu_persetujuan: { 
    text: 'Menunggu Persetujuan', 
    color: 'bg-amber-100 text-amber-700',
    dotColor: 'bg-amber-500'
  },
  disetujui: { 
    text: 'Disetujui', 
    color: 'bg-emerald-100 text-emerald-700',
    dotColor: 'bg-emerald-500'
  },
  ditolak: { 
    text: 'Ditolak', 
    color: 'bg-rose-100 text-rose-700',
    dotColor: 'bg-rose-500'
  },
  dibatalkan: { 
    text: 'Dibatalkan', 
    color: 'bg-gray-100 text-gray-700',
    dotColor: 'bg-gray-500'
  },
  selesai: { 
    text: 'Selesai', 
    color: 'bg-indigo-100 text-indigo-700',
    dotColor: 'bg-indigo-500'
  },
} as const

type Status = keyof typeof statusLabels

export default function DetailPermohonanAdminPage() {
  const router = useRouter()
  const params = useParams()
  const id = params?.id as string

  const [item, setItem] = useState<Permohonan | null>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [alasan, setAlasan] = useState('')
  const [error, setError] = useState('')

  const fetchPermohonan = async () => {
    setLoading(true)
    try {
      const response = await fetchPermohonanDetail(id)
      setItem(response.permohonan || response)
      setError('')
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || 'Gagal memuat detail permohonan.')
      } else if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Terjadi kesalahan tak terduga.')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (id) fetchPermohonan()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const handleAction = async (action: 'approve' | 'reject' | 'cancel') => {
    if (!item || processing) return

    if ((action === 'reject' || action === 'cancel') && !alasan.trim()) {
      alert('Alasan penolakan atau pembatalan harus diisi.')
      return
    }

    const confirmAction = confirm(`Yakin ingin ${action === 'approve' ? 'menyetujui' : action === 'reject' ? 'menolak' : 'membatalkan'} permohonan ini?`)
    if (!confirmAction) return

    setProcessing(true)
    setError('')

    try {
      if (action === 'approve') {
        await approvePermohonan(item.id)
      } else if (action === 'reject') {
        await rejectPermohonan(item.id, alasan)
      } else if (action === 'cancel') {
        await adminCancelPermohonan(item.id, alasan)
      }

      alert(
        `Permohonan berhasil ${
          action === 'approve' ? 'disetujui' : action === 'reject' ? 'ditolak' : 'dibatalkan'
        }.`
      )

      await fetchPermohonan()
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || `Gagal ${action} permohonan.`)
      } else if (err instanceof Error) {
        setError(err.message)
      } else {
        setError(`Gagal ${action} permohonan.`)
      }
    } finally {
      setProcessing(false)
    }
  }

  // Loading State - Modern Skeleton
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-indigo-50">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="h-8 bg-gray-200 rounded-lg w-48 mb-6 animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
            <div className="bg-white rounded-2xl shadow-sm ring-1 ring-black/5 p-8 space-y-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
              ))}
            </div>
            <div className="bg-white rounded-2xl shadow-sm ring-1 ring-black/5 p-8 space-y-4">
              <div className="h-12 bg-gray-100 rounded-xl animate-pulse" />
              <div className="h-12 bg-gray-100 rounded-xl animate-pulse" />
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
            onClick={() => router.back()}
            className="px-6 py-2.5 bg-gradient-to-r from-[#7C4DFF] to-[#68B4F6] text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200"
          >
            Kembali
          </button>
        </div>
      </div>
    )
  }

  // No Data State
  if (!item) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-indigo-50">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-[#7C4DFF] font-medium transition-colors duration-200 mb-6"
          >
            <ArrowLeft size={18} /> Kembali
          </button>
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md ring-1 ring-black/5 p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <ClipboardCheck className="text-gray-400" size={36} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Detail Tidak Ditemukan
            </h3>
            <p className="text-gray-600">
              Detail permohonan tidak tersedia
            </p>
          </div>
        </div>
      </div>
    )
  }

  const statusInfo = statusLabels[item.status as Status]
  const isPending = item.status === 'menunggu_persetujuan'
  const isCancellable = isPending || item.status === 'disetujui'

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-indigo-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header - Modern & Clean */}
        <header className="mb-8">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-[#7C4DFF] font-medium transition-colors duration-200 mb-4"
          >
            <ArrowLeft size={18} /> Kembali
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-gradient-to-br from-[#7C4DFF] to-[#68B4F6] rounded-xl shadow-lg">
                <ClipboardCheck className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-1">
                  Detail Permohonan
                </h1>
                <p className="text-gray-600">
                  Informasi lengkap permohonan peminjaman ruangan
                </p>
              </div>
            </div>

            {/* Status Badge - Sticky on scroll */}
            <div className="flex-shrink-0">
              <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold shadow-sm ${statusInfo.color}`}>
                <span className={`w-2 h-2 rounded-full ${statusInfo.dotColor} animate-pulse`} />
                {statusInfo.text}
              </span>
            </div>
          </div>
        </header>

        {/* Main Content - 2 Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
          {/* Left Column - Rincian Kegiatan */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md ring-1 ring-black/5 p-6 md:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg">
                <FileText className="text-white" size={20} />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Rincian Kegiatan</h2>
            </div>

            <div className="space-y-6">
              {/* Nama Kegiatan */}
              <InfoField
                icon={<ClipboardCheck size={20} className="text-[#7C4DFF]" />}
                label="Nama Kegiatan"
                value={item.namaKegiatan}
              />

              {/* Peminjam */}
              <InfoField
                icon={<User size={20} className="text-[#68B4F6]" />}
                label="Peminjam"
                value={item.peminjam.nama}
                bold
              />

              {/* Email Peminjam */}
              <InfoField
                icon={<Mail size={20} className="text-gray-400" />}
                label="Email Peminjam"
                value={item.peminjam.email}
              />

              {/* Ruangan */}
              <InfoField
                icon={<Building2 size={20} className="text-[#7C4DFF]" />}
                label="Ruangan"
                value={item.ruangan.nama}
                bold
              />

              {/* Tanggal */}
              <InfoField
                icon={<Calendar size={20} className="text-emerald-500" />}
                label="Tanggal"
                value={format(new Date(item.mulaiAt), 'd MMMM yyyy', { locale: idLocale })}
              />

              {/* Waktu */}
              <InfoField
                icon={<Clock size={20} className="text-amber-500" />}
                label="Waktu"
                value={`${format(new Date(item.mulaiAt), 'HH:mm')} – ${format(new Date(item.selesaiAt), 'HH:mm')} WIB`}
              />

              {/* Deskripsi */}
              {item.deskripsi && (
                <div className="pt-6 border-t border-gray-200">
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                    <FileText size={16} className="text-gray-400" />
                    Deskripsi Kegiatan
                  </label>
                  <div className="bg-gray-50 rounded-xl p-4 text-gray-800 leading-relaxed">
                    {item.deskripsi}
                  </div>
                </div>
              )}

              {/* Alasan Penolakan */}
              {item.alasanPenolakan && (
                <div className="pt-6 border-t border-gray-200">
                  <label className="flex items-center gap-2 text-sm font-semibold text-rose-700 mb-3">
                    <AlertCircle size={16} className="text-rose-500" />
                    Alasan Penolakan/Pembatalan
                  </label>
                  <div className="bg-rose-50 rounded-xl p-4 text-rose-800 leading-relaxed border border-rose-200">
                    {item.alasanPenolakan}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Card Tindakan */}
          <aside className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-md ring-1 ring-black/5 p-6 md:p-8 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-4">Info Pengajuan</h2>

              {/* ID Pengajuan */}
              <div className="mb-4">
                <label className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase mb-2">
                  <Hash size={14} />
                  ID Pengajuan
                </label>
                <p className="font-mono text-sm text-gray-800 bg-gray-50 px-3 py-2 rounded-lg break-all border border-gray-200">
                  {item.id}
                </p>
              </div>

              {/* Tanggal Pengajuan */}
              <div>
                <label className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase mb-2">
                  <Calendar size={14} />
                  Tanggal Pengajuan
                </label>
                <p className="text-sm text-gray-800 font-medium">
                  {format(new Date(item.createdAt), 'd MMMM yyyy, HH:mm', { locale: idLocale })} WIB
                </p>
              </div>
            </div>

            {/* Action Buttons - Pending Status */}
            {isPending && (
              <div className="pt-6 border-t border-gray-200 space-y-4">
                <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Tindakan</h3>

                <button
                  onClick={() => handleAction('approve')}
                  disabled={processing}
                  aria-label="Setujui permohonan"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold rounded-xl hover:shadow-lg hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  <Check size={18} />
                  {processing ? 'Memproses...' : 'Setujui Permohonan'}
                </button>

                <div className="space-y-3">
                  <label htmlFor="alasanPenolakan" className="block text-sm font-semibold text-gray-700">
                    Alasan Penolakan
                  </label>
                  <textarea
                    id="alasanPenolakan"
                    value={alasan}
                    onChange={(e) => setAlasan(e.target.value)}
                    rows={3}
                    placeholder="Masukkan alasan penolakan (opsional)"
                    disabled={processing}
                    aria-describedby="alasanHelp"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#7C4DFF]/20 focus:border-[#7C4DFF] transition-all duration-200 resize-none"
                  />
                  <p id="alasanHelp" className="text-xs text-gray-500">
                    Alasan akan dikirim ke peminjam jika permohonan ditolak
                  </p>

                  <button
                    onClick={() => handleAction('reject')}
                    disabled={processing}
                    aria-label="Tolak permohonan"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-rose-500 to-pink-500 text-white font-semibold rounded-xl hover:shadow-lg hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    <X size={18} />
                    {processing ? 'Memproses...' : 'Tolak Permohonan'}
                  </button>
                </div>
              </div>
            )}

            {/* Action Buttons - Cancellable Status (Approved) */}
            {isCancellable && !isPending && (
              <div className="pt-6 border-t border-gray-200 space-y-4">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                  <AlertCircle size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-800">
                    <p className="font-semibold mb-1">Perhatian</p>
                    <p>Permohonan ini sudah disetujui. Pembatalan akan menghapus peminjaman yang telah terjadwal.</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <label htmlFor="alasanPembatalan" className="block text-sm font-semibold text-gray-700">
                    Alasan Pembatalan
                  </label>
                  <textarea
                    id="alasanPembatalan"
                    value={alasan}
                    onChange={(e) => setAlasan(e.target.value)}
                    rows={3}
                    placeholder="Masukkan alasan pembatalan (wajib)"
                    disabled={processing}
                    aria-describedby="pembatalanHelp"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all duration-200 resize-none"
                  />
                  <p id="pembatalanHelp" className="text-xs text-gray-500">
                    Alasan pembatalan wajib diisi dan akan dikirim ke peminjam
                  </p>

                  <button
                    onClick={() => handleAction('cancel')}
                    disabled={processing}
                    aria-label="Batalkan permohonan"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-rose-500 to-pink-500 text-white font-semibold rounded-xl hover:shadow-lg hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    <X size={18} />
                    {processing ? 'Membatalkan...' : 'Batalkan Permohonan'}
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  )
}

/* 🧩 Helper Components */
function InfoField({
  icon,
  label,
  value,
  bold = false,
}: {
  icon: React.ReactNode
  label: string
  value: string
  bold?: boolean
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex-shrink-0 mt-1">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
          {label}
        </label>
        <p className={`text-gray-900 ${bold ? 'font-bold' : 'font-medium'}`}>
          {value || '-'}
        </p>
      </div>
    </div>
  )
}