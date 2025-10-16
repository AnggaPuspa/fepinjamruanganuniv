'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createPermohonan } from '@/lib/api' 
import { ArrowLeft, Send, Calendar, Clock, Users, FileText, Building2, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function PeminjamanPage() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const ruanganId = searchParams.get('ruanganId') || ''
  const ruanganNama = searchParams.get('ruanganNama') || ''
  
  const [namaKegiatan, setNamaKegiatan] = useState('')
  const [deskripsi, setDeskripsi] = useState('')
  const [tanggal, setTanggal] = useState('')
  const [jamMulai, setJamMulai] = useState('')
  const [jamSelesai, setJamSelesai] = useState('')
  const [jumlahPeserta, setJumlahPeserta] = useState<number>(0)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!ruanganId || !ruanganNama) {
      toast.error('Ruangan tidak valid. Silakan pilih ruangan terlebih dahulu.')
      
      const timer = setTimeout(() => {
        router.replace('/user/cek-ruangan')
      }, 1500)
      
      return () => clearTimeout(timer)
    }
  }, [ruanganId, ruanganNama, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!ruanganId) {
      toast.error('ID Ruangan tidak ditemukan. Silakan pilih ruangan kembali.')
      router.push('/user/cek-ruangan')
      return
    }

    setIsLoading(true)
    const toastId = toast.loading('Mengirim pengajuan...')

    try {
      // Validasi tanggal tidak boleh di masa lalu
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const selectedDate = new Date(tanggal)
      
      if (selectedDate < today) {
        toast.error('Tanggal tidak boleh di masa lalu', { id: toastId })
        setIsLoading(false)
        return
      }

      // Buat objek tanggal dan waktu
      const mulaiDateObj = new Date(`${tanggal}T${jamMulai}`)
      const selesaiDateObj = new Date(`${tanggal}T${jamSelesai}`)

      // Jika jam selesai lebih kecil dari jam mulai, tambahkan 1 hari ke tanggal selesai
      if (selesaiDateObj <= mulaiDateObj) {
        selesaiDateObj.setDate(selesaiDateObj.getDate() + 1)
      }
      
      const permohonanData = {
        ruanganId: ruanganId,
        namaKegiatan: namaKegiatan,
        deskripsi,
        mulaiAt: mulaiDateObj.toISOString(),
        selesaiAt: selesaiDateObj.toISOString(),
        jumlahPeserta: jumlahPeserta,
      }
      
      await createPermohonan(permohonanData)
      
      toast.success('Pengajuan peminjaman berhasil dikirim!', { id: toastId })
      router.push('/user/riwayat')

    } catch (error: unknown) {
      let errorMessage = 'Gagal mengirim pengajuan. Silakan coba lagi.'
      if (error instanceof Error) {
        errorMessage = error.message
      }
      toast.error(errorMessage, { id: toastId })
      
    } finally {
      setIsLoading(false)
    }
  }

  if (!ruanganId || !ruanganNama) {
    return null
  }

  return (
    <div className="p-6 md:p-8 bg-gray-50 dark:bg-gray-950 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Form Pengajuan Peminjaman
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Isi formulir di bawah ini untuk mengajukan peminjaman ruangan.
        </p>
      </div>

      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-2xl shadow-sm p-6 mb-6 flex items-center gap-4">
        <div className="p-3 bg-white/20 rounded-xl">
          <Building2 size={32} />
        </div>
        <div>
          <p className="text-sm opacity-90">Ruangan yang dipilih:</p>
          <h2 className="text-2xl font-bold">{ruanganNama}</h2>
          <p className="text-xs opacity-75 mt-1">ID Ruangan otomatis terisi</p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              <FileText size={16} className="text-purple-600 dark:text-purple-400" />
              Nama Kegiatan <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={namaKegiatan}
              onChange={(e) => setNamaKegiatan(e.target.value)}
              required
              className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
              placeholder="Contoh: Seminar Teknologi Informasi"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              <FileText size={16} className="text-purple-600 dark:text-purple-400" />
              Deskripsi Kegiatan
            </label>
            <textarea
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              rows={4}
              className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all resize-none"
              placeholder="Tambahkan keterangan tambahan jika ada..."
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              <Users size={16} className="text-purple-600 dark:text-purple-400" />
              Jumlah Peserta <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              value={jumlahPeserta || ''}
              onChange={(e) => setJumlahPeserta(Number(e.target.value))}
              required
              min="1"
              className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
              placeholder="Masukkan jumlah peserta"
              disabled={isLoading}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                <Calendar size={16} className="text-purple-600 dark:text-purple-400" />
                Tanggal <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                required
                min={new Date().toISOString().split('T')[0]}
                className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                disabled={isLoading}
                placeholder="Pilih tanggal"
                title="Pilih tanggal kegiatan"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                <Clock size={16} className="text-purple-600 dark:text-purple-400" />
                Waktu <span className="text-rose-500">*</span>
              </label>
              <div className="flex gap-3 items-center">
                <input
                  type="time"
                  value={jamMulai}
                  onChange={(e) => setJamMulai(e.target.value)}
                  required
                  className="flex-1 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                  disabled={isLoading}
                  title="Jam mulai"
                />
                <span className="text-gray-500 dark:text-gray-400 font-semibold">–</span>
                <input
                  type="time"
                  value={jamSelesai}
                  onChange={(e) => setJamSelesai(e.target.value)}
                  required
                  className="flex-1 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                  disabled={isLoading}
                  title="Jam selesai"
                />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 flex items-center gap-1">
                <AlertCircle size={12} />
                Jika acara melewati tengah malam, sistem akan otomatis menambahkan 1 hari.
              </p>
            </div>
          </div>

          <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-xl p-4">
            <p className="text-sm text-purple-800 dark:text-purple-300 flex items-start gap-2">
              <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
              <span>
                <strong>Informasi:</strong> Pengajuan peminjaman akan diproses oleh admin. 
                Anda dapat memantau status pengajuan di halaman <strong>Riwayat Peminjaman</strong>.
              </span>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-6 border-t border-gray-200 dark:border-gray-800">
            <button
              type="button"
              onClick={() => router.back()}
              disabled={isLoading}
              className="w-full sm:w-auto px-6 py-3 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <ArrowLeft size={18} />
              Kembali
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full sm:w-auto px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Send size={18} />
              {isLoading ? 'Mengirim...' : 'Kirim Pengajuan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}