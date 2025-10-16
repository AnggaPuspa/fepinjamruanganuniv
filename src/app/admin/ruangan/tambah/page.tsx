'use client'
import RuanganForm from '@/components/RuanganForm'

export default function TambahRuanganPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F6F8FF] via-white to-[#FAFBFF]">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header - Elegant & Simple */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Tambah Ruangan Baru
          </h1>
        </header>

        {/* Form Container */}
        <RuanganForm mode="tambah" />
      </div>
    </div>
  )
}
