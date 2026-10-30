import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { cancelCheckoutHold, getCheckoutHold, startCheckoutHold } from '../../../api/checkout-holds'
import { lookupBookingPaymentRequest } from '../../../api/booking-payment-requests'
import { publicErrorMessage } from '../../../api/client'
import {
  isActiveCheckoutHold,
  readCheckoutRecovery,
  writeCheckoutRecovery,
  canCancelCheckoutHold,
  hasCheckoutSubmission,
  canRestartExpiredCheckout,
} from '../../../features/booking/checkout-hold'

export default function useCheckoutHold({ offerId, offerType, onRestore }) {
  const navigate = useNavigate()
  const [initialRecovery, setInitialRecovery] = useState(readCheckoutRecovery)
  const [recovery, setRecovery] = useState(initialRecovery)
  const recoveryRef = useRef(initialRecovery)
  const [hold, setHold] = useState(null)
  const [isRestoring, setIsRestoring] = useState(
    Boolean(initialRecovery?.reference || initialRecovery?.requestReference),
  )
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState('')
  const [cancelError, setCancelError] = useState('')
  const [cancelled, setCancelled] = useState(false)
  const [recoveryErrorStatus, setRecoveryErrorStatus] = useState(null)
  const [storageAvailable, setStorageAvailable] = useState(true)
  const [restoreRevision, setRestoreRevision] = useState(0)
  const [now, setNow] = useState(Date.now)
  const inFlight = useRef(false)
  const generation = useRef(0)
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      generation.current += 1
    }
  }, [])

  const persist = useCallback((record) => {
    recoveryRef.current = record
    setRecovery(record)
    setStorageAvailable(writeCheckoutRecovery(record))
  }, [])

  useEffect(() => {
    const record = initialRecovery
    if (!record) return
    if (record.offerId !== offerId || record.offerType !== offerType) {
      navigate(
        `/booking?${new URLSearchParams({ offerId: record.offerId, offerType: record.offerType })}`,
        { replace: true },
      )
      return
    }
    if (!record.reference && !record.requestReference) return
    let active = true
    const restore = async () => {
      setIsRestoring(true)
      setError('')
      setRecoveryErrorStatus(null)
      try {
        if (record.requestReference) {
          const paymentRequest = await lookupBookingPaymentRequest({
            reference: record.requestReference,
          })
          if (active)
            navigate('/booking-confirmation', { replace: true, state: { paymentRequest } })
        } else {
          const result = await getCheckoutHold(record.reference)
          if (active) {
            setHold(result)
            setNow(Date.now())
            onRestore(result)
          }
        }
      } catch (requestError) {
        if (active) {
          setRecoveryErrorStatus(requestError?.status)
          setError(
            publicErrorMessage(
              requestError,
              'Your checkout could not be restored. Retry before starting another payment.',
            ),
          )
        }
      } finally {
        if (active) setIsRestoring(false)
      }
    }
    restore()
    return () => {
      active = false
    }
  }, [initialRecovery, offerId, offerType, navigate, onRestore, restoreRevision])

  useEffect(() => {
    if (!hold) return
    const tick = () => setNow(Date.now())
    const interval = window.setInterval(tick, 1000)
    return () => window.clearInterval(interval)
  }, [hold])

  const refresh = useCallback(async () => {
    if (!hold || inFlight.current) return null
    inFlight.current = true
    setIsBusy(true)
    setError('')
    setRecoveryErrorStatus(null)
    const version = generation.current
    try {
      const result = await getCheckoutHold(hold.reference)
      if (version !== generation.current) return null
      setHold(result)
      setNow(Date.now())
      return result
    } catch (requestError) {
      if (version !== generation.current) return null
      setError(
        publicErrorMessage(
          requestError,
          'The payment window could not be checked. Retry before submitting.',
        ),
      )
      return null
    } finally {
      inFlight.current = false
      if (version === generation.current) setIsBusy(false)
    }
  }, [hold])

  useEffect(() => {
    if (!hold) return
    const resume = () => {
      if (document.visibilityState !== 'hidden') refresh()
    }
    window.addEventListener('focus', resume)
    document.addEventListener('visibilitychange', resume)
    return () => {
      window.removeEventListener('focus', resume)
      document.removeEventListener('visibilitychange', resume)
    }
  }, [hold, refresh])

  const start = async (payload) => {
    if (inFlight.current || hold) return null
    inFlight.current = true
    setIsBusy(true)
    setError('')
    const record = recoveryRef.current || {
      offerId,
      offerType: payload.endDate ? 'overnight' : 'daytour',
      startKey: crypto.randomUUID(),
      savedAt: Date.now(),
    }
    persist(record)
    const version = generation.current
    try {
      const result = await startCheckoutHold({ ...payload, idempotencyKey: record.startKey })
      if (version !== generation.current) {
        const saved = readCheckoutRecovery()
        if (saved?.startKey === record.startKey && !saved.reference)
          writeCheckoutRecovery({ ...saved, reference: result.reference })
        return null
      }
      persist({ ...record, reference: result.reference })
      setHold(result)
      setNow(Date.now())
      onRestore(result)
      return result
    } finally {
      inFlight.current = false
      if (version === generation.current) setIsBusy(false)
    }
  }

  const cancel = async () => {
    const record = recoveryRef.current
    if (inFlight.current || !canCancelCheckoutHold(hold, record)) return null
    inFlight.current = true
    setIsBusy(true)
    setCancelError('')
    const version = generation.current
    persist({ ...record, cancelRequested: true })
    try {
      const result = await cancelCheckoutHold(hold.reference, record.startKey)
      if (result.status !== 'EXPIRED' || result.inventoryHeld !== false)
        throw new Error('Cancellation could not be confirmed.')
      if (version !== generation.current) {
        const saved = readCheckoutRecovery()
        if (saved?.reference === record.reference && saved.startKey === record.startKey)
          writeCheckoutRecovery(null)
        return null
      }
      persist(null)
      setInitialRecovery(null)
      setHold(result)
      setNow(Date.now())
      setCancelled(true)
      setError('')
      return result
    } catch (requestError) {
      if (version !== generation.current) return null
      if (requestError?.status === 409) {
        persist({ ...record, cancelRequested: false })
        setHold((previous) => ({ ...previous, status: 'CONVERTED', inventoryHeld: false }))
        setCancelError(
          'Payment proof has already been submitted. Check your payment request or contact the resort; this checkout cannot be cancelled.',
        )
      } else {
        setCancelError(
          requestError?.status === 429
            ? 'Too many attempts. Wait a moment before trying to cancel again.'
            : 'Cancellation could not be confirmed. Your original timer still applies. Retry or contact the resort; do not send payment while cancellation is uncertain.',
        )
      }
      return null
    } finally {
      inFlight.current = false
      if (version === generation.current) setIsBusy(false)
    }
  }

  const saveProofKey = (key) => persist({ ...recoveryRef.current, proofKey: key })
  const clearProofKey = () => {
    const { proofKey: _proofKey, ...record } = recoveryRef.current
    persist(record)
  }
  const complete = (paymentRequest) => {
    const isCheckoutPage = window.location.pathname.replace(/\/+$/, '') === '/booking'
    if (!mounted.current || !isCheckoutPage) {
      const saved = readCheckoutRecovery()
      if (saved && saved.startKey === recoveryRef.current?.startKey) {
        writeCheckoutRecovery({ ...saved, requestReference: paymentRequest.reference })
        if (isCheckoutPage)
          navigate('/booking-confirmation', { replace: true, state: { paymentRequest } })
      }
      return
    }
    persist({ ...recoveryRef.current, requestReference: paymentRequest.reference })
    navigate('/booking-confirmation', { replace: true, state: { paymentRequest } })
  }
  const releaseVoucherConflict = () => {
    generation.current += 1
    persist(null)
    setInitialRecovery(null)
    setHold(null)
    setError('')
    setCancelled(false)
    setCancelError('')
  }
  const releaseRejected = (paymentRequest) => {
    // The hold is converted and cannot be reused after a definitive rejection.
    // Keep the server record available to the customer, but clear actionable
    // checkout credentials so the next attempt receives new hold/proof keys.
    const record = recoveryRef.current
    generation.current += 1
    const saved = readCheckoutRecovery()
    if (saved?.startKey === record?.startKey) writeCheckoutRecovery(null)
    recoveryRef.current = null
    setRecovery(null)
    setInitialRecovery(null)
    setHold(null)
    setError('')
    setCancelled(false)
    setCancelError('')
    return paymentRequest
  }
  const reset = () => {
    generation.current += 1
    persist(null)
    setInitialRecovery(null)
    setHold(null)
    setError('')
    setCancelled(false)
    setCancelError('')
  }

  const resetExpired = async () => {
    const latest = await refresh()
    if (!latest) return false
    if (!canRestartExpiredCheckout(latest, recoveryRef.current)) {
      setError(
        'This checkout cannot be restarted yet. It must be expired with no submitted payment proof. Refresh its status or contact the resort.',
      )
      return false
    }
    reset()
    return true
  }

  return {
    hold,
    recovery,
    isRestoring,
    isBusy,
    error,
    cancelError,
    cancelled,
    hasSubmission: hasCheckoutSubmission(recovery),
    canCancel: canCancelCheckoutHold(hold, recovery, now),
    storageAvailable,
    canRestartRecovery:
      [404, 410].includes(recoveryErrorStatus) && !hasCheckoutSubmission(recovery),
    now,
    active: isActiveCheckoutHold(hold, now),
    start,
    refresh,
    saveProofKey,
    clearProofKey,
    complete,
    reset,
    resetExpired,
    releaseVoucherConflict,
    releaseRejected,
    cancel,
    retryRestore: () => setRestoreRevision((revision) => revision + 1),
  }
}
