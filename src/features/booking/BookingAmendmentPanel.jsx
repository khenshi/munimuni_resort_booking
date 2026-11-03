import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { listPackages } from '../../api/packages'
import { listBookingExtras } from '../../api/booking-extras'
import {
  listOpenBookingRequests,
  previewBookingAmendment,
  previewBookingCancellation,
  submitBookingChangeRequest,
} from '../../api/booking-management'
import GuestCounter from '../../components/shared/inputs/GuestCounter'
import BookingPackageOverview from '../../components/booking/layout/BookingPackageOverview'
import useTodayISODate from '../offers/hooks/useTodayISODate'
import { addDaysToISODate, isValidISODate } from '../offers/utils/availability'
import { formatBookingDate, formatPaymentOption } from './format'
import { formatMoney, packagePriceLabel, toOffer } from '../offers/utils/public-package'
import {
  SavedBookingExtras,
  SavedBookingSchedule,
  SavedPricingEvidence,
} from './SavedBookingDetails'
import {
  amendmentDetails,
  amendmentDraft,
  amendmentErrors,
  amendmentFieldErrors,
  isBookingChangePreview,
} from './amendment'

function requestError(error) {
  if (error?.status === 503 || error?.status === 410)
    return 'Booking changes are currently unavailable. Please try later or contact the resort.'
  if (error?.status === 429) return 'Too many attempts. Please wait and try again.'
  if (error?.status === 409 && error?.code === 'VOUCHER_UNAVAILABLE')
    return 'This voucher is unavailable. Request a fresh amendment preview before continuing.'
  if (
    error?.status === 409 &&
    ['VOUCHER_ALREADY_HELD', 'VOUCHER_ALREADY_CONSUMED'].includes(error?.code)
  )
    return 'This voucher is unavailable. Request a fresh amendment preview before continuing.'
  if (error?.status === 409)
    return `${error.message || 'Booking details changed.'} Review the latest information before trying again.`
  if (error?.status === 400 || error?.status === 422)
    return error.message || 'Check the highlighted fields.'
  return 'We could not finish this request. Check your connection and try again.'
}

function refundTimingLabel(value) {
  return (
    {
      NOW: 'As soon as staff records the refund',
      CHECK_IN_DAY: 'On check-in day',
    }[value] ?? value.replaceAll('_', ' ').toLowerCase()
  )
}

function AmendmentSection({ title, summary, children }) {
  return (
    <details className="group min-w-0 rounded-2xl border border-ink/10 bg-white">
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-4 py-4 focus-visible:outline-2 focus-visible:outline-cyan sm:px-5 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="block text-base font-semibold text-ink">{title}</span>
          <span className="mt-1 block truncate text-xs font-normal text-ink/60">{summary}</span>
        </span>
        <svg
          aria-hidden="true"
          className="size-4 shrink-0 text-ink/50 transition-transform duration-150 group-open:rotate-180 motion-reduce:transition-none"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="m5 7 5 5 5-5" />
        </svg>
      </summary>
      <div className="border-t border-ink/10 p-4 sm:p-5">{children}</div>
    </details>
  )
}

export default function BookingAmendmentPanel({
  reservation,
  session,
  onUnauthorized,
  refresh,
  kind = 'AMENDMENT',
  uncertainKind,
  onUncertainChange,
}) {
  const cancellation = kind === 'CANCELLATION'
  const launchLabel = cancellation ? 'Request cancellation' : 'Request a booking change'
  const saveAttempt = (value) => {
    setAttempt(value)
    onUncertainChange(value ? kind : null)
  }
  const [draft, setDraft] = useState(() => amendmentDraft(reservation))
  const [packages, setPackages] = useState([])
  const [extras, setExtras] = useState({ type: '', data: [] })
  const [extrasBusy, setExtrasBusy] = useState(false)
  const [catalogReady, setCatalogReady] = useState(false)
  const [pending, setPending] = useState(null)
  const [preview, setPreview] = useState(null)
  const [acknowledged, setAcknowledged] = useState(false)
  const [paymentOption, setPaymentOption] = useState(
    reservation.deposit?.paymentOption === 'DOWNPAYMENT' ? 'DOWNPAYMENT' : 'FULL',
  )
  const [refundTiming, setRefundTiming] = useState(null)
  const [reason, setReason] = useState('')
  const [attempt, setAttempt] = useState(null)
  const [submitted, setSubmitted] = useState(null)
  const [refreshFailed, setRefreshFailed] = useState(false)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [now, setNow] = useState(Date.now)
  const dialog = useRef(null)
  const generation = useRef(0)
  const extrasGeneration = useRef(0)
  const working = useRef(false)
  const titleId = useId()
  const prefix = useId()
  const today = useTodayISODate()
  const selectedPackage =
    draft.packageId === reservation.package.id
      ? reservation.package
      : packages.find((item) => item.id === draft.packageId)
  const packageType = selectedPackage?.type
  const catalogPackage = packages.find((item) => item.id === draft.packageId)
  const depositPercentage = reservation.deposit?.percentage
  const paymentOptions = [
    { value: 'FULL', label: 'Full payment' },
    ...(reservation.deposit?.paymentOption === 'DOWNPAYMENT' ||
    (Number.isInteger(depositPercentage) && depositPercentage > 0 && depositPercentage < 100)
      ? [
          {
            value: 'DOWNPAYMENT',
            label: formatPaymentOption('DOWNPAYMENT', depositPercentage) ?? 'Downpayment',
          },
        ]
      : []),
  ]
  const hasPackageRate =
    catalogPackage &&
    (catalogPackage.pricingMode === 'PER_PERSON'
      ? catalogPackage.weekdayPricePerGuest != null && catalogPackage.weekendPricePerGuest != null
      : catalogPackage.basePrice != null)
  const blocked = pending || (reservation.changeStatus && reservation.changeStatus !== 'NONE')
  const previewCurrent =
    preview &&
    Date.parse(preview.expiresAt) > now &&
    (reservation.bookingVersion === undefined ||
      preview.bookingVersion === reservation.bookingVersion)
  const refundTimingOptions = Array.isArray(preview?.refundTimingOptions)
    ? preview.refundTimingOptions
    : []
  const previewPaymentLabel = formatPaymentOption(
    preview?.paymentOption,
    preview?.depositPercentage,
  )
  const previewChoicesReady =
    !refundTimingOptions.length || (Boolean(refundTiming) && preview?.refundTiming === refundTiming)
  const previewReady =
    Boolean(previewCurrent) &&
    previewChoicesReady &&
    preview?.submissionEligibility?.canSubmit !== false
  const activeSession = session && Date.parse(session.expiresAt) > now
  const submittedTitle =
    {
      PENDING: 'Request sent for staff review',
      AWAITING_CONTACT: 'Please contact the resort about your request',
      AWAITING_PAYMENT: 'Payment needed for approved change',
      APPROVED: cancellation ? 'Cancellation approved' : 'Booking change approved',
      REJECTED: 'Request not approved',
      WITHDRAWN: 'Request withdrawn',
      SUPERSEDED: 'Request replaced by a newer change',
      EXPIRED: 'Payment window expired',
    }[submitted?.status] ?? 'Request received'

  useEffect(() => {
    if ((preview || submitted) && dialog.current) {
      dialog.current.querySelector('[data-amendment-step]')?.focus({ preventScroll: true })
      dialog.current.scrollTop = 0
    }
  }, [preview, submitted])

  useEffect(() => {
    const tick = () => setNow(Date.now())
    const timer = window.setInterval(tick, 1000)
    window.addEventListener('focus', tick)
    document.addEventListener('visibilitychange', tick)
    return () => {
      generation.current += 1
      extrasGeneration.current += 1
      window.clearInterval(timer)
      window.removeEventListener('focus', tick)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])

  useEffect(() => {
    const invalid = dialog.current?.querySelector('[aria-invalid="true"]')
    const section = invalid?.closest('details')
    if (section) section.open = true
    invalid?.focus()
  }, [errors])

  const run = async (label, action) => {
    if (working.current) return
    if (!session || Date.parse(session.expiresAt) <= Date.now()) {
      onUnauthorized()
      return
    }
    working.current = true
    const version = generation.current
    const current = () => generation.current === version
    setBusy(label)
    setError('')
    setErrors({})
    try {
      await action(current)
    } catch (failure) {
      if (!current()) return
      if (label === 'preview' && failure?.status === 409) {
        setPreview(null)
        setAcknowledged(false)
        setRefundTiming(null)
      }
      if (failure?.status === 409 && failure?.code === 'VOUCHER_UNAVAILABLE') {
        setPreview(null)
        setAcknowledged(false)
        setRefundTiming(null)
      }
      if (failure?.status === 401) onUnauthorized()
      else {
        setErrors(amendmentFieldErrors(failure))
        setError(requestError(failure))
      }
    } finally {
      if (current()) {
        working.current = false
        setBusy('')
      }
    }
  }

  const readPending = async () => {
    const results = await Promise.all(
      ['PENDING', 'AWAITING_CONTACT'].map((status) =>
        listOpenBookingRequests(session.managementToken, status),
      ),
    )
    if (results.some((result) => !Array.isArray(result?.data)))
      throw new Error('Invalid request list')
    return results.flatMap((result) => result.data)[0] ?? null
  }

  const loadExtras = async (type) => {
    const version = ++extrasGeneration.current
    const owner = generation.current
    setExtrasBusy(true)
    try {
      const result = await listBookingExtras(type)
      if (version !== extrasGeneration.current || owner !== generation.current) return
      if (!Array.isArray(result?.data)) throw new Error('Invalid extras catalog')
      setExtras({ type, data: result.data })
    } catch {
      if (version === extrasGeneration.current && owner === generation.current) {
        setExtras({ type: '', data: [] })
        setError('Extras could not be loaded. Retry before reviewing your changes.')
      }
    } finally {
      if (version === extrasGeneration.current && owner === generation.current) setExtrasBusy(false)
    }
  }

  const loadCatalog = () =>
    void run('loading', async (current) => {
      setCatalogReady(false)
      const [items, unresolved] = await Promise.all([
        (async () => {
          if (cancellation) return []
          const all = []
          let page = 1
          let pages = 1
          do {
            const result = await listPackages(undefined, page)
            if (!Array.isArray(result?.data)) throw new Error('Invalid package catalog')
            all.push(...result.data)
            pages = result.pagination?.totalPages ?? 1
            page += 1
          } while (page <= pages && current())
          return all
        })(),
        readPending(),
      ])
      if (!current()) return
      setPackages(items)
      setPending(unresolved)
      setCatalogReady(true)
      if (!cancellation) await loadExtras(packageType)
    })

  const open = () => {
    if (submitted) {
      setSubmitted(null)
      setPreview(null)
      setAcknowledged(false)
      setReason('')
      setDraft(amendmentDraft(reservation))
      setRefreshFailed(false)
      loadCatalog()
    }
    dialog.current.showModal()
    if (!preview && !attempt && !submitted) loadCatalog()
  }

  const change = (field, value) => {
    setDraft((current) => ({ ...current, [field]: value }))
    setPreview(null)
    setAcknowledged(false)
    setRefundTiming(null)
    setErrors({})
    setError('')
  }

  const changePaymentOption = (value) => {
    setPaymentOption(value)
    setPreview(null)
    setRefundTiming(null)
    setAcknowledged(false)
    setError('')
  }

  const changePackage = (id) => {
    const next =
      id === reservation.package.id ? reservation.package : packages.find((item) => item.id === id)
    change('packageId', id)
    setDraft((current) => ({
      ...current,
      endDate:
        next?.type === 'OVERNIGHT' ? current.endDate || addDaysToISODate(current.startDate, 1) : '',
    }))
    if (next) void loadExtras(next.type)
  }

  const requestPreview = (nextRefundTiming = refundTiming) =>
    run('preview', async (current) => {
      const result = cancellation
        ? await previewBookingCancellation(session.managementToken)
        : await previewBookingAmendment(
            session.managementToken,
            amendmentDetails(draft, packageType),
            {
              paymentOption,
              ...(nextRefundTiming ? { refundTiming: nextRefundTiming } : {}),
            },
          )
      if (!current()) return
      if (!isBookingChangePreview(result, kind)) throw new Error('Invalid preview response')
      setPreview(result)
      setRefundTiming(result.refundTiming ?? nextRefundTiming ?? null)
      setNow(Date.now())
      setAcknowledged(false)
    })

  const review = (event) => {
    event.preventDefault()
    if ((!cancellation && (extrasBusy || extras.type !== packageType)) || !catalogReady || blocked)
      return
    const validation = cancellation ? {} : amendmentErrors(draft, packageType, reservation)
    if (!reason.trim()) validation.reason = 'Tell the resort why you are making this request.'
    if (Object.keys(validation).length) {
      setErrors(validation)
      return
    }
    void requestPreview()
  }

  const refreshBooking = async (current) => {
    try {
      await refresh()
      if (current()) setRefreshFailed(false)
    } catch {
      if (current()) setRefreshFailed(true)
    }
  }

  const submit = () => {
    if (!attempt && (!acknowledged || !previewReady || Date.parse(preview.expiresAt) <= Date.now()))
      return
    const payload = attempt ?? {
      previewToken: preview.previewToken,
      acknowledgeFees: true,
      reason: reason.trim(),
      idempotencyKey: crypto.randomUUID(),
    }
    void run('submit', async (current) => {
      saveAttempt(payload)
      try {
        const result = await submitBookingChangeRequest(session.managementToken, payload)
        if (!current()) return
        if (!result?.id || result.kind !== kind) throw new Error('Invalid submission response')
        setSubmitted(result)
        saveAttempt(null)
        await refreshBooking(current)
      } catch (failure) {
        if (!current()) return
        // Uncertain responses retain the exact payload, even after preview/token expiry.
        if ([400, 404, 409, 422].includes(failure?.status)) {
          saveAttempt(null)
          setPreview(null)
          setAcknowledged(false)
          if (failure.status === 409) {
            setCatalogReady(false)
            await refreshBooking(current)
          }
        }
        throw failure
      }
    })
  }

  const fieldError = (path) =>
    errors[path] ? (
      <p id={`${prefix}-${path}-error`} className="ui-field-error" role="alert">
        {errors[path]}
      </p>
    ) : null
  const input = (field, label, type = 'text', maxLength = 100) => (
    <div>
      <label className="ui-label" htmlFor={`${prefix}-${field}`}>
        {label}
      </label>
      <input
        className="ui-field mt-1 w-full"
        id={`${prefix}-${field}`}
        type={type}
        required
        maxLength={maxLength}
        value={draft[field]}
        onChange={(event) => change(field, event.target.value)}
        aria-invalid={Boolean(errors[field])}
        aria-describedby={errors[field] ? `${prefix}-${field}-error` : undefined}
      />
      {fieldError(field)}
    </div>
  )
  const options = packages.some((item) => item.id === reservation.package.id)
    ? packages
    : [reservation.package, ...packages]
  // Saved selections remain visible, including retired extras; never silently remove them.
  const definitions = [
    ...extras.data.map((extra) => {
      const saved = (reservation.extras ?? []).find((item) => item.id === extra.id)
      return saved ? { ...extra, name: saved.name, pricingMode: saved.pricingMode } : extra
    }),
    ...(reservation.extras ?? []).filter(
      (extra) => !extras.data.some((item) => item.id === extra.id),
    ),
  ]

  return (
    <>
      {session ? (
        <button
          type="button"
          className={`ui-button w-full ${cancellation ? 'ui-button-secondary mt-3' : 'ui-button-primary mt-5'}`}
          onClick={open}
          disabled={
            (!cancellation && !reservation.package.id) ||
            Boolean(uncertainKind && uncertainKind !== kind)
          }
        >
          {launchLabel}
        </button>
      ) : null}
      {createPortal(
        <dialog
          ref={dialog}
          aria-labelledby={titleId}
          className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-[20px] border border-ink/10 bg-white p-0 text-ink shadow-xl backdrop:bg-ink/45"
        >
          <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-ink/10 bg-white p-5 sm:px-7">
            <div>
              <h2 id={titleId} className="m-0 font-body text-xl font-medium">
                {cancellation ? launchLabel : 'Change your booking'}
              </h2>
              <p className="mt-1 text-xs break-all text-ink/55">{reservation.bookingReference}</p>
            </div>
            <button
              type="button"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-xl hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-cyan"
              aria-label={cancellation ? 'Close cancellation request' : 'Close booking change'}
              onClick={() => dialog.current.close()}
            >
              ×
            </button>
          </div>
          <div className={cancellation ? 'p-5 sm:p-7' : 'bg-sand-soft/25 p-4 sm:p-6'}>
            {!activeSession ? (
              <p role="status" className="text-sm text-ink/70">
                Close this window and verify your email again to continue. Your changes and any
                pending retry stay in this tab.
              </p>
            ) : submitted ? (
              <div role="status" className="space-y-3">
                <h3
                  data-amendment-step
                  tabIndex={-1}
                  className="text-lg font-semibold outline-none"
                >
                  {submittedTitle}
                </h3>
                <p className="text-sm text-ink/70">
                  {submitted.status === 'APPROVED'
                    ? 'Check the latest booking summary for the approved result.'
                    : submitted.status === 'AWAITING_PAYMENT'
                      ? 'Staff approved the request. Submit the exact payment shown in request history before the deadline.'
                      : submitted.status === 'EXPIRED'
                        ? 'The payment or request window expired. Start a fresh preview if you still need this change.'
                        : 'Your booking stays unchanged unless staff approves the request. Submitting a request does not take a payment.'}
                </p>
                {submitted.guestMessage ? (
                  <p className="text-sm">{submitted.guestMessage}</p>
                ) : null}
              </div>
            ) : blocked && !attempt ? (
              <p role="status" className="text-sm text-ink/70">
                A booking request is already waiting for review or contact from the resort. View
                request history below to check its status or withdraw an eligible request.
              </p>
            ) : preview ? (
              <section aria-label="Review proposed changes">
                <h3
                  data-amendment-step
                  tabIndex={-1}
                  className="text-lg font-semibold outline-none"
                >
                  {cancellation ? 'Review cancellation fees and refund' : 'Review your changes'}
                </h3>
                {cancellation ? (
                  <p className="mt-2 text-sm text-ink/65">
                    Your booking stays confirmed until staff approves cancellation.
                  </p>
                ) : (
                  <>
                    <p className="mt-1 text-sm text-ink/65">
                      Availability was checked for this proposal. It is not reserved until staff
                      approves.
                    </p>
                    <dl className="mt-5 grid grid-cols-2 gap-4 text-sm max-[480px]:grid-cols-1">
                      <div>
                        <dt className="text-xs text-ink/55">Package</dt>
                        <dd className="mt-1 font-medium">{preview.proposal.package.name}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-ink/55">Guests</dt>
                        <dd className="mt-1 font-medium">{preview.proposal.stay.guestCount}</dd>
                      </div>
                      <SavedBookingSchedule booking={preview.proposal} />
                      <div>
                        <dt className="text-xs text-ink/55">Contact name</dt>
                        <dd className="mt-1">
                          {preview.proposal.contact.firstName} {preview.proposal.contact.lastName}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-ink/55">Email</dt>
                        <dd className="mt-1 break-all">{preview.proposal.contact.email}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-ink/55">Phone</dt>
                        <dd className="mt-1">{preview.proposal.contact.phone}</dd>
                      </div>
                    </dl>
                    {preview.proposal.specialRequests ? (
                      <p className="mt-4 whitespace-pre-wrap break-words text-sm">
                        Special requests: {preview.proposal.specialRequests}
                      </p>
                    ) : null}
                    <SavedBookingExtras booking={preview.proposal} title="Proposed extras" />
                    <SavedPricingEvidence booking={preview.proposal} />
                  </>
                )}
                <dl className="mt-5 grid grid-cols-2 gap-4 rounded-xl bg-ink/3 p-4 text-sm">
                  {(cancellation
                    ? [
                        ['Available verified payments', preview.feeQuote.availablePayments],
                        ['Cancellation fee', preview.feeQuote.appliedFee],
                        ['Estimated refund', preview.maximumRefund],
                      ]
                    : [
                        ['Current booking total', reservation.pricing.totalAmount],
                        ['Revised booking charges', preview.feeQuote.revisedCharges],
                        ['Change fee', preview.feeQuote.appliedFee],
                        ['Revised total including fee', preview.feeQuote.revisedPayable],
                        ['Available verified payments', preview.feeQuote.availablePayments],
                        ['Remaining balance', preview.balanceDue],
                        ['Estimated refund', preview.maximumRefund],
                      ]
                  ).map(([label, amount]) => (
                    <div key={label}>
                      <dt className="text-xs text-ink/55">{label}</dt>
                      <dd className="mt-1 font-semibold">{formatMoney(amount)}</dd>
                    </div>
                  ))}
                  {!cancellation && previewPaymentLabel ? (
                    <div>
                      <dt className="text-xs text-ink/55">Payment option</dt>
                      <dd className="mt-1 font-semibold">{previewPaymentLabel}</dd>
                    </div>
                  ) : null}
                  {!cancellation && preview.requiredPayment ? (
                    <div>
                      <dt className="text-xs text-ink/55">Payment required</dt>
                      <dd className="mt-1 font-semibold">{formatMoney(preview.requiredPayment)}</dd>
                    </div>
                  ) : null}
                  {!cancellation && preview.paymentShortfall ? (
                    <div>
                      <dt className="text-xs text-ink/55">Payment shortfall</dt>
                      <dd className="mt-1 font-semibold">
                        {formatMoney(preview.paymentShortfall)}
                      </dd>
                    </div>
                  ) : null}
                </dl>
                <p className="mt-3 text-xs text-ink/60">
                  {cancellation
                    ? 'Refunds are arranged separately after approval. This is an estimate, not a paid refund.'
                    : 'A refund estimate is not a paid refund. Staff must approve the change and confirm settlement.'}
                </p>
                {!cancellation && refundTimingOptions.length ? (
                  <fieldset
                    className="mt-5 rounded-xl border border-ink/10 p-4"
                    disabled={Boolean(busy)}
                  >
                    <legend className="px-1 text-sm font-semibold">Refund timing</legend>
                    <div className="mt-2 grid gap-2">
                      {refundTimingOptions.map((option) => (
                        <label key={option} className="flex items-start gap-3 text-sm">
                          <input
                            className="mt-1 size-4 accent-cyan"
                            type="radio"
                            name={`${prefix}-refund-timing`}
                            value={option}
                            checked={refundTiming === option}
                            onChange={() => setRefundTiming(option)}
                          />
                          <span>{refundTimingLabel(option)}</span>
                        </label>
                      ))}
                    </div>
                    {preview.refundTiming !== refundTiming ? (
                      <button
                        type="button"
                        className="ui-button ui-button-secondary mt-3"
                        disabled={!refundTiming || Boolean(busy)}
                        onClick={() => void requestPreview(refundTiming)}
                      >
                        Update preview with refund timing
                      </button>
                    ) : null}
                  </fieldset>
                ) : null}
                {preview.submissionEligibility?.canSubmit === false ? (
                  <p className="ui-field-error mt-4" role="status">
                    {preview.submissionEligibility.reason ||
                      'This request is outside the allowed booking-change window.'}
                  </p>
                ) : null}
                <p className="mt-4 break-words text-sm">Reason: {reason}</p>
                {attempt ? (
                  <p className="mt-4 text-sm text-ink/70" role="status">
                    We could not confirm the result. Keep this page open and retry the same request
                    before making other changes.
                  </p>
                ) : !previewReady ? (
                  <p className="ui-field-error mt-4" role="status">
                    {previewCurrent && !previewChoicesReady
                      ? 'Choose a refund timing and update the preview before submitting.'
                      : preview.submissionEligibility?.canSubmit === false
                        ? 'This request cannot be submitted in its current state.'
                        : 'This preview expired or your booking changed. Review a fresh preview before submitting.'}
                  </p>
                ) : (
                  <label className="mt-5 flex items-start gap-3 text-sm">
                    <input
                      className="mt-1 size-4 accent-cyan"
                      type="checkbox"
                      checked={acknowledged}
                      onChange={(event) => setAcknowledged(event.target.checked)}
                      disabled={Boolean(busy)}
                    />
                    I have reviewed the changes and fees and agree to submit them for staff
                    approval.
                  </label>
                )}
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    className="ui-button ui-button-primary"
                    disabled={Boolean(busy) || (!attempt && (!acknowledged || !previewReady))}
                    onClick={submit}
                  >
                    {busy === 'submit'
                      ? 'Submitting…'
                      : attempt
                        ? 'Retry same request'
                        : 'Submit for staff approval'}
                  </button>
                  {!attempt ? (
                    <button
                      type="button"
                      className="ui-button ui-button-secondary"
                      disabled={Boolean(busy)}
                      onClick={() => {
                        setPreview(null)
                        setAcknowledged(false)
                        setRefundTiming(null)
                        setError('')
                      }}
                    >
                      {cancellation ? 'Back to reason' : 'Edit changes'}
                    </button>
                  ) : null}
                </div>
              </section>
            ) : !catalogReady ? (
              <div>
                <p className="text-sm text-ink/65">
                  {busy === 'loading'
                    ? cancellation
                      ? 'Checking booking status…'
                      : 'Loading packages and booking status…'
                    : 'Load the latest booking status before continuing.'}
                </p>
                <button
                  type="button"
                  className="ui-button ui-button-secondary mt-4"
                  disabled={Boolean(busy)}
                  onClick={loadCatalog}
                >
                  Reload booking options
                </button>
              </div>
            ) : (
              <form
                onSubmit={review}
                onInvalidCapture={(event) => {
                  const section = event.target.closest('details')
                  if (section) section.open = true
                }}
              >
                <p className="mb-5 text-sm text-ink/65">
                  {cancellation
                    ? 'Tell us why you need to cancel, then review the fee and refund estimate.'
                    : 'Choose what you’d like to change. Your booking stays as it is until the resort approves.'}
                </p>
                <fieldset disabled={Boolean(busy)} className="grid min-w-0 gap-5 border-0 p-0">
                  {!cancellation ? (
                    <>
                      <BookingPackageOverview
                        key={draft.packageId}
                        selectedOffer={{
                          ...toOffer(catalogPackage ?? selectedPackage),
                          priceLabel: hasPackageRate
                            ? packagePriceLabel(catalogPackage)
                            : 'Price confirmed on review',
                        }}
                        formData={{ guests: draft.guestCount }}
                      />
                      <AmendmentSection
                        title="Stay"
                        summary={`${isValidISODate(draft.startDate) ? formatBookingDate(draft.startDate) : 'Choose dates'}${packageType === 'OVERNIGHT' && isValidISODate(draft.endDate) ? ` – ${formatBookingDate(draft.endDate)}` : ''} · ${draft.guestCount || '—'} guests`}
                      >
                        <div className="grid gap-4">
                          <div>
                            <label className="ui-label" htmlFor={`${prefix}-package`}>
                              Package
                            </label>
                            <select
                              id={`${prefix}-package`}
                              className="ui-field mt-1 w-full"
                              value={draft.packageId}
                              required
                              onChange={(event) => changePackage(event.target.value)}
                              aria-invalid={Boolean(errors.packageId)}
                            >
                              {options.map((item) => (
                                <option key={item.id} value={item.id}>
                                  {item.name} ·{' '}
                                  {item.type === 'DAY_TOUR' ? 'Day tour' : 'Overnight'}
                                </option>
                              ))}
                            </select>
                            {fieldError('packageId')}
                          </div>
                          <div
                            className={`grid gap-4 ${packageType === 'OVERNIGHT' ? 'sm:grid-cols-[1fr_1fr_160px]' : 'sm:grid-cols-[1fr_200px]'}`}
                          >
                            <div>
                              <label className="ui-label" htmlFor={`${prefix}-start`}>
                                {packageType === 'OVERNIGHT' ? 'Check-in date' : 'Visit date'}
                              </label>
                              <input
                                id={`${prefix}-start`}
                                className="ui-field mt-1 w-full"
                                type="date"
                                min={
                                  draft.startDate === reservation.stay.startDate &&
                                  draft.startDate < today
                                    ? draft.startDate
                                    : today
                                }
                                required
                                value={draft.startDate}
                                onChange={(event) => change('startDate', event.target.value)}
                                aria-invalid={Boolean(errors.startDate)}
                              />
                              {fieldError('startDate')}
                            </div>
                            {packageType === 'OVERNIGHT' ? (
                              <div>
                                <label className="ui-label" htmlFor={`${prefix}-end`}>
                                  Check-out date
                                </label>
                                <input
                                  id={`${prefix}-end`}
                                  className="ui-field mt-1 w-full"
                                  type="date"
                                  min={addDaysToISODate(draft.startDate, 1)}
                                  required
                                  value={draft.endDate}
                                  onChange={(event) => change('endDate', event.target.value)}
                                  aria-invalid={Boolean(errors.endDate)}
                                />
                                {fieldError('endDate')}
                              </div>
                            ) : null}
                            <div>
                              <label className="ui-label mb-1 block" htmlFor={`${prefix}-guests`}>
                                Guests
                              </label>
                              <GuestCounter
                                id={`${prefix}-guests`}
                                value={draft.guestCount}
                                onChange={(value) => change('guestCount', value)}
                                aria-invalid={Boolean(errors.guestCount)}
                              />
                              {fieldError('guestCount')}
                            </div>
                          </div>
                        </div>
                      </AmendmentSection>
                      <AmendmentSection
                        title="Voucher"
                        summary={
                          draft.voucherCode.trim()
                            ? draft.voucherCode.trim().toUpperCase()
                            : 'No voucher code'
                        }
                      >
                        <label className="ui-label" htmlFor={`${prefix}-voucher`}>
                          Voucher code (optional)
                        </label>
                        <input
                          id={`${prefix}-voucher`}
                          className="ui-field mt-1 w-full uppercase"
                          maxLength={100}
                          autoComplete="off"
                          value={draft.voucherCode}
                          onChange={(event) => change('voucherCode', event.target.value)}
                          aria-describedby={`${prefix}-voucher-help`}
                        />
                        <p className="mt-2 text-xs text-ink/60" id={`${prefix}-voucher-help`}>
                          The server recalculates the proposal when you request a fresh preview.
                        </p>
                      </AmendmentSection>
                      <AmendmentSection
                        title="Extras"
                        summary={
                          draft.selectedExtras.length
                            ? `${draft.selectedExtras.length} selected · Review or add extras`
                            : 'Add something to your stay'
                        }
                      >
                        <p className="mb-3 text-xs text-ink/55">
                          Review the final prices and fees before submitting.
                        </p>
                        {extrasBusy ? (
                          <p role="status" className="text-sm text-ink/65">
                            Loading extras…
                          </p>
                        ) : extras.type !== packageType ? (
                          <button
                            type="button"
                            className="ui-button ui-button-secondary"
                            onClick={() => void loadExtras(packageType)}
                          >
                            Retry extras
                          </button>
                        ) : definitions.length ? (
                          <div className="grid gap-3">
                            {definitions.map((extra) => {
                              const index = draft.selectedExtras.findIndex(
                                (item) => item.extraId === extra.id,
                              )
                              const selection = draft.selectedExtras[index]
                              const catalogExtra = extras.data.find((item) => item.id === extra.id)
                              const rate = catalogExtra?.price ?? extra.unitPrice
                              const rateMode = catalogExtra?.pricingMode ?? extra.pricingMode
                              const rateSuffix = {
                                FLAT: 'one-time',
                                PER_GUEST: 'per guest',
                                PER_NIGHT: 'per night',
                                PER_QUANTITY: 'each',
                              }[rateMode]
                              const rateId = `${prefix}-extra-${extra.id}-rate`
                              return (
                                <div
                                  className={`rounded-xl border p-3 ${selection ? 'border-cyan/30 bg-cyan/[.025]' : 'border-ink/10'}`}
                                  key={extra.id}
                                >
                                  <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
                                    <input
                                      type="checkbox"
                                      aria-label={extra.name}
                                      aria-describedby={rateId}
                                      className="size-4 shrink-0 accent-cyan"
                                      checked={Boolean(selection)}
                                      disabled={!selection && draft.selectedExtras.length >= 20}
                                      onChange={(event) =>
                                        change(
                                          'selectedExtras',
                                          event.target.checked
                                            ? [
                                                ...draft.selectedExtras,
                                                {
                                                  extraId: extra.id,
                                                  ...(extra.pricingMode === 'PER_QUANTITY'
                                                    ? { quantity: '1' }
                                                    : {}),
                                                },
                                              ]
                                            : draft.selectedExtras.filter(
                                                (item) => item.extraId !== extra.id,
                                              ),
                                        )
                                      }
                                    />
                                    <span className="min-w-0 flex-1 font-medium">{extra.name}</span>
                                    <span id={rateId} className="shrink-0 text-right">
                                      <span className="block text-sm font-semibold tabular-nums text-ink">
                                        {rate != null ? formatMoney(rate) : 'Price on review'}
                                      </span>
                                      {rate != null ? (
                                        <span className="mt-0.5 block text-[11px] text-ink/55">
                                          {!catalogExtra ? 'Saved rate · ' : ''}
                                          {rateSuffix}
                                        </span>
                                      ) : null}
                                    </span>
                                  </label>
                                  {selection && extra.pricingMode === 'PER_QUANTITY' ? (
                                    <label className="mt-2 flex items-center justify-between gap-3 border-t border-ink/10 pt-3 text-xs text-ink/65">
                                      Quantity for {extra.name}
                                      <input
                                        className="ui-field w-24 text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                        type="number"
                                        min="1"
                                        max={extra.maxQuantity ?? undefined}
                                        step="1"
                                        required
                                        value={selection.quantity ?? ''}
                                        onChange={(event) =>
                                          change(
                                            'selectedExtras',
                                            draft.selectedExtras.map((item) =>
                                              item.extraId === extra.id
                                                ? { ...item, quantity: event.target.value }
                                                : item,
                                            ),
                                          )
                                        }
                                        aria-invalid={Boolean(
                                          errors[`selectedExtras.${index}.quantity`],
                                        )}
                                      />
                                    </label>
                                  ) : null}
                                  {fieldError(`selectedExtras.${index}.quantity`)}
                                  {fieldError(`selectedExtras.${index}.extraId`)}
                                  {fieldError(`selectedExtras.${index}`)}
                                </div>
                              )
                            })}
                          </div>
                        ) : (
                          <p className="text-sm text-ink/65">
                            No extras available for this package.
                          </p>
                        )}
                        {fieldError('selectedExtras')}
                      </AmendmentSection>
                      <AmendmentSection
                        title="Contact"
                        summary={
                          [draft.firstName, draft.lastName].filter(Boolean).join(' ') ||
                          'Who should we contact?'
                        }
                      >
                        <div className="grid min-w-0 grid-cols-2 gap-4 max-[480px]:grid-cols-1">
                          {input('firstName', 'First name')}
                          {input('lastName', 'Last name')}
                          {input('email', 'Email', 'email', 320)}
                          {input('phone', 'Phone', 'tel', 30)}
                        </div>
                        <div className="mt-4">
                          <label className="ui-label" htmlFor={`${prefix}-special`}>
                            Special requests (optional)
                          </label>
                          <textarea
                            id={`${prefix}-special`}
                            className="ui-field mt-1 w-full"
                            rows={2}
                            maxLength={2000}
                            value={draft.specialRequests}
                            onChange={(event) => change('specialRequests', event.target.value)}
                            aria-invalid={Boolean(errors.specialRequests)}
                          />
                          {fieldError('specialRequests')}
                        </div>
                      </AmendmentSection>
                    </>
                  ) : null}
                  {!cancellation ? (
                    <fieldset className="rounded-xl border border-ink/10 bg-white p-4">
                      <legend className="px-1 text-sm font-semibold">Payment option</legend>
                      <p className="mt-1 text-xs text-ink/60">
                        The resort will use this choice when reviewing any additional payment.
                      </p>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {paymentOptions.map((option) => (
                          <label key={option.value} className="flex items-start gap-3 text-sm">
                            <input
                              className="mt-1 size-4 accent-cyan"
                              type="radio"
                              name={`${prefix}-payment-option`}
                              value={option.value}
                              checked={paymentOption === option.value}
                              onChange={(event) => changePaymentOption(event.target.value)}
                            />
                            <span>{option.label}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  ) : null}
                  <div>
                    <label className="ui-label" htmlFor={`${prefix}-reason`}>
                      {cancellation ? 'Reason for cancellation' : 'Reason for the change'}
                    </label>
                    <textarea
                      id={`${prefix}-reason`}
                      className="ui-field mt-1 w-full"
                      rows={2}
                      required
                      maxLength={1000}
                      value={reason}
                      onChange={(event) => {
                        setReason(event.target.value)
                        setErrors((current) => ({ ...current, reason: undefined }))
                      }}
                      aria-invalid={Boolean(errors.reason)}
                    />
                    {fieldError('reason')}
                  </div>
                  <button
                    className="ui-button ui-button-primary w-full sm:justify-self-end sm:w-auto"
                    disabled={!cancellation && (extrasBusy || extras.type !== packageType)}
                  >
                    {busy === 'preview'
                      ? 'Checking request…'
                      : cancellation
                        ? 'Review cancellation and refund'
                        : 'Review changes and fees'}
                  </button>
                </fieldset>
              </form>
            )}
            {refreshFailed ? (
              <div className="mt-4">
                <p role="status" className="text-sm text-ink/65">
                  The request result is saved, but the latest booking could not be loaded.
                </p>
                <button
                  type="button"
                  className="ui-button ui-button-secondary mt-2"
                  disabled={Boolean(busy)}
                  onClick={() => void run('refresh', refreshBooking)}
                >
                  Refresh booking
                </button>
              </div>
            ) : null}
            {error ? (
              <p role="alert" className="ui-field-error mt-4">
                {error}
              </p>
            ) : null}
          </div>
        </dialog>,
        document.body,
      )}
    </>
  )
}
