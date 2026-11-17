export function getTodayISODate(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]))
  return `${value.year}-${value.month}-${value.day}`
}

export function getStayNightsByTab(activeTab) {
  return activeTab === 'overnight' || activeTab === 'all' ? 1 : 0
}

export function addDaysToISODate(isoDate, daysToAdd) {
  if (!isValidISODate(isoDate) || !Number.isInteger(daysToAdd)) return ''
  const date = new Date(`${isoDate}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + daysToAdd)
  if (Number.isNaN(date.getTime())) return ''
  const result = date.toISOString().slice(0, 10)
  return isValidISODate(result) ? result : ''
}

/** Keep a valid departure when an existing stay is moved forward. */
export function adjustedCheckOutDate(checkInDate, previousCheckIn, previousCheckOut) {
  if (!isValidISODate(checkInDate)) return ''
  if (isValidISODate(previousCheckOut) && previousCheckOut > checkInDate) return previousCheckOut
  const nights =
    isValidISODate(previousCheckIn) &&
    isValidISODate(previousCheckOut) &&
    previousCheckOut > previousCheckIn
      ? Math.round(
          (Date.parse(`${previousCheckOut}T00:00:00Z`) -
            Date.parse(`${previousCheckIn}T00:00:00Z`)) /
            86400000,
        )
      : 1
  return addDaysToISODate(checkInDate, nights)
}

export function isItemAvailableForDate(item, checkInDate) {
  if (!checkInDate) return false

  const blockedDates = item.availability?.unavailableCheckInDates ?? []
  return !blockedDates.includes(checkInDate)
}

export function isValidISODate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function getStayDateError({
  checkInDate,
  checkOutDate,
  isOvernight,
  today = getTodayISODate(),
}) {
  if (!checkInDate) return 'Select a date.'
  if (!isValidISODate(checkInDate)) return 'Choose a valid date.'
  if (checkInDate < today) return 'Check-in date cannot be in the past.'
  if (isOvernight && (!isValidISODate(checkOutDate) || checkOutDate <= checkInDate))
    return 'Choose a check-out date after check-in.'
  return ''
}
