import { useCallback, useEffect, useState } from 'react'
import { listPackages } from '../../../api/packages'
import { publicErrorMessage } from '../../../api/client'
import { toOffer } from '../utils/public-package'

export const useOffers = () => {
  const [state, setState] = useState({ dayTours: [], overnight: [], isLoading: true, error: null })

  const load = useCallback(async () => {
    setState((current) => ({ ...current, isLoading: true, error: null }))
    try {
      const [dayTourPage, overnightPage] = await Promise.all([
        listPackages('DAY_TOUR'),
        listPackages('OVERNIGHT'),
      ])
      setState({
        dayTours: dayTourPage.data.map(toOffer),
        overnight: overnightPage.data.map(toOffer),
        isLoading: false,
        error: null,
      })
    } catch (error) {
      setState((current) => ({
        ...current,
        isLoading: false,
        error: publicErrorMessage(error, 'Packages could not be loaded.'),
      }))
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return { ...state, cottages: [], addOns: [], retry: load }
}
