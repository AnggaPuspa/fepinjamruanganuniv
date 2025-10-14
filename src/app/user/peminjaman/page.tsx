'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { createPermohonan } from '@/lib/api' 
import { ArrowLeft, Send } from 'lucide-react'
import toast from 'react-hot-toast';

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

  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const toastId = toast.loading('Mengirim pengajuan...');

    try {
      // =================================================================
      // PERBAIKAN LOGIKA PENANGANAN WAKTU LEWAT TENGAH MALAM
      // =================================================================
      const mulaiDateObj = new Date(`${tanggal}T${jamMulai}`);
      const selesaiDateObj = new Date(`${tanggal}T${jamSelesai}`);

      // Jika jam selesai lebih kecil dari jam mulai, tambahkan 1 hari ke tanggal selesai
      if (selesaiDateObj <= mulaiDateObj) {
        selesaiDateObj.setDate(selesaiDateObj.getDate() + 1);
      }
      
      const permohonanData = {
        ruangan_id: ruanganId,
        nama_kegiatan: namaKegiatan,
        deskripsi,
        // Kirim dalam format ISO string yang sudah benar
        mulai_at: mulaiDateObj.toISOString(),
        selesai_at: selesaiDateObj.toISOString(),
      }
      // =================================================================
      // AKHIR DARI PERBAIKAN
      // =================================================================
      
      await createPermohonan(permohonanData);
      
      toast.success('Pengajuan peminjaman berhasil dikirim!', { id: toastId });
      router.push('/user/riwayat');

    } catch (error: unknown) {
      let errorMessage = 'Gagal mengirim pengajuan. Silakan coba lagi.';
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      toast.error(errorMessage, { id: toastId });
      
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto bg-white shadow-xl rounded-2xl p-8 mt-8">
      <h1 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
        Form Pengajuan Peminjaman Ruangan
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nama Ruangan</label>
          <input
            type="text"
            value={ruanganNama}
            readOnly
            className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-100 cursor-not-allowed"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nama Kegiatan</label>
          <input
            type="text"
            value={namaKegiatan}
            onChange={(e) => setNamaKegiatan(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow"
            placeholder="Contoh: Seminar Teknologi Informasi"
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi Kegiatan</label>
          <textarea
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            rows={3}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow"
            placeholder="Tambahkan keterangan tambahan jika ada..."
            disabled={isLoading}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal</label>
            <input
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow"
              disabled={isLoading}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Waktu</label>
            <div className="flex gap-2">
              <input
                type="time"
                value={jamMulai}
                onChange={(e) => setJamMulai(e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow"
                disabled={isLoading}
              />
              <span className="self-center text-gray-500">-</span>
              <input
                type="time"
                value={jamSelesai}
                onChange={(e) => setJamSelesai(e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow"
                disabled={isLoading}
              />
            </div>
          </div>
        </div>
        <div className="flex justify-between items-center pt-6 border-t mt-4">
          <Button
            type="button"
            onClick={() => router.back()}
            variant="outline"
            className="px-4 py-2 rounded-lg"
            disabled={isLoading}
          >
            <ArrowLeft size={16} /> Kembali
          </Button>
          <Button
            type="submit"
            className={`bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={isLoading}
          >
            <Send size={16} /> {isLoading ? 'Mengirim...' : 'Kirim Pengajuan'}
          </Button>
        </div>
      </form>
    </div>
  )
}