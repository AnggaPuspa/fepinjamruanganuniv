import { useState } from 'react'
import { fetchRuanganSchedule } from '@/lib/api'

type ScheduleEvent = {
    id: string
    title: string
    start: string
    end: string
    peminjam: string
}

export const useSchedule = () => {
  const [scheduleData, setScheduleData] = useState<ScheduleEvent[]>([])
  const [isScheduleLoading, setIsScheduleLoading] = useState(false)
  const [scheduleError, setScheduleError] = useState('')

  const fetchSchedule = async (roomId: string) => {
    setIsScheduleLoading(true)
    setScheduleError('')

    const today = new Date().toISOString()
    const nextMonth = new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString()

    try {
      const response = await fetchRuanganSchedule(roomId, today, nextMonth)
      setScheduleData(response.jadwal || [])
    } catch (err: unknown) {
      setScheduleError(err instanceof Error ? err.message : 'Gagal memuat jadwal ruangan.')
      setScheduleData([])
    } finally {
      setIsScheduleLoading(false)
    }
  }

  return { scheduleData, isScheduleLoading, scheduleError, fetchSchedule }
}