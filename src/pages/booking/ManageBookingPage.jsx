import ReceiptImageUpload from '../../components/booking/ReceiptImageUpload'
import useTodayISODate from '../../features/offers/hooks/useTodayISODate'
import { getTodayISODate, isValidISODate } from '../../features/offers/utils/availability'
import { LandingFooter } from '../../components/landing'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import BookingPageHeader from '../../components/booking/layout/BookingPageHeader'
import { publicErrorMessage } from '../../api/client'
import {
  getApprovedBookingReference,
  lookupBookingPaymentRequest,
} from '../../api/booking-payment-requests'
import { lookupReservation } from '../../api/reservations'
import { lookupOccupants, replaceOccupants } from '../../api/occupants'
import { lookupPaymentSubmissions, submitPaymentProof } from '../../api/payment-submissions'
import ManageBookingOverview from '../../features/booking/ManageBookingOverview'
import PaymentRequestReceipt from '../../features/booking/PaymentRequestReceipt'
import BookingReceipt from '../../features/booking/BookingReceipt'
import BookingAccessPanel from '../../features/booking/BookingAccessPanel'
import BookingRequestHistory from '../../features/booking/BookingRequestHistory'
import PaymentRequestSummary from '../../features/booking/PaymentRequestSummary'
import PaymentAccountInstructions from '../../components/booking/PaymentAccountInstructions'
import { getBookingReferenceKind } from '../../features/booking/reference'
import { getEmailBookingReference } from '../../features/booking/email-reference'
import { formatManilaDateTime } from '../../features/booking/format'
import { formatMoney } from '../../features/offers/utils/public-package'
import {
  getBalancePaymentState,
  getPaymentProofError,
  getPaymentReferenceError,
} from '../../features/booking/payment'
import { getSubmissionAttempt } from '../../components/booking/utils/booking-request-utils'

const newGuest = () => ({
  firstName: '',
  lastName: '',
  category: 'ADULT',
  dateOfBirth: '',
  email: '',
  phone: '',
})

function ErrorText({ errors, path }) {
  return errors[path] ? (
    <p className="ui-field-error" role="alert">
      {errors[path]}
    </p>
  ) : null
}

export function PaymentProofPanel({ credentials, reservation, submissions, refresh }) {
  const [form, setForm] = useState({
    externalReference: '',
    file: null,
    fileBalance: null,
  })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const submissionAttempt = useRef(null)
  const submissionInFlight = useRef(false)
  const [submittedId, setSubmittedId] = useState(null)
  const [needsRefresh, setNeedsRefresh] = useState(false)
  const balance = getBalancePaymentState(reservation, submissions)
  const awaitingRefresh = submittedId && !submissions.some((item) => item.id === submittedId)
  const disabled =
    balance.disabled || !credentials?.email || Boolean(awaitingRefresh) || needsRefresh
  const staleProof = Boolean(form.file && form.fileBalance !== balance.amount)
  const paidInFull = reservation.paymentSummary?.state === 'PAID' && balance.amount === '0.00'
  const refundPaid = reservation.paymentSummary?.refundedAmount
  const hasRefund = typeof refundPaid === 'string' && refundPaid !== '0.00'

  const refreshStatus = async () => {
    if (submissionInFlight.current) return
    setBusy(true)
    try {
      await refresh()
      setNeedsRefresh(false)
    } catch (error) {
      setErrors({
        form: publicErrorMessage(error, 'The latest payment status could not be loaded.'),
      })
    } finally {
      setBusy(false)
    }
  }

  const submit = async (event) => {
    event.preventDefault()
    if (disabled || busy || submissionInFlight.current) return
    setErrors({})
    setMessage('')
    const fileError = getPaymentProofError(form.file)
    const referenceError = getPaymentReferenceError(form.externalReference)
    if (fileError || referenceError || staleProof)
      return setErrors({
        file:
          fileError ||
          (staleProof ? 'The balance changed. Select a receipt for the current balance.' : ''),
        externalReference: referenceError,
      })
    submissionInFlight.current = true
    setBusy(true)
    const formElement = event.currentTarget
    const payload = {
      ...credentials,
      amount: balance.amount,
      externalReference: form.externalReference.trim(),
      file: form.file,
    }
    submissionAttempt.current = getSubmissionAttempt(submissionAttempt.current, payload)
    try {
      const submission = await submitPaymentProof({
        ...payload,
        idempotencyKey: submissionAttempt.current.key,
      })
      setSubmittedId(submission.id)
      setMessage('Proof submitted for staff review. It is not approved yet.')
      setForm((current) => ({ ...current, externalReference: '', file: null, fileBalance: null }))
      submissionAttempt.current = null
      formElement.reset()
      try {
        await refresh()
      } catch (error) {
        setErrors({
          form: publicErrorMessage(
            error,
            'Proof was submitted, but the latest status could not be loaded. Refresh before uploading again.',
          ),
        })
      }
    } catch (error) {
      setErrors({
        ...(error?.fieldErrors ?? {}),
        form: publicErrorMessage(error, 'Proof could not be submitted.'),
      })
      if (error?.status === 409) {
        setNeedsRefresh(true)
        try {
          await refresh()
          setNeedsRefresh(false)
        } catch {
          setErrors((current) => ({
            ...current,
            form: 'Payment details changed and the latest balance could not be loaded. Refresh this booking before trying again.',
          }))
        }
      }
    } finally {
      submissionInFlight.current = false
      setBusy(false)
    }
  }

  return (
    <section className="min-w-0 rounded-[20px] border border-ink/10 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="m-0 font-body text-xl font-medium text-ink">Payments</h2>
          {paidInFull ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan/10 px-2.5 py-1 text-xs font-semibold text-cyan">
              <svg
                aria-hidden="true"
                className="size-3.5"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="m4 10 4 4 8-8" />
              </svg>
              Paid in full
            </span>
          ) : null}
        </div>
        <button
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-2 text-xs font-semibold text-ink/65 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:outline-2 focus-visible:outline-cyan disabled:opacity-50"
          type="button"
          aria-label="Refresh payment status"
          disabled={busy}
          onClick={refreshStatus}
        >
          <svg
            aria-hidden="true"
            className="size-4"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M16 6a7 7 0 1 0 .8 6M16 2v4h-4" />
          </svg>
          {busy ? 'Updating…' : 'Refresh'}
        </button>
      </div>
      {paidInFull && (
        <p className="mt-3 text-sm text-ink/65">
          Your booking is fully paid. No payment is needed.
        </p>
      )}
      {!balance.disabled ? (
        <div className="mt-4 rounded-xl border border-cyan/15 bg-cyan/[.04] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-ink/70">Remaining balance</p>
            <p className="text-xl font-semibold tabular-nums text-ocean">
              {formatMoney(balance.amount)}
            </p>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-ink/65">
            Already transferred? Upload your receipt for staff verification. You can also settle at
            the front desk before check-in.
          </p>
        </div>
      ) : null}
      {!disabled ? (
        <details id="manage-payment-entry" className="mt-4">
          <summary className="ui-button ui-button-secondary w-fit list-none gap-2 [&::-webkit-details-marker]:hidden">
            <svg
              aria-hidden="true"
              className="size-4"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M10 13V3m-4 4 4-4 4 4M4 12v5h12v-5" />
            </svg>
            Upload payment receipt
          </summary>
          <form className="mt-5 grid items-start gap-5" onSubmit={submit}>
            <PaymentAccountInstructions compact />
            <fieldset
              className="grid min-w-0 content-start gap-4 rounded-xl border border-ink/10 bg-sand-soft/20 p-4 sm:p-5"
              disabled={busy}
            >
              <legend className="sr-only">Submit your payment receipt</legend>
              <div>
                <p className="ui-label">Remaining balance to pay</p>
                <p className="mt-1 text-xl font-semibold text-ink" aria-live="polite">
                  {formatMoney(balance.amount)}
                </p>
                <p className="mt-1 text-sm text-ink/65">
                  Online proof must cover this exact amount.
                </p>
                <ErrorText errors={errors} path="amount" />
              </div>
              <label className="ui-label">
                Transaction reference (required)
                <input
                  className="ui-field mt-1"
                  maxLength="150"
                  required
                  aria-invalid={Boolean(errors.externalReference)}
                  value={form.externalReference}
                  onChange={(event) => {
                    setForm({ ...form, externalReference: event.target.value })
                  }}
                />
                <ErrorText errors={errors} path="externalReference" />
              </label>
              <div>
                <ReceiptImageUpload
                  file={form.file}
                  invalid={Boolean(errors.file) || staleProof}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      file: event.target.files?.[0] ?? null,
                      fileBalance: balance.amount,
                    })
                  }
                />
                <ErrorText errors={errors} path="file" />
                {staleProof && (
                  <p className="ui-field-error" role="alert">
                    The balance changed. Select a receipt for the current balance.
                  </p>
                )}
              </div>
              <p className="text-xs leading-[1.5] text-ink/55">
                Collected only to verify this reservation payment. Maximum 5 MB.
              </p>
              <button className="ui-button ui-button-primary" disabled={busy || staleProof}>
                {busy ? 'Uploading…' : 'Submit for review'}
              </button>
            </fieldset>
          </form>
        </details>
      ) : !paidInFull || needsRefresh || awaitingRefresh ? (
        <p className="mt-3 text-sm leading-relaxed text-ink/65">
          {needsRefresh
            ? 'Refresh this booking before submitting another proof.'
            : awaitingRefresh
              ? 'Proof submitted. Refresh to load its review status before uploading again.'
              : !credentials?.email
                ? 'Contact the resort to settle this booking; online proof requires a contact email.'
                : balance.message}
        </p>
      ) : null}
      {errors.form ? (
        <p className="ui-field-error mt-3" role="alert">
          {errors.form}
        </p>
      ) : null}
      {message ? (
        <p className="mt-3 rounded-lg bg-cyan/10 p-3 text-sm text-ink" role="status">
          {message}
        </p>
      ) : null}

      {submissions.length ? (
        <div className="mt-4 border-t border-ink/10 pt-4">
          <h3 className="text-xs font-medium text-ink/55">Payment receipts</h3>
          <ul className="mt-1 divide-y divide-ink/10">
            {submissions.map((item) => (
              <li className="py-3 text-sm last:pb-0" key={item.id}>
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                  <div className="min-w-0">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${item.status === 'APPROVED' ? 'bg-cyan/10 text-cyan' : item.status === 'REJECTED' ? 'bg-red-50 text-red-700' : 'bg-ink/5 text-ink/70'}`}
                    >
                      {{
                        APPROVED: 'Approved',
                        PENDING: 'Under review',
                        REJECTED: 'Not approved',
                        SUPERSEDED: 'Replaced',
                      }[item.status] ?? item.status}
                    </span>
                    <p className="mt-1.5 text-xs text-ink/55">
                      {formatManilaDateTime(item.submittedAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold tabular-nums text-ink">
                      {formatMoney(item.amount)}
                    </p>
                    {item.proof?.url ? (
                      <a
                        className="mt-1 inline-flex min-h-11 items-center gap-1 text-xs font-medium text-cyan underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-cyan"
                        href={item.proof.url}
                        target="_blank"
                        rel="noreferrer"
                        title={`Available until ${formatManilaDateTime(item.proof.expiresAt)}`}
                      >
                        View receipt <span aria-hidden="true">↗</span>
                      </a>
                    ) : null}
                  </div>
                </div>
                {item.status === 'REJECTED' && item.rejectionReason ? (
                  <p className="ui-field-error mt-2">{item.rejectionReason}</p>
                ) : null}
                {item.status === 'SUPERSEDED' ? (
                  <p className="mt-2 text-xs text-ink/60">Replaced by a newer receipt.</p>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : !paidInFull ? (
        <p className="mt-4 text-xs text-ink/55">
          Your submitted receipts and their review status will appear here.
        </p>
      ) : null}
      {hasRefund ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 pt-4 text-sm">
          <span className="text-ink/65">Refund paid</span>
          <strong className="font-semibold tabular-nums text-ink">{formatMoney(refundPaid)}</strong>
        </div>
      ) : null}
    </section>
  )
}

export function OccupantsPanel({ credentials, reservation, registration, refresh }) {
  const todayISODate = useTodayISODate()
  const saveInFlight = useRef(false)
  const initialGuests = registration.occupants.map((guest) => ({
    firstName: guest.firstName,
    lastName: guest.lastName,
    category: guest.category,
    dateOfBirth: guest.dateOfBirth || '',
    email: guest.email || '',
    phone: guest.phone || '',
  }))
  const [guests, setGuests] = useState(initialGuests)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const disabled = reservation.status !== 'CONFIRMED' || !credentials?.email
  const update = (index, key, value) => {
    setGuests((current) =>
      current.map((guest, guestIndex) =>
        guestIndex === index ? { ...guest, [key]: value } : guest,
      ),
    )
    setErrors((current) => {
      const next = { ...current }
      delete next[`occupants.${index}.${key}`]
      return next
    })
  }

  const save = async () => {
    if (disabled || saveInFlight.current) return
    const dateErrors = Object.fromEntries(
      guests.flatMap((guest, index) =>
        guest.dateOfBirth &&
        (!isValidISODate(guest.dateOfBirth) || guest.dateOfBirth > getTodayISODate())
          ? [
              [
                `occupants.${index}.dateOfBirth`,
                'Date of birth cannot be invalid or in the future.',
              ],
            ]
          : [],
      ),
    )
    if (Object.keys(dateErrors).length) return setErrors(dateErrors)
    saveInFlight.current = true
    setErrors({})
    setMessage('')
    setBusy(true)
    const occupants = guests.map((guest) => ({
      firstName: guest.firstName.trim(),
      lastName: guest.lastName.trim(),
      category: guest.category,
      ...(guest.dateOfBirth ? { dateOfBirth: guest.dateOfBirth } : {}),
      ...(guest.email ? { email: guest.email.trim() } : {}),
      ...(guest.phone ? { phone: guest.phone.trim() } : {}),
    }))
    try {
      await replaceOccupants({ ...credentials, occupants })
      setMessage('Guest list saved.')
      await refresh()
    } catch (error) {
      setErrors({
        ...(error?.fieldErrors ?? {}),
        form: publicErrorMessage(error, 'Guest information could not be saved.'),
      })
    } finally {
      saveInFlight.current = false
      setBusy(false)
    }
  }

  return (
    <section className="min-w-0 rounded-[20px] border border-ink/10 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-body text-xl font-medium text-ink">Guest information</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-ink/60">
            {registration.registeredCount} of {registration.expectedCount} guests registered
          </p>
        </div>
        {!disabled && guests.length < reservation.stay.guestCount ? (
          <button
            className="ui-button ui-button-secondary"
            type="button"
            onClick={() => setGuests([...guests, newGuest()])}
          >
            Add guest
          </button>
        ) : null}
      </div>
      {registration.expectedCount > 0 && (
        <div
          className="mt-4 h-1.5 overflow-hidden rounded-full bg-ink/5"
          role="progressbar"
          aria-label="Guest registration"
          aria-valuemin={0}
          aria-valuemax={registration.expectedCount}
          aria-valuenow={Math.min(registration.registeredCount, registration.expectedCount)}
        >
          <div
            className="h-full rounded-full bg-cyan"
            style={{
              width: `${Math.min(100, Math.max(0, (registration.registeredCount / registration.expectedCount) * 100))}%`,
            }}
          />
        </div>
      )}
      {disabled ? (
        <p className="mt-4 text-[13px] leading-relaxed text-ink/65">
          Guest details are read-only for this booking. Contact the resort for corrections.
        </p>
      ) : null}
      <div className={guests.length ? 'mt-5 grid gap-4' : ''}>
        {guests.map((guest, index) => (
          <fieldset className="rounded-xl border border-ink/10 p-4" key={index} disabled={disabled}>
            <legend className="px-1 text-sm font-semibold text-ink">Guest {index + 1}</legend>
            <div className="grid grid-cols-2 gap-3 max-[620px]:grid-cols-1">
              {['firstName', 'lastName'].map((key) => (
                <label className="ui-label" key={key}>
                  {key === 'firstName' ? 'First name' : 'Last name'}
                  <input
                    className="ui-field mt-1"
                    value={guest[key]}
                    onChange={(event) => update(index, key, event.target.value)}
                  />
                  <ErrorText errors={errors} path={`occupants.${index}.${key}`} />
                </label>
              ))}
              <label className="ui-label">
                Category
                <select
                  className="ui-field mt-1"
                  value={guest.category}
                  onChange={(event) => update(index, 'category', event.target.value)}
                >
                  <option value="ADULT">Adult</option>
                  <option value="MINOR">Minor</option>
                </select>
              </label>
              <label className="ui-label">
                Date of birth <span className="font-normal text-ink/45">(optional)</span>
                <input
                  className="ui-field mt-1"
                  type="date"
                  max={todayISODate}
                  aria-invalid={Boolean(errors[`occupants.${index}.dateOfBirth`])}
                  value={guest.dateOfBirth}
                  onChange={(event) => update(index, 'dateOfBirth', event.target.value)}
                />
                <ErrorText errors={errors} path={`occupants.${index}.dateOfBirth`} />
              </label>
              <label className="ui-label">
                Email <span className="font-normal text-ink/45">(optional)</span>
                <input
                  className="ui-field mt-1"
                  type="email"
                  value={guest.email}
                  onChange={(event) => update(index, 'email', event.target.value)}
                />
              </label>
              <label className="ui-label">
                Phone <span className="font-normal text-ink/45">(optional)</span>
                <input
                  className="ui-field mt-1"
                  type="tel"
                  value={guest.phone}
                  onChange={(event) => update(index, 'phone', event.target.value)}
                />
              </label>
            </div>
            {!disabled ? (
              <button
                className="mt-3 text-xs font-semibold text-red-700"
                type="button"
                onClick={() => setGuests(guests.filter((_, guestIndex) => guestIndex !== index))}
              >
                Remove guest
              </button>
            ) : null}
          </fieldset>
        ))}
      </div>
      {!guests.length && !disabled ? (
        <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/60">
          Who’s joining your stay? Add each guest’s details before arrival for a smoother check-in.
        </p>
      ) : null}
      {errors.form ? <p className="ui-field-error mt-3">{errors.form}</p> : null}
      {message ? (
        <p className="mt-3 rounded-lg bg-cyan/10 p-3 text-sm" role="status">
          {message}
        </p>
      ) : null}
      {!disabled && (guests.length > 0 || initialGuests.length > 0) ? (
        <button
          className="ui-button ui-button-primary mt-4"
          type="button"
          onClick={save}
          disabled={busy || guests.length > reservation.stay.guestCount}
        >
          {busy ? 'Saving…' : 'Save complete guest list'}
        </button>
      ) : null}
    </section>
  )
}

export default function ManageBookingPage() {
  const location = useLocation()
  const isChangePage = location.pathname === '/manage-booking/change'
  const navigate = useNavigate()
  const [emailReference] = useState(() => getEmailBookingReference(location.hash))
  const initial = emailReference
    ? { bookingReference: emailReference }
    : (location.state?.credentials ?? { bookingReference: '' })
  const [credentials, setCredentials] = useState(initial)
  const [activeCredentials, setActiveCredentials] = useState(null)
  const [reservation, setReservation] = useState(null)
  const [paymentRequest, setPaymentRequest] = useState(null)
  const [registration, setRegistration] = useState(null)
  const [registrationRevision, setRegistrationRevision] = useState(0)
  const [changeWorkspace, setChangeWorkspace] = useState(null)
  const registrationSnapshot = useRef(null)
  const [submissions, setSubmissions] = useState([])
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [managementSession, setManagementSession] = useState(null)
  const [changeRecords, setChangeRecords] = useState(null)
  const [bookingRevision, setBookingRevision] = useState(0)
  const [uncertainKind, setUncertainKind] = useState(null)
  const updateManagementSession = useCallback((value) => {
    setManagementSession(value)
    setChangeRecords(null)
  }, [])
  const clearManagement = useCallback(
    () => updateManagementSession(null),
    [updateManagementSession],
  )
  const lookupSequence = useRef(0)
  const activeReference = useRef(null)
  const hasManagementTools = reservation?.status === 'CONFIRMED'
  const paymentAction = reservation ? getBalancePaymentState(reservation, submissions) : null
  const canPayBalance = Boolean(
    paymentAction && !paymentAction.disabled && activeCredentials?.email,
  )

  const refresh = useCallback(
    async (nextCredentials = activeCredentials, sequence = lookupSequence.current) => {
      if (!nextCredentials || nextCredentials.bookingReference !== activeReference.current) return
      const [nextReservation, nextRegistration, proofResult] = await Promise.all([
        lookupReservation(nextCredentials),
        lookupOccupants(nextCredentials),
        lookupPaymentSubmissions(nextCredentials),
      ])
      if (sequence !== lookupSequence.current) return
      setReservation(nextReservation)
      setBookingRevision((value) => value + 1)
      setChangeRecords(null)
      setManagementSession((current) =>
        current &&
        current.bookingReference === nextReservation.bookingReference &&
        current.contactEmail === nextReservation.contact?.email?.trim().toLowerCase() &&
        nextReservation.status === 'CONFIRMED'
          ? current
          : null,
      )
      if (JSON.stringify(registrationSnapshot.current) !== JSON.stringify(nextRegistration)) {
        registrationSnapshot.current = nextRegistration
        setRegistrationRevision((revision) => revision + 1)
      }
      setRegistration(nextRegistration)
      setSubmissions(proofResult.submissions)
      setActiveCredentials({ ...nextCredentials, email: nextReservation.contact.email })
    },
    [activeCredentials],
  )

  const lookup = async (event) => {
    event?.preventDefault()
    setError('')
    setFieldErrors({})
    setLoading(true)
    setManagementSession(null)
    setChangeRecords(null)
    setUncertainKind(null)
    const sequence = ++lookupSequence.current
    const normalized = {
      bookingReference: credentials.bookingReference.trim().toUpperCase(),
    }
    activeReference.current = normalized.bookingReference
    registrationSnapshot.current = null
    const referenceKind = getBookingReferenceKind(normalized.bookingReference)
    if (!referenceKind) {
      setFieldErrors({ bookingReference: 'Enter a valid MUNI- or PAYREQ- reference.' })
      setReservation(null)
      setPaymentRequest(null)
      setRegistration(null)
      setSubmissions([])
      setActiveCredentials(null)
      setLoading(false)
      return
    }
    try {
      if (referenceKind === 'request') {
        const nextPaymentRequest = await lookupBookingPaymentRequest({
          reference: normalized.bookingReference,
        })
        if (sequence !== lookupSequence.current) return
        setPaymentRequest(nextPaymentRequest)
        setReservation(null)
        setRegistration(null)
        setSubmissions([])
        setActiveCredentials(null)
      } else {
        await refresh(normalized, sequence)
        if (sequence !== lookupSequence.current) return
        setPaymentRequest(null)
      }
    } catch (requestError) {
      if (sequence !== lookupSequence.current) return
      setReservation(null)
      setPaymentRequest(null)
      setRegistration(null)
      setSubmissions([])
      setActiveCredentials(null)
      setFieldErrors({
        ...requestError?.fieldErrors,
        bookingReference:
          requestError?.fieldErrors?.bookingReference ?? requestError?.fieldErrors?.reference,
      })
      setError(publicErrorMessage(requestError, 'The booking could not be loaded.'))
    } finally {
      if (sequence === lookupSequence.current) setLoading(false)
    }
  }

  useEffect(() => {
    if (!emailReference && initial.bookingReference) {
      const timer = window.setTimeout(() => void lookup(), 0)
      return () => window.clearTimeout(timer)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (new URLSearchParams(location.hash.slice(1)).has('reference')) {
      navigate(
        { pathname: location.pathname, search: location.search, hash: '' },
        { replace: true, state: location.state },
      )
    }
  }, [location.hash, location.pathname, location.search, location.state, navigate])

  // A direct visit/refresh has no in-memory verification. Return to secure lookup.
  useEffect(() => {
    if (isChangePage && !reservation && !loading) navigate('/manage-booking', { replace: true })
  }, [isChangePage, reservation, loading, navigate])

  return (
    <div
      className={`inner-page-shell flex flex-col bg-[#fafbfc]${paymentRequest || (reservation && registration) ? ' payment-request-document-page' : ''}`}
      id="top"
    >
      <BookingPageHeader
        detailsTo={isChangePage ? '/manage-booking' : '/'}
        detailsLabel={isChangePage ? 'Back to booking' : 'Resort home'}
        compactDetailsLabel={isChangePage ? 'Booking' : 'Home'}
      />
      <main
        hidden={isChangePage}
        className="inner-page-container w-full max-w-[1100px] flex-1 pt-[104px] pb-12 max-[900px]:pt-[90px] max-[900px]:pb-8"
      >
        <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="m-0 font-body text-[26px] leading-tight font-medium tracking-[-.025em] text-ink max-[560px]:text-[23px]">
              Manage your booking
            </h1>
            <p className="mt-2 text-sm text-ink/60">
              Review your stay, payments and guest details in one place.
            </p>
          </div>
          {reservation && activeCredentials && (
            <button
              type="button"
              className="ui-button ui-button-secondary"
              disabled={loading}
              onClick={async () => {
                setLoading(true)
                setError('')
                try {
                  await refresh()
                } catch (failure) {
                  setError(publicErrorMessage(failure, 'The booking could not be refreshed.'))
                } finally {
                  setLoading(false)
                }
              }}
            >
              {loading ? 'Refreshing…' : 'Refresh booking'}
            </button>
          )}
        </header>
        <div>
          <details
            open={!reservation && !paymentRequest}
            className="mb-5 rounded-[20px] border border-ink/10 bg-white p-5 sm:p-6"
          >
            <summary
              className={
                reservation || paymentRequest
                  ? 'cursor-pointer text-sm font-medium text-ocean focus-visible:outline-2 focus-visible:outline-cyan'
                  : 'sr-only'
              }
            >
              Look up another booking
            </summary>
            <div className={reservation || paymentRequest ? 'mt-4' : ''}>
              {!reservation && !paymentRequest ? (
                <p className="mb-5 text-sm leading-relaxed text-ink/65">
                  Check your booking or payment request using your reference.
                </p>
              ) : null}
              <form
                className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 max-[640px]:grid-cols-1"
                onSubmit={lookup}
              >
                <label className="ui-label">
                  Booking or payment-request reference
                  <input
                    className="ui-field mt-2 uppercase"
                    placeholder="Enter your reference"
                    aria-invalid={Boolean(fieldErrors.bookingReference)}
                    required
                    autoComplete="off"
                    value={credentials.bookingReference}
                    onChange={(event) =>
                      setCredentials({ ...credentials, bookingReference: event.target.value })
                    }
                  />
                  <ErrorText errors={fieldErrors} path="bookingReference" />
                </label>
                <button className="ui-button ui-button-primary" disabled={loading}>
                  {loading ? 'Looking up…' : 'View status'}
                </button>
              </form>
            </div>
          </details>
          {error ? (
            <p className="ui-field-error mt-3" role="alert">
              {error}
            </p>
          ) : null}
          {!loading && paymentRequest ? (
            <div className="mt-5 grid gap-5">
              <PaymentRequestSummary request={paymentRequest} />
              {paymentRequest.status === 'APPROVED' &&
              getApprovedBookingReference(paymentRequest) ? (
                <button
                  className="ui-button ui-button-primary justify-self-start"
                  type="button"
                  disabled={loading}
                  onClick={async () => {
                    const approvedCredentials = {
                      bookingReference: getApprovedBookingReference(paymentRequest),
                    }
                    const sequence = ++lookupSequence.current
                    activeReference.current = approvedCredentials.bookingReference
                    setCredentials(approvedCredentials)
                    setLoading(true)
                    setError('')
                    try {
                      await refresh(approvedCredentials, sequence)
                      if (sequence === lookupSequence.current) setPaymentRequest(null)
                    } catch (requestError) {
                      if (sequence !== lookupSequence.current) return
                      setError(
                        publicErrorMessage(
                          requestError,
                          'The confirmed booking could not be loaded.',
                        ),
                      )
                    } finally {
                      if (sequence === lookupSequence.current) setLoading(false)
                    }
                  }}
                >
                  View confirmed booking and guest details
                </button>
              ) : null}
            </div>
          ) : null}
          {reservation && registration ? (
            <div className="mt-5 grid gap-5">
              <ManageBookingOverview
                reservation={reservation}
                canPay={canPayBalance}
                needsGuestDetails={
                  reservation.status === 'CONFIRMED' &&
                  registration.registeredCount < registration.expectedCount
                }
                onPayment={() => {
                  const entry = document.getElementById('manage-payment-entry')
                  if (entry && canPayBalance) entry.open = true
                  document
                    .getElementById('manage-payments')
                    ?.scrollIntoView({ block: 'start', behavior: 'auto' })
                }}
                onGuests={() =>
                  document
                    .getElementById('manage-guests')
                    ?.scrollIntoView({ block: 'start', behavior: 'auto' })
                }
              />
              <div
                className={`grid items-start gap-4 ${hasManagementTools ? 'lg:grid-cols-[minmax(0,1fr)_344px]' : ''}`}
              >
                <div className="grid min-w-0 gap-4">
                  <div id="manage-payments" className="min-w-0 scroll-mt-[88px]">
                    <PaymentProofPanel
                      key={reservation.bookingReference}
                      credentials={activeCredentials}
                      reservation={reservation}
                      submissions={submissions}
                      refresh={refresh}
                    />
                  </div>
                  <div id="manage-guests" className="min-w-0 scroll-mt-[88px]">
                    <OccupantsPanel
                      key={`${reservation.bookingReference}-${registrationRevision}`}
                      credentials={activeCredentials}
                      reservation={reservation}
                      registration={registration}
                      refresh={refresh}
                    />
                  </div>
                </div>
                {hasManagementTools ? (
                  <aside
                    className="min-w-0 lg:sticky lg:top-[88px]"
                    aria-label="Booking management tools"
                  >
                    {reservation.status === 'CONFIRMED' ? (
                      <BookingAccessPanel
                        key={`${reservation.bookingReference}-${reservation.contact?.email ?? ''}`}
                        bookingReference={reservation.bookingReference}
                        contactEmail={reservation.contact?.email}
                        reservation={reservation}
                        workspaceTarget={changeWorkspace}
                        refresh={refresh}
                        session={managementSession}
                        setSession={updateManagementSession}
                        uncertainKind={uncertainKind}
                        onUncertainChange={setUncertainKind}
                      />
                    ) : null}
                  </aside>
                ) : null}
              </div>
              <BookingRequestHistory
                key={`${reservation.bookingReference}-${managementSession?.managementToken ?? 'unverified'}`}
                session={managementSession}
                reservation={reservation}
                revision={bookingRevision}
                refresh={refresh}
                onUnauthorized={clearManagement}
                onRecords={setChangeRecords}
                uncertainKind={uncertainKind}
                onUncertainChange={setUncertainKind}
              />
            </div>
          ) : null}
          {paymentRequest || (reservation && registration) ? (
            <div className="mt-5 flex items-center justify-start gap-3">
              {!loading && paymentRequest?.status === 'REJECTED' ? (
                <Link className="ui-button ui-button-secondary" to="/packages">
                  Start a new request
                </Link>
              ) : null}
              <button
                type="button"
                className="ui-button ui-button-secondary"
                disabled={loading || Boolean(error)}
                onClick={() => window.print()}
              >
                Print or save
              </button>
            </div>
          ) : null}
        </div>
      </main>
      <main
        hidden={!isChangePage}
        className="inner-page-container w-full max-w-[1100px] flex-1 pt-[104px] pb-12 max-[900px]:pt-[90px] max-[900px]:pb-8"
      >
        <div id="booking-change-workspace" ref={setChangeWorkspace} />
      </main>
      <LandingFooter />
      {paymentRequest ? <PaymentRequestReceipt request={paymentRequest} /> : null}
      {reservation && registration ? (
        <BookingReceipt
          reservation={reservation}
          registration={registration}
          submissions={submissions}
          changeRecords={
            managementSession &&
            changeRecords?.token === managementSession.managementToken &&
            changeRecords.revision === bookingRevision
              ? changeRecords.records
              : null
          }
        />
      ) : null}
    </div>
  )
}
