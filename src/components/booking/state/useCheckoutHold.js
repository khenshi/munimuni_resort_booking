import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getCheckoutHold, startCheckoutHold } from '../../../api/checkout-holds'
import { lookupBookingPaymentRequest } from '../../../api/booking-payment-requests'
import { publicErrorMessage } from '../../../api/client'
import {
  isActiveCheckoutHold,
  readCheckoutRecovery,
  writeCheckoutRecovery,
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
  const [recoveryErrorStatus, setRecoveryErrorStatus] = useState(null)
  const [storageAvailable, setStorageAvailable] = useState(true)
  const [restoreRevision, setRestoreRevision] = useState(0)
  const [now, setNow] = useState(Date.now)
  const inFlight = useRef(false)
  const generation = useRef(0)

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
      setError(
        publicErrorMessage(
          requestError,
          'The payment window could not be checked. Retry before submitting.',
        ),
      )
      return null
    } finally {
      inFlight.current = false
      setIsBusy(false)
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
    try {
      const result = await startCheckoutHold({ ...payload, idempotencyKey: record.startKey })
      persist({ ...record, reference: result.reference })
      setHold(result)
      setNow(Date.now())
      onRestore(result)
      return result
    } finally {
      inFlight.current = false
      setIsBusy(false)
    }
  }

  const saveProofKey = (key) => persist({ ...recoveryRef.current, proofKey: key })
  const clearProofKey = () => {
    const { proofKey: _proofKey, ...record } = recoveryRef.current
    persist(record)
  }
  const complete = (paymentRequest) => {
    persist({ ...recoveryRef.current, requestReference: paymentRequest.reference })
    navigate('/booking-confirmation', { replace: true, state: { paymentRequest } })
  }
  const reset = () => {
    generation.current += 1
    persist(null)
    setInitialRecovery(null)
    setHold(null)
    setError('')
  }

  return {
    hold,
    recovery,
    isRestoring,
    isBusy,
    error,
    storageAvailable,
    canRestartRecovery:
      [404, 410].includes(recoveryErrorStatus) &&
      !recovery?.proofKey &&
      !recovery?.requestReference,
    now,
    active: isActiveCheckoutHold(hold, now),
    start,
    refresh,
    saveProofKey,
    clearProofKey,
    complete,
    reset,
    retryRestore: () => setRestoreRevision((revision) => revision + 1),
  }
}
