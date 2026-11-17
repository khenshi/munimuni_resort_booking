import { useEffect, useState } from 'react'
import { previewBookingAmendment } from '../../api/booking-management'
import { isBookingChangePreview } from './amendment'

function estimateError(error) {
  if (error?.status === 401) return 'Verify your email again to see updated pricing.'
  if (error?.status === 429) return 'Pricing requests are temporarily limited. Try again shortly.'
  if (error?.status === 409) return error.message || 'These selections are no longer available.'
  return 'We couldn’t update the estimate. Try again before reviewing your changes.'
}

/** A pricing-only preview never advances the editor or authorizes submission. */
export default function useBookingChangeEstimate({ enabled, token, request, bookingVersion, now }) {
  const key = request ? JSON.stringify({ request, bookingVersion }) : null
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
    status: !key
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
