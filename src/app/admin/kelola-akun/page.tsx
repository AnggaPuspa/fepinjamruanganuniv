'use client'

import { useState } from 'react'
import { 
  UserPlus, 
  Users, 
  Upload, 
  Download, 
  Trash2, 
  AlertCircle,
  CheckCircle2,
  Mail,
  User,
  FileText,
  Plus,
  X,
  RefreshCw,
  Key
} from 'lucide-react'
import { register } from '@/lib/api'

type UserAccount = {
  nama: string
  nim: string
  password: string
}

type PasswordMode = 'manual' | 'generate' | 'default'

export default function KelolaAkunPage() {
  const [accounts, setAccounts] = useState<UserAccount[]>([])
  const [currentAccount, setCurrentAccount] = useState<UserAccount>({
    nama: '',
    nim: '',
    password: ''
  })
  const [passwordMode, setPasswordMode] = useState<PasswordMode>('manual')
  const [defaultPassword, setDefaultPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [registeredAccounts, setRegisteredAccounts] = useState<string[]>([])

  const generatePassword = () => {
    const length = 12
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*'
    let password = ''
    
    password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)]
    password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)]
    password += '0123456789'[Math.floor(Math.random() * 10)]
    password += '!@#$%^&*'[Math.floor(Math.random() * 8)]
    
    for (let i = password.length; i < length; i++) {
      password += charset[Math.floor(Math.random() * charset.length)]
    }
    
    return password.split('').sort(() => Math.random() - 0.5).join('')
  }

  const handleAddToList = () => {
    if (!currentAccount.nama.trim() || !currentAccount.nim.trim()) {
      setError('Nama dan NIM harus diisi!')
      return
    }

    if (!/^\d+$/.test(currentAccount.nim)) {
      setError('NIM harus berisi angka saja!')
      return
    }

    if (accounts.some(acc => acc.nim === currentAccount.nim)) {
      setError('NIM sudah ada dalam daftar!')
      return
    }

    let finalPassword = currentAccount.password
    if (passwordMode === 'generate') {
      finalPassword = generatePassword()
    } else if (passwordMode === 'default') {
      finalPassword = defaultPassword
    } else if (passwordMode === 'manual' && !finalPassword.trim()) {
      setError('Password harus diisi!')
      return
    }

    setAccounts([...accounts, { ...currentAccount, password: finalPassword }])
    setCurrentAccount({ nama: '', nim: '', password: '' })
    setError('')
  }

  const handleRemoveFromList = (nim: string) => {
    setAccounts(accounts.filter(acc => acc.nim !== nim))
  }

  const handleClearAll = () => {
    if (confirm('Yakin ingin menghapus semua akun dari daftar?')) {
      setAccounts([])
      setError('')
    }
  }

  const handleRegisterAll = async () => {
    if (accounts.length === 0) {
      setError('Tidak ada akun dalam daftar untuk didaftarkan!')
      return
    }

    if (!confirm(`Yakin ingin mendaftarkan ${accounts.length} akun?`)) {
      return
    }

    setIsLoading(true)
    setError('')
    setSuccessMessage('')
    setRegisteredAccounts([])

    const successfulRegistrations: string[] = []
    const failedRegistrations: string[] = []

    for (const account of accounts) {
      try {
        await register(account.nama, `${account.nim}@primakara.ac.id`, account.password)
        successfulRegistrations.push(account.nim)
      } catch (error) {
        failedRegistrations.push(`${account.nim} (${error instanceof Error ? error.message : 'Gagal'})`)
      }
    }

    setIsLoading(false)

    if (successfulRegistrations.length > 0) {
      setSuccessMessage(`Berhasil mendaftarkan ${successfulRegistrations.length} akun!`)
      setRegisteredAccounts(successfulRegistrations)
      
      setAccounts(accounts.filter(acc => !successfulRegistrations.includes(acc.nim)))
    }

    if (failedRegistrations.length > 0) {
      setError(`Gagal mendaftarkan ${failedRegistrations.length} akun: ${failedRegistrations.join(', ')}`)
    }
  }

  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result as string
      const lines = text.split('\n').slice(1)
      
      const importedAccounts: UserAccount[] = []
      
      lines.forEach((line) => {
        const [nama, nim, password] = line.split(',').map(s => s.trim())
        if (nama && nim && password && /^\d+$/.test(nim)) {
          importedAccounts.push({ nama, nim, password })
        }
      })

      if (importedAccounts.length > 0) {
        setAccounts([...accounts, ...importedAccounts])
        setSuccessMessage(`Berhasil mengimpor ${importedAccounts.length} akun dari CSV!`)
        setTimeout(() => setSuccessMessage(''), 3000)
      } else {
        setError('Tidak ada data valid yang ditemukan dalam file CSV!')
      }
    }

    reader.readAsText(file)
    e.target.value = ''
  }

  const handleExportTemplate = () => {
    const csvContent = 'nama,nim,password\nJohn Doe,2101010001,Password123!\nJane Smith,2101010002,SecurePass456!'
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'template_akun.csv'
    link.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-indigo-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-gradient-to-br from-[#7C4DFF] to-[#68B4F6] rounded-xl shadow-lg">
              <Users className="text-white" size={28} />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Generate Akun Massal
              </h1>
              <p className="text-gray-600">
                Buat akun mahasiswa secara massal dengan format NIM@primakara.ac.id
              </p>
            </div>
          </div>
        </header>

        {successMessage && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-5 py-4 rounded-2xl mb-6 flex items-start gap-3">
            <CheckCircle2 size={20} className="flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">{successMessage}</p>
              {registeredAccounts.length > 0 && (
                <p className="text-sm mt-1">NIM: {registeredAccounts.join(', ')}</p>
              )}
            </div>
            <button 
              onClick={() => setSuccessMessage('')}
              className="text-emerald-600 hover:text-emerald-800"
              title="Tutup pesan sukses"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 px-5 py-4 rounded-2xl mb-6 flex items-start gap-3">
            <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p>{error}</p>
            </div>
            <button 
              onClick={() => setError('')}
              className="text-rose-600 hover:text-rose-800"
              title="Tutup pesan error"
            >
              <X size={18} />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-md ring-1 ring-black/5 p-8">
            <div className="flex items-center gap-3 mb-6">
              <UserPlus className="text-[#7C4DFF]" size={24} />
              <h2 className="text-xl font-bold text-gray-900">Tambah Akun Baru</h2>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleAddToList(); }} className="space-y-5">
              <div>
                <label htmlFor="nama" className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                  <User size={16} className="text-gray-400" />
                  Nama Lengkap
                </label>
                <input
                  id="nama"
                  type="text"
                  value={currentAccount.nama}
                  onChange={(e) => setCurrentAccount({ ...currentAccount, nama: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-900 placeholder:text-gray-400 hover:border-[#7C4DFF]/30 focus:outline-none focus:ring-2 focus:ring-[#7C4DFF]/20 focus:border-[#7C4DFF] transition-all duration-200"
                  placeholder="Contoh: I Made Adi Putra"
                />
              </div>

              <div>
                <label htmlFor="nim" className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                  <FileText size={16} className="text-gray-400" />
                  NIM
                </label>
                <input
                  id="nim"
                  type="text"
                  value={currentAccount.nim}
                  onChange={(e) => setCurrentAccount({ ...currentAccount, nim: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-900 placeholder:text-gray-400 hover:border-[#7C4DFF]/30 focus:outline-none focus:ring-2 focus:ring-[#7C4DFF]/20 focus:border-[#7C4DFF] transition-all duration-200"
                  placeholder="Contoh: 2101010001"
                />
                <p className="mt-1.5 text-xs text-gray-500">
                  Email akan otomatis: <span className="font-semibold">{currentAccount.nim || '[NIM]'}@primakara.ac.id</span>
                </p>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                  <Key size={16} className="text-gray-400" />
                  Mode Password
                </label>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => setPasswordMode('manual')}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      passwordMode === 'manual'
                        ? 'bg-[#7C4DFF] text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Manual
                  </button>
                  <button
                    type="button"
                    onClick={() => setPasswordMode('generate')}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      passwordMode === 'generate'
                        ? 'bg-[#7C4DFF] text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Generate
                  </button>
                  <button
                    type="button"
                    onClick={() => setPasswordMode('default')}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      passwordMode === 'default'
                        ? 'bg-[#7C4DFF] text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Default
                  </button>
                </div>

                {passwordMode === 'manual' && (
                  <div>
                    <input
                      id="password"
                      type="text"
                      value={currentAccount.password}
                      onChange={(e) => setCurrentAccount({ ...currentAccount, password: e.target.value })}
                      className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-900 placeholder:text-gray-400 hover:border-[#7C4DFF]/30 focus:outline-none focus:ring-2 focus:ring-[#7C4DFF]/20 focus:border-[#7C4DFF] transition-all duration-200"
                      placeholder="Masukkan password manual"
                    />
                    <p className="mt-1.5 text-xs text-gray-500">
                      Minimal 8 karakter dengan kombinasi huruf besar, kecil, angka
                    </p>
                  </div>
                )}

                {passwordMode === 'generate' && (
                  <div className="bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-3">
                    <div className="flex items-start gap-2">
                      <RefreshCw size={16} className="text-indigo-600 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-indigo-900 mb-1">Password Otomatis</p>
                        <p className="text-xs text-indigo-700">
                          Password akan di-generate otomatis (12 karakter, kombinasi huruf besar/kecil, angka, simbol)
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {passwordMode === 'default' && (
                  <div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={defaultPassword}
                        onChange={(e) => setDefaultPassword(e.target.value)}
                        className="flex-1 border border-gray-300 rounded-xl px-4 py-3 text-gray-900 placeholder:text-gray-400 hover:border-[#7C4DFF]/30 focus:outline-none focus:ring-2 focus:ring-[#7C4DFF]/20 focus:border-[#7C4DFF] transition-all duration-200"
                        placeholder="Password default"
                      />
                    </div>
                    <p className="mt-1.5 text-xs text-gray-500">
                      Semua akun akan menggunakan password: <span className="font-mono font-semibold">{defaultPassword}</span>
                    </p>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-[#7C4DFF] to-[#68B4F6] text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-200"
              >
                <Plus size={18} />
                Tambah ke Daftar
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Import/Export CSV</h3>
              <div className="flex gap-3">
                <label className="flex-1 cursor-pointer">
                  <div className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-200">
                    <Upload size={16} />
                    <span className="text-sm">Import CSV</span>
                  </div>
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleImportCSV}
                    className="hidden"
                  />
                </label>

                <button
                  onClick={handleExportTemplate}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-200"
                >
                  <Download size={16} />
                  <span className="text-sm">Template</span>
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Format CSV: nama,nim,password (tanpa header)
              </p>
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-md ring-1 ring-black/5 p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Users className="text-[#68B4F6]" size={24} />
                <h2 className="text-xl font-bold text-gray-900">
                  Daftar Akun ({accounts.length})
                </h2>
              </div>
              
              {accounts.length > 0 && (
                <button
                  onClick={handleClearAll}
                  className="inline-flex items-center gap-2 px-3 py-2 text-rose-600 hover:text-rose-700 font-semibold text-sm transition-colors duration-200"
                  title="Hapus semua akun"
                >
                  <Trash2 size={16} />
                  Hapus Semua
                </button>
              )}
            </div>

            {accounts.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="text-gray-400" size={28} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Belum Ada Akun
                </h3>
                <p className="text-gray-600 text-sm">
                  Tambahkan akun menggunakan form di sebelah kiri
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-3 mb-6 max-h-[400px] overflow-y-auto pr-2">
                  {accounts.map((account, index) => (
                    <div 
                      key={account.nim}
                      className="bg-gradient-to-r from-indigo-50/50 to-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all duration-200"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="inline-flex items-center justify-center w-6 h-6 bg-[#7C4DFF] text-white text-xs font-bold rounded-full">
                              {index + 1}
                            </span>
                            <h4 className="font-bold text-gray-900 truncate">
                              {account.nama}
                            </h4>
                          </div>
                          <div className="space-y-1 text-sm">
                            <div className="flex items-center gap-2 text-gray-600">
                              <Mail size={14} className="flex-shrink-0" />
                              <span className="font-mono text-xs">{account.nim}@primakara.ac.id</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-600">
                              <FileText size={14} className="flex-shrink-0" />
                              <span className="font-mono text-xs">NIM: {account.nim}</span>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => handleRemoveFromList(account.nim)}
                          className="flex-shrink-0 p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors duration-200"
                          title="Hapus akun"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleRegisterAll}
                  disabled={isLoading}
                  className={`w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-200 ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isLoading ? (
                    <>
                      <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin" />
                      Mendaftarkan Akun...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={20} />
                      Daftarkan {accounts.length} Akun
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 border border-indigo-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                <Mail className="text-[#7C4DFF]" size={20} />
              </div>
              <h3 className="font-semibold text-gray-900">Format Email</h3>
            </div>
            <p className="text-sm text-gray-600">
              Email otomatis: <span className="font-mono font-semibold">NIM@primakara.ac.id</span>
            </p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 border border-indigo-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                <User className="text-emerald-600" size={20} />
              </div>
              <h3 className="font-semibold text-gray-900">Role Default</h3>
            </div>
            <p className="text-sm text-gray-600">
              Semua akun otomatis mendapat role: <span className="font-semibold">user</span>
            </p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 border border-indigo-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                <Key className="text-amber-600" size={20} />
              </div>
              <h3 className="font-semibold text-gray-900">Mode Password</h3>
            </div>
            <p className="text-sm text-gray-600">
              Manual, Generate otomatis, atau Default untuk semua akun
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
