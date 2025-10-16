import { useState, useCallback } from 'react'
import { fetchRooms } from '@/lib/api'

type Ruangan = {
  id: string
  nama: string
  kapasitas: number
  tersedia_sekarang: boolean
}

export const useRooms = () => {
  const [rooms, setRooms] = useState<Ruangan[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const getRooms = useCallback(async () => {
    setIsLoading(true)
    setError('')
    try {
      const response = await fetchRooms()
      setRooms(response.ruangan || [])
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data ruangan.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  return { rooms, isLoading, error, getRooms }
}