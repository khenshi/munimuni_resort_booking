import { useEffect, useState } from 'react'
import { previewBookingAmendment } from '../../api/booking-management'
import { isBookingChangePreview } from './amendment'
import { bookingChangeErrorMessage } from './booking-change-errors'

function estimateError(error) {
  return bookingChangeErrorMessage(
    error,
    'We couldn’t calculate your updated total. Please try again. If this continues, contact the resort.',
  )
}

/** A pricing-only preview never advances the editor or authorizes submission. */
export default function useBookingChangeEstimate({
  enabled,
  token,
  request,
  bookingVersion,
  now,
  hasChanges = true,
}) {
  const key = hasChanges && request ? JSON.stringify({ request, bookingVersion }) : null
  const [result, setResult] = useState(null)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    if (!enabled || !token || !key) return
    if (result?.key === key && result.revision === revision) return
    let current = true
    const timer = window.setTimeout(async () => {
      const { request: selection } = JSON.parse(key)
      try {
        const data = await previewBookingAmendment(token, selection.details, {
          paymentOption: selection.paymentOption,
        })
        if (!current) return
        if (!isBookingChangePreview(data, 'AMENDMENT')) throw new Error('Invalid estimate')
        if (bookingVersion !== undefined && data.bookingVersion !== bookingVersion)
          throw new Error('Booking version changed')
        setResult({ key, revision, data, error: null })
      } catch (error) {
        if (current) setResult({ key, revision, data: null, error: estimateError(error) })
      }
    }, 600)
    return () => {
      current = false
      window.clearTimeout(timer)
    }
  }, [enabled, token, key, revision, bookingVersion, result])

  const current = result?.key === key && result.revision === revision ? result : null
  const expired = current?.data && Date.parse(current.data.expiresAt) <= now
  return {
    status: !hasChanges
      ? 'unchanged'
      : !key
        ? 'incomplete'
        : current?.error
          ? 'error'
          : expired
            ? 'expired'
            : current?.data
              ? 'ready'
              : enabled
                ? 'loading'
                : 'idle',
    data: !expired ? current?.data : null,
    error: current?.error,
    canRetry: enabled && Boolean(key),
    retry: () => setRevision((value) => value + 1),
    invalidate: (error) => setResult({ key, revision, data: null, error: estimateError(error) }),
  }
}
