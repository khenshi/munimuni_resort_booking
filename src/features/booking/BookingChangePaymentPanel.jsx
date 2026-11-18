import ReceiptImageUpload from '../../components/booking/ReceiptImageUpload'
import { useCallback, useEffect, useRef, useState } from 'react'
import { getBookingChange, submitBookingChangePaymentProof } from '../../api/booking-management'
import { formatManilaDateTime } from './format'
import { requestStatuses } from './booking-changes'
import { getPaymentProofError, getPaymentReferenceError } from './payment'
import { formatMoney } from '../offers/utils/public-package'

function paymentError(error) {
  if (error?.status === 401)
    return 'Your verification expired. Verify your email again to continue.'
  if (error?.status === 409)
    return 'The payment request changed or expired. Refresh the request before trying again.'
  if (error?.status === 429) return 'Too many attempts. Please wait before trying again.'
  if (error?.status === 502) return 'The proof could not be stored. Keep this form open and retry.'
  if (error?.status === 503)
    return 'Payment submission is temporarily unavailable. Keep this form open and retry later.'
  if (error?.status === 400 || error?.status === 422)
    return error.message || 'Check the payment details and try again.'
  return 'We could not submit the payment proof. Keep this form open and retry the same proof.'
}

function paymentAmounts(request) {
  const amounts = Array.isArray(request?.acceptedPaymentAmounts)
    ? request.acceptedPaymentAmounts
    : request?.requiredPayment
      ? [request.requiredPayment, request.fullPaymentAmount].filter(
          (amount) => amount && amount !== '0.00',
        )
      : []
  return [...new Set(amounts)]
}

export default function BookingChangePaymentPanel({
  session,
  request,
  proofStatus,
  onUnauthorized,
  onRefresh,
  uncertainKind,
  onUncertainChange,
}) {
  const token = session?.managementToken
  const [current, setCurrent] = useState(request)
  const [loaded, setLoaded] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [amount, setAmount] = useState('')
  const [externalReference, setExternalReference] = useState('')
  const [file, setFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [attempt, setAttempt] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [now, setNow] = useState(Date.now)
  const generation = useRef(0)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const loadRequest = useCallback(async () => {
    if (!token) return
    const owner = ++generation.current
    setLoaded(false)
    setLoadError('')
    try {
      const result = await getBookingChange(token, request.id)
      if (owner !== generation.current) return
      if (!result) throw new Error('Request not found')
      setCurrent(result)
      setAmount((value) =>
        paymentAmounts(result).includes(value) ? value : (paymentAmounts(result)[0] ?? ''),
      )
      setErrors({})
      setError('')
      if (result.status !== 'AWAITING_PAYMENT') {
        setAttempt(null)
        onUncertainChange?.(null)
      }
    } catch (failure) {
      if (owner !== generation.current) return
      if (failure?.status === 401) onUnauthorized()
      setLoadError('The latest payment request could not be loaded. Refresh to try again.')
    } finally {
      if (owner === generation.current) setLoaded(true)
    }
  }, [onUnauthorized, onUncertainChange, request.id, token])

  useEffect(() => {
    void loadRequest()
    return () => {
      generation.current += 1
    }
  }, [loadRequest])

  useEffect(() => () => onUncertainChange?.(null), [onUncertainChange])

  const amounts = paymentAmounts(current)
  const AmountChoice = amounts.length > 1 ? 'label' : 'div'
  const dueAt = current?.paymentDueAt
  const paymentExpired = !dueAt || Date.parse(dueAt) <= now

  const validate = () => {
    const next = {}
    if (!amounts.includes(amount)) next.amount = 'Choose one of the accepted payment amounts.'
    const referenceError = getPaymentReferenceError(externalReference)
    if (referenceError) next.externalReference = referenceError
    else if (externalReference.trim().length > 150)
      next.externalReference = 'Use 150 characters or fewer.'
    const proofError = getPaymentProofError(file)
    if (proofError) next.file = proofError
    if (paymentExpired)
      next.form = dueAt
        ? 'This payment window has expired. Refresh the request before trying again.'
        : 'The payment deadline is unavailable. Refresh the request before trying again.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submit = async (event) => {
    event.preventDefault()
    if (busy || (uncertainKind && uncertainKind !== 'PAYMENT')) return
    if (!attempt && !validate()) return
    const payload = attempt ?? {
      amount,
      externalReference: externalReference.trim(),
      file,
      idempotencyKey: crypto.randomUUID(),
    }
    setAttempt(payload)
    onUncertainChange?.('PAYMENT')
    setBusy(true)
    setError('')
    try {
      const proof = await submitBookingChangePaymentProof(token, current.id, payload)
      if (
        typeof proof?.id !== 'string' ||
        proof.bookingChangeId !== current.id ||
        !['PENDING', 'APPROVED'].includes(proof.status)
      )
        throw new Error('Payment proof submission could not be confirmed')
      setSubmitted(true)
      setAttempt(null)
      onUncertainChange?.(null)
      await onRefresh?.(proof)
    } catch (failure) {
      if (failure?.status === 401) onUnauthorized()
      if ([400, 422].includes(failure?.status)) {
        setAttempt(null)
        onUncertainChange?.(null)
      }
      setError(paymentError(failure))
    } finally {
      setBusy(false)
    }
  }

  const editAttempt = () => {
    setAttempt(null)
    onUncertainChange?.(null)
    setErrors({})
    setError('')
  }

  if (loaded && current?.status !== 'AWAITING_PAYMENT') {
    return (
      <p className="mt-4 text-sm text-ink/65">
        This request is now {requestStatuses[current?.status] ?? current?.status}. Refresh history
        to see the latest result.
      </p>
    )
  }

  return (
    <div className="mt-4 rounded-xl border border-cyan/20 bg-cyan/[.025] p-4 sm:p-5">
      <h4 className="font-body text-base font-semibold">Payment needed for approved change</h4>
      {!loaded ? (
        <p className="mt-2 text-sm text-ink/65" role="status">
          Refreshing the payment request…
        </p>
      ) : loadError ? (
        <>
          <p className="ui-field-error mt-2" role="alert">
            {loadError}
          </p>
          <button
            type="button"
            className="ui-button ui-button-secondary mt-3"
            disabled={busy}
            onClick={() => void loadRequest()}
          >
            Refresh request
          </button>
        </>
      ) : submitted || proofStatus === 'PENDING' || proofStatus === 'APPROVED' ? (
        <p className="mt-2 text-sm text-ink/65" role="status">
          Payment proof submitted for staff review. The amendment remains pending until staff
          approves the proof.
        </p>
      ) : (
        <form className="mt-3 grid gap-4" onSubmit={submit}>
          {proofStatus === 'REJECTED' ? (
            <p className="ui-field-error" role="status">
              Staff rejected the previous proof. Check Payments for the reason before uploading a
              new receipt.
            </p>
          ) : null}
          <p className="text-sm text-ink/65">
            Your earlier payments are already accounted for. Pay the additional amount shown for
            this approved change, then upload proof of that payment.
          </p>
          <p className="text-sm">
            Payment deadline: <strong>{dueAt ? formatManilaDateTime(dueAt) : 'Unavailable'}</strong>
          </p>
          {amounts.length ? (
            <fieldset disabled={Boolean(busy)} className="grid gap-2 border-0 p-0">
              <legend className="ui-label">Amount to pay</legend>
              {amounts.map((option) => (
                <AmountChoice key={option} className="flex min-h-11 items-center gap-3 text-sm">
                  {amounts.length > 1 && (
                    <input
                      className="size-4 accent-cyan"
                      type="radio"
                      name={`change-payment-${current.id}`}
                      value={option}
                      checked={amount === option}
                      onChange={(event) => setAmount(event.target.value)}
                    />
                  )}
                  <span>
                    <span className="block text-sm font-semibold">{formatMoney(option)}</span>
                    <span className="mt-0.5 block text-xs text-ink/60">
                      {option === current.fullPaymentAmount
                        ? 'Pay the remaining balance'
                        : 'Required to confirm this change'}
                    </span>
                  </span>
                </AmountChoice>
              ))}
              {errors.amount ? <p className="ui-field-error">{errors.amount}</p> : null}
            </fieldset>
          ) : (
            <p className="ui-field-error" role="alert">
              The resort did not return an accepted payment amount. Refresh before submitting.
            </p>
          )}
          <div>
            <label className="ui-label" htmlFor={`change-reference-${current.id}`}>
              Payment reference
            </label>
            <input
              id={`change-reference-${current.id}`}
              className="ui-field mt-1 w-full"
              value={attempt?.externalReference ?? externalReference}
              maxLength={150}
              disabled={Boolean(busy || attempt)}
              onChange={(event) => setExternalReference(event.target.value)}
              aria-invalid={Boolean(errors.externalReference)}
            />
            {errors.externalReference ? (
              <p className="ui-field-error">{errors.externalReference}</p>
            ) : null}
          </div>
          <div>
            <ReceiptImageUpload
              id={`change-proof-${current.id}`}
              label="Payment proof image"
              file={attempt?.file ?? file}
              disabled={Boolean(busy || attempt)}
              invalid={Boolean(errors.file)}
              required={false}
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            />
            {errors.file ? <p className="ui-field-error">{errors.file}</p> : null}
          </div>
          {errors.form ? (
            <p className="ui-field-error" role="alert">
              {errors.form}
            </p>
          ) : null}
          {error ? (
            <p className="ui-field-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              className="ui-button ui-button-primary"
              disabled={Boolean(busy || (!attempt && paymentExpired) || !amounts.length)}
            >
              {busy ? 'Submitting…' : attempt ? 'Retry same proof' : 'Submit payment proof'}
            </button>
            {attempt ? (
              <button
                type="button"
                className="ui-button ui-button-secondary"
                disabled={busy}
                onClick={editAttempt}
              >
                Edit proof
              </button>
            ) : null}
            <button
              type="button"
              className="ui-button ui-button-secondary"
              disabled={Boolean(busy)}
              onClick={() => void loadRequest()}
            >
              Refresh request
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
