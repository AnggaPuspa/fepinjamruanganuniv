'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createRuangan, updateRuangan, fetchRuanganById } from '@/lib/api'
import { ArrowLeft, Save } from 'lucide-react'

// Definisikan tipe dasar Ruangan sesuai skema BE
type RuanganFormData = {
  nama: string
  tipe: string
  kapasitas: number
  deskripsi: string
  fasilitasInput: string // String fasilitas dipisahkan koma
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

  // Load data untuk mode edit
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
        } catch (err: any) {
          setInitialLoadError(true)
          setError(err.message || 'Gagal memuat data ruangan untuk diedit.')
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
    } catch (err: any) {
      setError(err.message || `Gagal ${mode} ruangan.`)
    } finally {
      setLoading(false)
    }
  }

  if (loading && mode === 'edit') {
    return <div className="p-6">Memuat data ruangan...</div>
  }

  if (initialLoadError) {
    return (
        <div className="bg-red-100 border border-red-400 text-red-700 p-4 rounded-xl">
            <h2 className="font-semibold mb-2">Gagal Memuat</h2>
            <p>{error}</p>
            <button onClick={() => router.push('/admin/ruangan')} className="mt-4 text-blue-600 underline">
                Kembali ke Daftar Ruangan
            </button>
        </div>
    )
  }


  return (
    <div className="max-w-xl bg-white shadow-lg rounded-2xl p-6 border border-gray-100">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4" role="alert">
          <span className="block sm:inline">{error}</span>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-5">
        
        {/* Nama Ruangan */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nama Ruangan</label>
          <input
            type="text"
            value={formData.nama}
            onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            placeholder="Contoh: Lab Komputer C-301"
            disabled={loading}
          />
        </div>

        {/* Tipe Ruangan */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tipe Ruangan</label>
          <select
            value={formData.tipe}
            onChange={(e) => setFormData({ ...formData, tipe: e.target.value })}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white"
            disabled={loading}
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
          <label className="block text-sm font-medium text-gray-700 mb-1">Kapasitas (Orang)</label>
          <input
            type="number"
            value={formData.kapasitas}
            onChange={(e) => setFormData({ ...formData, kapasitas: parseInt(e.target.value) || 0 })}
            required
            min="1"
            max="1000"
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            placeholder="Min 1, Max 1000"
            disabled={loading}
          />
        </div>
        
        {/* Fasilitas */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Fasilitas (Pisahkan dengan koma)</label>
          <input
            type="text"
            value={formData.fasilitasInput}
            onChange={(e) => setFormData({ ...formData, fasilitasInput: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            placeholder="Contoh: Proyektor, AC, Whiteboard"
            disabled={loading}
          />
        </div>

        {/* Deskripsi */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi Ruangan</label>
          <textarea
            value={formData.deskripsi}
            onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
            rows={3}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            placeholder="Deskripsi detail tentang ruangan..."
            disabled={loading}
          />
        </div>


        {/* Tombol Aksi */}
        <div className="flex justify-between items-center pt-4 border-t">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 py-2 px-4 rounded-lg border border-gray-400 text-gray-700 hover:bg-gray-100"
            disabled={loading}
          >
            <ArrowLeft size={16} /> Kembali
          </button>

          <button
            type="submit"
            className={`inline-flex items-center gap-2 bg-green-600 text-white py-2 px-6 rounded-lg font-semibold hover:bg-green-700 transition ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={loading}
          >
            <Save size={16} /> {loading ? 'Menyimpan...' : (mode === 'tambah' ? 'Simpan Ruangan' : 'Perbarui Ruangan')}
          </button>
        </div>
      </form>
    </div>
  )
}