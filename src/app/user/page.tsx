'use client'

import { useRouter } from 'next/navigation'
import { Calendar, Clock, Building2, ArrowRight, CheckCircle, ClipboardList, CalendarPlus, History } from 'lucide-react'

export default function UserDashboard() {
  const router = useRouter()
  
  const stats = [
    {
      title: 'Permohonan Menunggu',
      value: 0,
      icon: <Clock className="text-amber-600" size={28} />,
      color: 'bg-gradient-to-br from-amber-50 to-orange-50',
      borderColor: 'border-amber-100',
      badgeColor: 'bg-amber-100 text-amber-700',
      badge: 'Aktif',
      path: '/user/riwayat?status=menunggu_persetujuan'
    },
    {
      title: 'Permohonan Disetujui',
      value: 0,
      icon: <CheckCircle className="text-emerald-600" size={28} />,
      color: 'bg-gradient-to-br from-emerald-50 to-green-50',
      borderColor: 'border-emerald-100',
      badgeColor: 'bg-emerald-100 text-emerald-700',
      badge: 'Selesai',
      path: '/user/riwayat?status=disetujui'
    },
    {
      title: 'Total Riwayat',
      value: 0,
      icon: <ClipboardList className="text-blue-600" size={28} />,
      color: 'bg-gradient-to-br from-blue-50 to-purple-50',
      borderColor: 'border-blue-100',
      badgeColor: 'bg-blue-100 text-blue-700',
      badge: 'Total',
      path: '/user/riwayat'
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-orange-50">
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Building2 className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-800 tracking-tight">
                DASHBOARD MAHASISWA
              </h1>
              <p className="text-gray-500 mt-1">
                Selamat datang di sistem peminjaman ruangan kampus.
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <section className="mb-10">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Ringkasan</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {stats.map((item) => (
              <div
                key={item.title}
                onClick={() => router.push(item.path)}
                className={`cursor-pointer ${item.color} rounded-2xl p-6 border ${item.borderColor} shadow-sm hover:shadow-md transition-all duration-300 group`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-14 h-14 bg-white/80 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                    {item.icon}
                  </div>
                  <span className={`text-xs font-semibold ${item.badgeColor} px-3 py-1 rounded-full`}>
                    {item.badge}
                  </span>
                </div>
                <h3 className="text-sm font-medium text-gray-600 mb-1">{item.title}</h3>
                <p className="text-4xl font-bold text-gray-800">{item.value}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Menu Utama</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              onClick={() => router.push('/user/cek-ruangan')}
              className="cursor-pointer bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group border border-gray-100"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-blue-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Building2 className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2 group-hover:text-purple-600 transition-colors">
                Cek Ruangan
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-4">
                Lihat daftar ruangan yang tersedia dan jadwal penggunaannya.
              </p>
              <div className="flex items-center text-purple-600 font-medium text-sm group-hover:gap-2 transition-all">
                Lihat Ruangan
                <ArrowRight className="w-4 h-4 ml-1 group-hover:ml-2 transition-all" />
              </div>
            </div>

            <div
              onClick={() => router.push('/user/peminjaman')}
              className="cursor-pointer bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group border border-gray-100"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-orange-100 to-amber-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <CalendarPlus className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2 group-hover:text-orange-600 transition-colors">
                Ajukan Peminjaman
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-4">
                Isi formulir pengajuan peminjaman ruangan secara online.
              </p>
              <div className="flex items-center text-orange-600 font-medium text-sm group-hover:gap-2 transition-all">
                Buat Pengajuan
                <ArrowRight className="w-4 h-4 ml-1 group-hover:ml-2 transition-all" />
              </div>
            </div>

            <div
              onClick={() => router.push('/user/riwayat')}
              className="cursor-pointer bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group border border-gray-100"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <History className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors">
                Riwayat Peminjaman
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-4">
                Lihat status dan detail pengajuan yang pernah kamu buat.
              </p>
              <div className="flex items-center text-blue-600 font-medium text-sm group-hover:gap-2 transition-all">
                Lihat Riwayat
                <ArrowRight className="w-4 h-4 ml-1 group-hover:ml-2 transition-all" />
              </div>
            </div>
          </div>
        </section>

        <footer className="mt-12 pt-8 border-t border-gray-200">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
            <p>© 2025 Sistem Peminjaman Ruangan. Primakara University.</p>
            <div className="flex items-center gap-6">
              <a href="#" className="hover:text-purple-600 transition-colors font-medium">Bantuan</a>
              <span className="text-gray-300">•</span>
              <a href="#" className="hover:text-purple-600 transition-colors font-medium">Kebijakan Privasi</a>
            </div>
          </div>
        </footer>
      </main>
    </div>
  )
}