'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { login } from '@/lib/api' // Menggunakan fungsi login dari file api.ts

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      // API call: mengambil access_token dan data user (termasuk role)
      const { access_token, refresh_token, user } = await login(email, password)
      
      // Simpan token dan data user ke localStorage
      localStorage.setItem('access_token', access_token)
      localStorage.setItem('refresh_token', refresh_token) // Simpan refresh token untuk interceptor
      localStorage.setItem('user', JSON.stringify(user))

      // PERBAIKAN: Membandingkan role dengan huruf kecil sesuai output BE
      if (user.role === 'admin') {
        router.push('/admin')
      } else if (user.role === 'user') {
        router.push('/user')
      } else {
        // Ini adalah fallback yang memicu pesan error yang Anda lihat
        setError('Peran pengguna tidak valid')
      }
    } catch (err: any) {
      // Penanganan error dari Axios
      setError(err.message || 'Gagal login. Silakan coba lagi.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-sm transform transition-transform hover:scale-105">
        <div className="flex justify-center mb-6">
          {/* Ikon untuk visual yang lebih baik */}
          <svg className="w-16 h-16 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-center mb-2 text-blue-800">Login</h1>
        <p className="text-sm text-center text-gray-600 mb-8">Masuk ke Sistem Peminjaman Ruangan</p>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4" role="alert">
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-gray-300 rounded-xl px-5 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border border-gray-300 rounded-xl px-5 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow"
            required
          />
          <button
            type="submit"
            className={`bg-blue-600 text-white rounded-xl py-3 font-semibold hover:bg-blue-700 transition-colors ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={isLoading}
          >
            {isLoading ? 'Memuat...' : 'Masuk'}
          </button>
        </form>
      </div>
    </div>
  )
}
