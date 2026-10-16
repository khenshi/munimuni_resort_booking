import { useEffect, useState } from 'react'
import { getTodayISODate } from '../utils/availability'

/** Refresh booking limits at Manila midnight and after a suspended tab resumes. */
export default function useTodayISODate() {
  const [today, setToday] = useState(getTodayISODate)
  useEffect(() => {
    const refresh = () => setToday(getTodayISODate())
    const midnight = new Date(`${today}T00:00:00+08:00`).getTime() + 86400000
    const timer = window.setTimeout(refresh, Math.max(1000, midnight - Date.now()))
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [today])
  return today
}
