import { useCallback, useEffect, useState } from 'react'
import { listPackages } from '../../../api/packages'
import { publicErrorMessage } from '../../../api/client'
import { useRef } from 'react'
import { toOffer } from '../utils/public-package'

export const useOffers = () => {
  const requestId = useRef(0)
  const [state, setState] = useState<{
    dayTours: ReturnType<typeof toOffer>[]
    overnight: ReturnType<typeof toOffer>[]
    isLoading: boolean
    error: string | null
  }>({ dayTours: [], overnight: [], isLoading: true, error: null })

  const load = useCallback(async () => {
    const id = ++requestId.current
    setState((current) => ({ ...current, isLoading: true, error: null }))
    try {
      const [dayTourPage, overnightPage] = await Promise.all([
        listPackages('DAY_TOUR'),
        listPackages('OVERNIGHT'),
      ])
      if (id !== requestId.current) return
      setState({
        dayTours: dayTourPage.data.map(toOffer),
        overnight: overnightPage.data.map(toOffer),
        isLoading: false,
        error: null,
      })
    } catch (error) {
      if (id !== requestId.current) return
      setState((current) => ({
        ...current,
        isLoading: false,
        error: publicErrorMessage(error, 'Packages could not be loaded.'),
      }))
    }
  }, [])

  useEffect(() => {
    load()
    return () => {
      requestId.current += 1
    }
  }, [load])

  return { ...state, cottages: [], addOns: [], retry: load }
}
