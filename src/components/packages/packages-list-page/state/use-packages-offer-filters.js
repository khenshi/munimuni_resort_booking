import { useEffect, useMemo, useState } from 'react'
import { defaultFilters } from '../../../../features/offers/utils/offer-list'
import useTodayISODate from '../../../../features/offers/hooks/useTodayISODate'
import {
  addDaysToISODate,
  getTodayISODate,
  isValidISODate,
} from '../../../../features/offers/utils/availability'

const OFFERS_FILTERS_STORAGE_KEY = 'resortPackagesOffersFiltersV1'

export function refreshExpiredSearchDates(filtersByTab, today) {
  return Object.fromEntries(
    Object.entries(filtersByTab).map(([tab, entry]) => {
      const filters = normalizeFilters(entry)
      const { checkInDate, checkOutDate } = filters
      const expired =
        (checkInDate && (!isValidISODate(checkInDate) || checkInDate < today)) ||
        (checkOutDate &&
          (!isValidISODate(checkOutDate) ||
            checkOutDate < today ||
            (tab !== 'daytour' && checkOutDate <= checkInDate)))
      return [
        tab,
        expired
          ? {
              ...filters,
              checkInDate: today,
              checkOutDate: tab === 'daytour' ? today : addDaysToISODate(today, 1),
            }
          : filters,
      ]
    }),
  )
}

export function readStoredFilters(today = getTodayISODate()) {
  if (typeof window === 'undefined') return {}

  let storedFilters = {}
  try {
    const rawValue = window.localStorage.getItem(OFFERS_FILTERS_STORAGE_KEY)
    const parsed = rawValue ? JSON.parse(rawValue) : {}
    storedFilters = parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    storedFilters = {}
  }

  storedFilters = refreshExpiredSearchDates(storedFilters, today)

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
  const [filtersByTab, setFiltersByTab] = useState(() => readStoredFilters(todayISODate))
  const [filtersDay, setFiltersDay] = useState(todayISODate)

  // Update restored selections when an open/suspended tab crosses Manila midnight.
  if (filtersDay !== todayISODate) {
    setFiltersDay(todayISODate)
    setFiltersByTab((previous) => refreshExpiredSearchDates(previous, todayISODate))
  }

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
