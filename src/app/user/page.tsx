'use client'

import { useRouter } from 'next/navigation'
import { Calendar, Clock, Building2, ArrowRight } from 'lucide-react'

export default function UserDashboard() {
  const router = useRouter()
  
  // Data dummy untuk statistik pengguna (karena API belum menyediakan)
  const stats = [
    {
      title: 'Permohonan Menunggu',
      value: 2,
      icon: <Clock className="text-yellow-500" size={26} />,
      color: 'bg-yellow-50',
      path: '/user/riwayat?status=menunggu_persetujuan'
    },
    {
      title: 'Permohonan Disetujui',
      value: 5,
      icon: <Calendar className="text-green-500" size={26} />,
      color: 'bg-green-50',
      path: '/user/riwayat?status=disetujui'
    },
    {
      title: 'Total Riwayat',
      value: 8,
      icon: <Building2 className="text-blue-500" size={26} />,
      color: 'bg-blue-50',
      path: '/user/riwayat'
    },
  ]

  return (
    <div className="p-6 min-h-screen bg-gray-50">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-gray-800">Dashboard Mahasiswa</h1>
        <p className="text-gray-500 mt-2">
          Selamat datang di sistem peminjaman ruangan kampus.
        </p>
      </div>

      {/* Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((item) => (
            <div
                key={item.title}
                onClick={() => router.push(item.path)}
                className={`cursor-pointer flex items-center gap-4 p-5 rounded-2xl shadow-sm hover:shadow-md transition ${item.color}`}
            >
                <div className="p-3 bg-white rounded-xl shadow-inner">{item.icon}</div>
                <div>
                    <p className="text-sm text-gray-600">{item.title}</p>
                    <h3 className="text-2xl font-bold text-gray-800">{item.value}</h3>
                </div>
            </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Cek Ruangan */}
        <div
          onClick={() => router.push('/user/cek-ruangan')}
          className="cursor-pointer bg-white hover:shadow-lg transition-all shadow rounded-2xl p-6 border border-gray-100 group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-blue-100 text-blue-600">
              <Building2 size={28} />
            </div>
            <ArrowRight className="text-gray-400 group-hover:text-blue-500 transition" size={20} />
          </div>
          <h2 className="text-lg font-medium text-gray-800">Cek Ruangan</h2>
          <p className="text-sm text-gray-500 mt-1">
            Lihat daftar ruangan yang tersedia dan jadwal penggunaannya.
          </p>
        </div>

        {/* Ajukan Peminjaman */}
        <div
          onClick={() => router.push('/user/peminjaman')}
          className="cursor-pointer bg-white hover:shadow-lg transition-all shadow rounded-2xl p-6 border border-gray-100 group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-green-100 text-green-600">
              <Calendar size={28} />
            </div>
            <ArrowRight className="text-gray-400 group-hover:text-green-500 transition" size={20} />
          </div>
          <h2 className="text-lg font-medium text-gray-800">Ajukan Peminjaman</h2>
          <p className="text-sm text-gray-500 mt-1">
            Isi formulir pengajuan peminjaman ruangan secara online.
          </p>
        </div>

        {/* Riwayat */}
        <div
          onClick={() => router.push('/user/riwayat')}
          className="cursor-pointer bg-white hover:shadow-lg transition-all shadow rounded-2xl p-6 border border-gray-100 group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-yellow-100 text-yellow-600">
              <Clock size={28} />
            </div>
            <ArrowRight className="text-gray-400 group-hover:text-yellow-500 transition" size={20} />
          </div>
          <h2 className="text-lg font-medium text-gray-800">Riwayat Peminjaman</h2>
          <p className="text-sm text-gray-500 mt-1">
            Lihat status dan detail pengajuan yang pernah kamu buat.
          </p>
        </div>
      </div>
    </div>
  )
}