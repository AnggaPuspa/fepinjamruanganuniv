'use client'
import RuanganForm from '@/components/RuanganForm'

export default function TambahRuanganPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold text-gray-800 mb-6">Tambah Ruangan Baru</h1>
      {/* Memuat formulir dalam mode "tambah" */}
      <RuanganForm mode="tambah" />
    </div>
  )
}
