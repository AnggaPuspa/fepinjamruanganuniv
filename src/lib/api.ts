import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'
import { PermohonanData, RuanganData } from '@/types'

export interface LoginResponse {
  access_token: string
  refresh_token: string
  user: {
    id: string
    nama: string
    email: string
    role: 'user' | 'admin'
  }
}

export const BASE_URL = 'http://localhost:3001/api/v1'

const api = axios.create({
  baseURL: BASE_URL,
})

api.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem('access_token')
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean }

    if (!error.response) {
      return Promise.reject(error)
    }

    if (
      error.response.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      originalRequest._retry = true
      const refreshToken = localStorage.getItem('refresh_token')

      if (refreshToken) {
        try {
          const refreshResponse = await axios.post(`${BASE_URL}/auth/refresh`, {
            refresh_token: refreshToken,
          })

          const { access_token } = refreshResponse.data.data
          localStorage.setItem('access_token', access_token)
          api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`

          return api(originalRequest)
        } catch (refreshError) {
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
          localStorage.removeItem('user')
          window.location.href = '/login'
          return Promise.reject(refreshError)
        }
      } else {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('user')
        window.location.href = '/login'
      }
    }

    return Promise.reject(error)
  }
)

function handleError(error: unknown, defaultMessage: string): never {
  if (axios.isAxiosError(error)) {
    throw new Error(error.response?.data?.message || defaultMessage)
  }
  throw new Error(defaultMessage)
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  try {
    const response = await api.post('/auth/login', { email, password })
    return response.data.data
  } catch (error) {
    handleError(error, 'Gagal login.')
  }
}

export async function register(nama: string, email: string, password: string) {
  try {
    const response = await api.post('/auth/register', { nama, email, password })
    return response.data.data
  } catch (error) {
    handleError(error, 'Gagal mendaftarkan akun.')
  }
}

export async function fetchRooms() {
  try {
    const response = await api.get('/ruangan')
    return response.data.data
  } catch (error) {
    handleError(error, 'Gagal mengambil data ruangan.')
  }
}

export async function fetchRuanganSchedule(id: string, start: string, end: string) {
  try {
    const response = await api.get(`/ruangan/${id}/jadwal`, {
      params: { start, end },
    })
    return response.data.data
  } catch (error) {
    handleError(error, 'Gagal mengambil jadwal ruangan.')
  }
}

export async function createPermohonan(permohonanData: PermohonanData) {
  try {
    const backendPayload = {
      ruangan_id: permohonanData.ruanganId,
      nama_kegiatan: permohonanData.namaKegiatan,
      deskripsi: permohonanData.deskripsi || '',
      mulai_at: permohonanData.mulaiAt,
      selesai_at: permohonanData.selesaiAt,
      jumlah_peserta: permohonanData.jumlahPeserta,
    }

    const response = await api.post('/permohonan', backendPayload)
    return response.data.data
  } catch (error) {
    handleError(error, 'Gagal membuat permohonan.')
  }
}

export async function fetchMyPermohonan(params?: { status?: string; page?: number; limit?: number }) {
  try {
    const response = await api.get('/permohonan/me', { params })
    return response.data.data
  } catch (error) {
    handleError(error, 'Gagal mengambil riwayat permohonan.')
  }
}

export async function cancelPermohonan(id: string, alasan: string) {
  try {
    const response = await api.patch(`/permohonan/${id}/batal`, { alasan })
    return response.data.data
  } catch (error) {
    handleError(error, 'Gagal membatalkan permohonan.')
  }
}

export async function fetchAdminPermohonan(params?: { status?: string; page?: number; limit?: number }) {
  try {
    const response = await api.get('/admin/permohonan', { params })
    return response.data.data
  } catch (error) {
    handleError(error, 'Gagal mengambil riwayat permohonan admin.')
  }
}

export async function fetchPermohonanDetail(id: string) {
  try {
    const response = await api.get(`/admin/permohonan/${id}`)
    return response.data.data
  } catch (error) {
    handleError(error, 'Gagal mengambil detail permohonan.')
  }
}

export async function approvePermohonan(id: string) {
  try {
    const response = await api.post(`/admin/permohonan/${id}/setujui`)
    return response.data.data
  } catch (error) {
    handleError(error, 'Gagal menyetujui permohonan.')
  }
}

export async function rejectPermohonan(id: string, alasan: string) {
  try {
    const response = await api.post(`/admin/permohonan/${id}/tolak`, { alasan })
    return response.data.data
  } catch (error) {
    handleError(error, 'Gagal menolak permohonan.')
  }
}

export async function adminCancelPermohonan(id: string, alasan: string) {
  try {
    const response = await api.post(`/admin/permohonan/${id}/batalkan`, { alasan })
    return response.data.data
  } catch (error) {
    handleError(error, 'Gagal membatalkan permohonan oleh admin.')
  }
}

export async function fetchAdminRuangan(search?: string) {
  try {
    const params: Record<string, string> = {}
    if (search) params.search = search

    const response = await api.get('/admin/ruangan', { params })
    return response.data.data
  } catch (error) {
    handleError(error, 'Gagal mengambil data ruangan.')
  }
}

export async function deactivateRuangan(id: string) {
  try {
    const response = await api.patch(`/admin/ruangan/${id}/nonaktifkan`)
    return response.data.data
  } catch (error) {
    handleError(error, 'Gagal menonaktifkan ruangan.')
  }
}

export async function createRuangan(ruanganData: RuanganData) {
  try {
    const response = await api.post('/admin/ruangan', ruanganData)
    return response.data.data
  } catch (error) {
    handleError(error, 'Gagal membuat ruangan baru.')
  }
}

export async function updateRuangan(id: string, ruanganData: RuanganData) {
  try {
    const response = await api.patch(`/admin/ruangan/${id}`, ruanganData)
    return response.data.data
  } catch (error) {
    handleError(error, 'Gagal memperbarui ruangan.')
  }
}

export async function fetchRuanganById(id: string) {
  try {
    const response = await api.get(`/ruangan/${id}`)
    return response.data.data
  } catch (error) {
    handleError(error, 'Gagal mengambil detail ruangan.')
  }
}

export async function fetchMe() {
  try {
    const response = await api.get('/auth/me')
    return response.data.data
  } catch (error) {
    handleError(error, 'Gagal mengambil profile user.')
  }
}

export async function fetchAdminSchedule(startDate: string, endDate: string) {
  try {
    const response = await api.get('/admin/jadwal', {
      params: {
        start: startDate,
        end: endDate,
      },
    })
    return response.data.data
  } catch (error) {
    handleError(error, 'Gagal memuat jadwal admin.')
  }
}
