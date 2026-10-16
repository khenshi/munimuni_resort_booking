import { useEffect, useMemo, useState } from 'react'
import { defaultFilters } from '../../../../features/offers/utils/offer-list'
import useTodayISODate from '../../../../features/offers/hooks/useTodayISODate'

const OFFERS_FILTERS_STORAGE_KEY = 'resortPackagesOffersFiltersV1'

function readStoredFilters() {
  if (typeof window === 'undefined') return {}

  let storedFilters = {}
  try {
    const rawValue = window.localStorage.getItem(OFFERS_FILTERS_STORAGE_KEY)
    const parsed = rawValue ? JSON.parse(rawValue) : {}
    storedFilters = parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    storedFilters = {}
  }

  const params = new URLSearchParams(window.location.search)
  const checkInDate = params.get('checkIn') || ''
  const checkOutDate = params.get('checkOut') || ''
  const paxValue = params.get('guests') || ''
  if (!checkInDate && !checkOutDate && !paxValue) return storedFilters

  const queryFilters = { checkInDate, checkOutDate, paxValue }
  return Object.fromEntries(
    ['all', 'overnight', 'daytour'].map((tab) => [
      tab,
      { ...normalizeFilters(storedFilters[tab]), ...queryFilters },
    ]),
  )
}

function normalizeFilters(entry) {
  if (!entry || typeof entry !== 'object') return defaultFilters

  return {
    sortBy: typeof entry.sortBy === 'string' ? entry.sortBy : defaultFilters.sortBy,
    paxValue: typeof entry.paxValue === 'string' ? entry.paxValue : defaultFilters.paxValue,
    checkInDate:
      typeof entry.checkInDate === 'string' ? entry.checkInDate : defaultFilters.checkInDate,
    checkOutDate:
      typeof entry.checkOutDate === 'string' ? entry.checkOutDate : defaultFilters.checkOutDate,
  }
}

export default function usePackagesOfferFilters(activeTab) {
  const todayISODate = useTodayISODate()
  const [filtersByTab, setFiltersByTab] = useState(() => readStoredFilters())

  const activeFilters = useMemo(() => {
    const normalized = normalizeFilters(filtersByTab?.[activeTab])

    if ((activeTab === 'overnight' || activeTab === 'daytour') && !normalized.checkInDate) {
      return { ...normalized, checkInDate: todayISODate }
    }

    return normalized
  }, [filtersByTab, activeTab, todayISODate])

  const updateActiveFilters = (patch) => {
    setFiltersByTab((prev) => ({
      ...prev,
      [activeTab]: {
        ...normalizeFilters(prev?.[activeTab]),
        ...patch,
      },
    }))
  }

  const clearAllFilters = () => {
    updateActiveFilters(defaultFilters)
  }

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(OFFERS_FILTERS_STORAGE_KEY, JSON.stringify(filtersByTab))
    } catch {
      /* Filters remain usable when browser storage is unavailable. */
    }
  }, [filtersByTab])

  return {
    activeFilters,
    updateActiveFilters,
    clearAllFilters,
  }
}
