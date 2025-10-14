'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ArrowLeft, Check, Trash2, X, AlertCircle } from 'lucide-react'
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
    payload: any
    createdAt: string
  }>
}

const statusLabels = {
  menunggu_persetujuan: { text: 'Menunggu Persetujuan', color: 'bg-yellow-100 text-yellow-800' },
  disetujui: { text: 'Disetujui', color: 'bg-green-100 text-green-800' },
  ditolak: { text: 'Ditolak', color: 'bg-red-100 text-red-800' },
  dibatalkan: { text: 'Dibatalkan', color: 'bg-gray-100 text-gray-700' },
  selesai: { text: 'Selesai', color: 'bg-gray-200 text-gray-800' },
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
  }, [id])

  const handleAction = async (action: 'approve' | 'reject' | 'cancel') => {
    if (!item || processing) return

    if ((action === 'reject' || action === 'cancel') && !alasan.trim()) {
      alert('Alasan penolakan atau pembatalan harus diisi.')
      return
    }

    const confirmAction = confirm(`Yakin ingin ${action} permohonan ini?`)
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
        `Permohonan berhasil di${
          action === 'approve' ? 'setujui' : action === 'reject' ? 'tolak' : 'batalkan'
        }.`
      )

      await fetchPermohonan() // Refresh data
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

  // State: Loading
  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-gray-500 animate-pulse">
        <div className="w-10 h-10 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin mb-4" />
        Memuat detail permohonan...
      </div>
    )
  }

  // State: Error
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

  // State: Tidak ada data
  if (!item) {
    return (
      <div className="min-h-[50vh] p-6">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-800"
        >
          <ArrowLeft size={16} /> Kembali
        </button>
        <div className="mt-8 bg-white rounded-2xl shadow p-6 text-center text-gray-600">
          Detail permohonan tidak ditemukan.
        </div>
      </div>
    )
  }

  const statusInfo = statusLabels[item.status as Status]
  const isPending = item.status === 'menunggu_persetujuan'
  const isCancellable = isPending || item.status === 'disetujui'

  return (
    <div className="min-h-[70vh] p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft size={16} /> Kembali
          </button>
          <div>
            <h1 className="text-2xl font-semibold text-gray-800">Detail Permohonan</h1>
            <p className="text-sm text-gray-500">Informasi lengkap permohonan</p>
          </div>
        </div>
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${statusInfo.color}`}
        >
          {statusInfo.text}
        </span>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Info Kegiatan */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow p-6 border border-gray-100">
          <h2 className="text-lg font-medium text-gray-700 mb-4">Rincian Kegiatan</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Info label="Nama Kegiatan" value={item.namaKegiatan} />
            <Info label="Ruangan" value={item.ruangan.nama} />
            <Info label="Peminjam" value={item.peminjam.nama} />
            <Info label="Email Peminjam" value={item.peminjam.email} />
            <Info
              label="Tanggal"
              value={format(new Date(item.mulaiAt), 'd MMMM yyyy', { locale: idLocale })}
            />
            <Info
              label="Waktu"
              value={`${format(new Date(item.mulaiAt), 'HH:mm')} – ${format(
                new Date(item.selesaiAt),
                'HH:mm'
              )}`}
            />
          </div>

          {item.deskripsi && (
            <Section label="Deskripsi Kegiatan" color="gray" content={item.deskripsi} />
          )}

          {item.alasanPenolakan && (
            <Section
              label="Alasan Penolakan/Pembatalan"
              color="red"
              content={item.alasanPenolakan}
            />
          )}
        </div>

        {/* Right: Aksi */}
        <aside className="bg-white rounded-2xl shadow p-6 border border-gray-100 flex flex-col gap-4">
          <Info label="ID Pengajuan" value={item.id} mono />
          <Info
            label="Tanggal Pengajuan"
            value={format(new Date(item.createdAt), 'd MMMM yyyy HH:mm', { locale: idLocale })}
          />

          {isPending && (
            <div className="mt-4 flex flex-col gap-3">
              <ActionButton
                color="green"
                icon={<Check size={16} />}
                label="Setujui Permohonan"
                loadingLabel="Memproses..."
                onClick={() => handleAction('approve')}
                disabled={processing}
              />

              <div className="mt-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Alasan Penolakan
                </label>
                <textarea
                  value={alasan}
                  onChange={(e) => setAlasan(e.target.value)}
                  rows={2}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  placeholder="Opsional: masukkan alasan penolakan"
                  disabled={processing}
                />
                <ActionButton
                  color="red"
                  icon={<X size={16} />}
                  label="Tolak Permohonan"
                  loadingLabel="Memproses..."
                  onClick={() => handleAction('reject')}
                  disabled={processing}
                  className="mt-2"
                />
              </div>
            </div>
          )}

          {isCancellable && !isPending && (
            <div className="mt-4 flex flex-col gap-3">
              <div className="p-4 bg-gray-50 rounded-lg text-sm text-gray-600 flex items-start gap-2">
                <AlertCircle size={16} className="text-yellow-500 mt-0.5" />
                <p>
                  Permohonan ini sudah disetujui. Pembatalan akan membatalkan peminjaman yang sudah
                  ada.
                </p>
              </div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Alasan Pembatalan
              </label>
              <textarea
                value={alasan}
                onChange={(e) => setAlasan(e.target.value)}
                rows={2}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                placeholder="Masukkan alasan pembatalan"
                disabled={processing}
              />
              <ActionButton
                color="red"
                icon={<Trash2 size={16} />}
                label="Batalkan Permohonan"
                loadingLabel="Membatalkan..."
                onClick={() => handleAction('cancel')}
                disabled={processing}
                className="mt-2"
              />
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

/* 🧩 Komponen kecil agar kode lebih rapi */
function Info({
  label,
  value,
  mono = false,
}: {
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p
        className={`text-gray-800 font-medium ${mono ? 'font-mono text-sm break-all' : ''}`}
      >
        {value || '-'}
      </p>
    </div>
  )
}

function Section({
  label,
  color,
  content,
}: {
  label: string
  color: 'gray' | 'red'
  content: string
}) {
  const bg = color === 'red' ? 'bg-red-50 text-red-700' : 'bg-gray-50 text-gray-700'
  return (
    <div className="mt-6">
      <p className="text-xs text-gray-500">{label}</p>
      <div className={`mt-2 p-4 rounded-lg ${bg}`}>{content}</div>
    </div>
  )
}

function ActionButton({
  color,
  icon,
  label,
  loadingLabel,
  onClick,
  disabled,
  className = '',
}: {
  color: 'green' | 'red'
  icon: React.ReactNode
  label: string
  loadingLabel: string
  onClick: () => void
  disabled: boolean
  className?: string
}) {
  const base =
    color === 'green'
      ? 'bg-green-600 hover:bg-green-700 disabled:bg-green-400'
      : 'bg-red-600 hover:bg-red-700 disabled:bg-red-400'
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full inline-flex items-center justify-center gap-2 py-2 rounded-lg text-white transition ${base} ${className}`}
    >
      {icon} {disabled ? loadingLabel : label}
    </button>
  )
}
