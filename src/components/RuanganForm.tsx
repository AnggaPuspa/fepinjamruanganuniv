'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createRuangan, updateRuangan, fetchRuanganById } from '@/lib/api'
import { ArrowLeft, Save, Building2, Users, FileText, Wrench } from 'lucide-react'

type RuanganFormData = {
  nama: string
  tipe: string
  kapasitas: number
  deskripsi: string
  fasilitasInput: string 
}

type Mode = 'tambah' | 'edit'

interface RuanganFormProps {
  mode: Mode
  ruanganId?: string
}

const initialFormData: RuanganFormData = {
  nama: '',
  tipe: 'kelas',
  kapasitas: 10,
  deskripsi: '',
  fasilitasInput: ''
}

export default function RuanganForm({ mode, ruanganId }: RuanganFormProps) {
  const [formData, setFormData] = useState(initialFormData)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [initialLoadError, setInitialLoadError] = useState(false)
  const router = useRouter()

  const validTipes = ['kelas', 'laboratorium', 'auditorium', 'aula', 'ruang_meeting', 'lainnya']

  useEffect(() => {
    if (mode === 'edit' && ruanganId) {
      const loadRuanganData = async () => {
        setLoading(true)
        setInitialLoadError(false)
        try {
          const ruanganData = await fetchRuanganById(ruanganId)

          if (ruanganData) {
            setFormData({
              nama: ruanganData.nama || '',
              tipe: ruanganData.tipe || 'kelas',
              kapasitas: ruanganData.kapasitas || 10,
              deskripsi: ruanganData.deskripsi || '',
              fasilitasInput: Array.isArray(ruanganData.fasilitas) ? ruanganData.fasilitas.join(', ') : ''
            })
          } else {
            setInitialLoadError(true)
            setError('Data ruangan tidak ditemukan.')
          }
        } catch (err: unknown) {
          setInitialLoadError(true)
          const errorMessage = err instanceof Error ? err.message : 'Gagal memuat data ruangan untuk diedit.'
          setError(errorMessage)
        } finally {
          setLoading(false)
        }
      }
      loadRuanganData()
    }
  }, [mode, ruanganId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const payload = {
      nama: formData.nama,
      tipe: formData.tipe,
      kapasitas: Number(formData.kapasitas),
      deskripsi: formData.deskripsi || null,
      fasilitas: formData.fasilitasInput.split(',').map(f => f.trim()).filter(f => f.length > 0)
    }

    try {
      if (mode === 'tambah') {
        await createRuangan(payload)
        alert('Ruangan berhasil ditambahkan!')
      } else if (mode === 'edit' && ruanganId) {
        await updateRuangan(ruanganId, payload)
        alert('Ruangan berhasil diperbarui!')
      }
      router.push('/admin/ruangan')
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : `Gagal ${mode} ruangan.`
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  if (loading && mode === 'edit') {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-md ring-1 ring-black/5 p-8">
          <div className="flex flex-col items-center justify-center py-12">
            <div className="w-12 h-12 border-4 border-gray-200 border-t-[#7C4DFF] rounded-full animate-spin mb-4" />
            <p className="text-gray-600">Memuat data ruangan...</p>
          </div>
        </div>
      </div>
    )
  }

  if (initialLoadError) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-md ring-1 ring-black/5 p-8">
          <div className="bg-rose-50 border border-rose-200 text-rose-800 p-6 rounded-2xl">
            <h2 className="font-semibold text-lg mb-2">Gagal Memuat Data</h2>
            <p className="mb-4">{error}</p>
            <button 
              onClick={() => router.push('/admin/ruangan')} 
              className="inline-flex items-center gap-2 text-[#7C4DFF] hover:text-[#68B4F6] font-semibold hover:underline transition-colors duration-200"
            >
              <ArrowLeft size={16} />
              Kembali ke Daftar Ruangan
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-[0_10px_25px_-10px_rgba(16,24,40,0.1)] ring-1 ring-black/5 p-8">
        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-2xl mb-6 flex items-start gap-3" role="alert">
            <div className="flex-shrink-0 mt-0.5">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <span className="flex-1">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Nama Ruangan */}
          <div>
            <label htmlFor="namaRuangan" className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
              <Building2 size={16} className="text-[#7C4DFF]" />
              Nama Ruangan
            </label>
            <input
              id="namaRuangan"
              type="text"
              value={formData.nama}
              onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
              required
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-900 placeholder:text-gray-400 hover:border-[#7C4DFF]/30 focus:outline-none focus:ring-2 focus:ring-[#7C4DFF]/20 focus:border-[#7C4DFF] transition-all duration-200"
              placeholder="Contoh: Lab Komputer C-301"
              disabled={loading}
            />
          </div>

          {/* Tipe Ruangan */}
          <div>
            <label htmlFor="tipeRuangan" className="block text-sm font-semibold text-gray-700 mb-2">
              Tipe Ruangan
            </label>
            <select
              id="tipeRuangan"
              value={formData.tipe}
              onChange={(e) => setFormData({ ...formData, tipe: e.target.value })}
              required
              className="w-full border border-gray-300 rounded-xl px-4 py-3 bg-white text-gray-900 font-medium hover:border-[#7C4DFF]/30 focus:outline-none focus:ring-2 focus:ring-[#7C4DFF]/20 focus:border-[#7C4DFF] transition-all duration-200 appearance-none cursor-pointer"
              disabled={loading}
              title="Pilih tipe ruangan"
            >
              {validTipes.map(tipe => (
                <option key={tipe} value={tipe}>
                  {tipe.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </option>
              ))}
            </select>
          </div>

          {/* Kapasitas */}
          <div>
            <label htmlFor="kapasitas" className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
              <Users size={16} className="text-gray-400" />
              Kapasitas (Orang)
            </label>
            <input
              id="kapasitas"
              type="number"
              value={formData.kapasitas}
              onChange={(e) => setFormData({ ...formData, kapasitas: parseInt(e.target.value) || 0 })}
              required
              min="1"
              max="1000"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-900 placeholder:text-gray-400 hover:border-[#7C4DFF]/30 focus:outline-none focus:ring-2 focus:ring-[#7C4DFF]/20 focus:border-[#7C4DFF] transition-all duration-200"
              placeholder="Min 1, Max 1000"
              disabled={loading}
            />
          </div>
          
          {/* Fasilitas */}
          <div>
            <label htmlFor="fasilitas" className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
              <Wrench size={16} className="text-gray-400" />
              Fasilitas
            </label>
            <input
              id="fasilitas"
              type="text"
              value={formData.fasilitasInput}
              onChange={(e) => setFormData({ ...formData, fasilitasInput: e.target.value })}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-900 placeholder:text-gray-400 hover:border-[#7C4DFF]/30 focus:outline-none focus:ring-2 focus:ring-[#7C4DFF]/20 focus:border-[#7C4DFF] transition-all duration-200"
              placeholder="Contoh: Proyektor, AC, Whiteboard"
              disabled={loading}
            />
            <p className="mt-1.5 text-xs text-gray-500">Pisahkan setiap fasilitas dengan koma</p>
          </div>

          {/* Deskripsi */}
          <div>
            <label htmlFor="deskripsi" className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
              <FileText size={16} className="text-gray-400" />
              Deskripsi Ruangan
            </label>
            <textarea
              id="deskripsi"
              value={formData.deskripsi}
              onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
              rows={4}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-900 placeholder:text-gray-400 hover:border-[#7C4DFF]/30 focus:outline-none focus:ring-2 focus:ring-[#7C4DFF]/20 focus:border-[#7C4DFF] transition-all duration-200 resize-none"
              placeholder="Deskripsi detail tentang ruangan..."
              disabled={loading}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => router.back()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border-2 border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 hover:border-gray-400 transition-all duration-200"
              disabled={loading}
            >
              <ArrowLeft size={18} />
              Kembali
            </button>

            <button
              type="submit"
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-200 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              disabled={loading}
            >
              <Save size={18} />
              {loading ? 'Menyimpan...' : (mode === 'tambah' ? 'Simpan Ruangan' : 'Perbarui Ruangan')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}