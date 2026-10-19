import useTodayISODate from '../../features/offers/hooks/useTodayISODate'
import { getTodayISODate, isValidISODate } from '../../features/offers/utils/availability'
import { LandingFooter } from '../../components/landing'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import InnerPageHeader from '../../components/shared/layout/InnerPageHeader'
import { publicErrorMessage } from '../../api/client'
import {
  getApprovedBookingReference,
  lookupBookingPaymentRequest,
} from '../../api/booking-payment-requests'
import { lookupReservation } from '../../api/reservations'
import { lookupOccupants, replaceOccupants } from '../../api/occupants'
import { lookupPaymentSubmissions, submitPaymentProof } from '../../api/payment-submissions'
import ReservationSummary from '../../features/booking/ReservationSummary'
import PaymentRequestReceipt from '../../features/booking/PaymentRequestReceipt'
import BookingReceipt from '../../features/booking/BookingReceipt'
import PaymentRequestSummary from '../../features/booking/PaymentRequestSummary'
import PaymentAccountInstructions from '../../components/booking/PaymentAccountInstructions'
import { getBookingReferenceKind } from '../../features/booking/reference'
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
      <h2 className="font-body text-xl font-medium text-ink">Payment proof</h2>
      <p className="mt-2 text-[13px] leading-relaxed text-ink/60">
        Pay the entire outstanding balance online and upload your receipt for staff review. You can
        also settle at the front desk before check-in.
      </p>
      {!disabled ? (
        <form className="mt-5 grid gap-4" onSubmit={submit}>
          <PaymentAccountInstructions />
          <fieldset className="min-w-0 grid gap-4 border-0 p-0" disabled={busy}>
            <div>
              <p className="ui-label">Remaining balance to pay</p>
              <p className="mt-1 text-xl font-semibold text-ink" aria-live="polite">
                {formatMoney(balance.amount)}
              </p>
              <p className="mt-1 text-sm text-ink/65">Online proof must cover this exact amount.</p>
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
            <label className="ui-label">
              Receipt image
              <input
                className="ui-field mt-1 file:mr-3"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                required
                aria-invalid={Boolean(errors.file) || staleProof}
                onChange={(event) => {
                  setForm({
                    ...form,
                    file: event.target.files?.[0] ?? null,
                    fileBalance: balance.amount,
                  })
                }}
              />
              <ErrorText errors={errors} path="file" />
              {staleProof ? (
                <p className="ui-field-error" role="alert">
                  The balance changed. Select a receipt for the current balance.
                </p>
              ) : null}
            </label>
            <p className="text-xs leading-[1.5] text-ink/55">
              Collected only to verify this reservation payment. Maximum 5 MB.
            </p>
            <button className="ui-button ui-button-primary" disabled={busy || staleProof}>
              {busy ? 'Uploading…' : 'Submit for review'}
            </button>
          </fieldset>
        </form>
      ) : (
        <p className="mt-4 rounded-lg bg-ink/5 p-3 text-sm text-ink/65">
          {needsRefresh
            ? 'Refresh this booking before submitting another proof.'
            : awaitingRefresh
              ? 'Proof submitted. Refresh to load its review status before uploading again.'
              : !credentials?.email
                ? 'Contact the resort to settle this booking; online proof requires a contact email.'
                : balance.message}
        </p>
      )}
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
      <button
        className="ui-button ui-button-secondary mt-4"
        type="button"
        disabled={busy}
        onClick={refreshStatus}
      >
        {busy ? 'Updating…' : 'Refresh payment status'}
      </button>
      <div className="mt-6 border-t border-ink/10 pt-5">
        <h3 className="font-semibold text-ink">Submission status</h3>
        {submissions.length ? (
          <ul className="mt-3 grid gap-3">
            {submissions.map((item) => (
              <li className="rounded-xl border border-ink/10 p-3 text-sm" key={item.id}>
                <div className="flex justify-between gap-3">
                  <strong className="text-ink">{item.status}</strong>
                  <span>{formatMoney(item.amount)}</span>
                </div>
                <p className="mt-1 text-ink/55">
                  Submitted {formatManilaDateTime(item.submittedAt)}
                </p>
                {item.status === 'REJECTED' && item.rejectionReason ? (
                  <p className="ui-field-error mt-2">{item.rejectionReason}</p>
                ) : null}
                {item.status === 'SUPERSEDED' ? (
                  <p className="mt-2 text-ink/65">This proof was replaced by a newer submission.</p>
                ) : null}
                {item.proof?.url ? (
                  <a
                    className="mt-2 inline-block text-cyan"
                    href={item.proof.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View proof until {formatManilaDateTime(item.proof.expiresAt)}
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-ink/55">No proofs submitted yet.</p>
        )}
      </div>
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
      {disabled ? (
        <p className="mt-4 text-[13px] leading-relaxed text-ink/65">
          Guest details are read-only for this booking. Contact the resort for corrections.
        </p>
      ) : null}
      <div className="mt-5 grid gap-4">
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
      {!guests.length ? (
        <p className="mt-4 rounded-lg bg-ink/5 p-3 text-sm text-ink/55">
          No guests registered yet.
        </p>
      ) : null}
      <p className="mt-4 text-xs leading-[1.5] text-ink/55">
        Guest details are used for resort registration and stay preparation. Saving replaces the
        complete previous list.
      </p>
      {errors.form ? <p className="ui-field-error mt-3">{errors.form}</p> : null}
      {message ? (
        <p className="mt-3 rounded-lg bg-cyan/10 p-3 text-sm" role="status">
          {message}
        </p>
      ) : null}
      {!disabled ? (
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
  const initial = location.state?.credentials ?? { bookingReference: '' }
  const [credentials, setCredentials] = useState(initial)
  const [activeCredentials, setActiveCredentials] = useState(null)
  const [reservation, setReservation] = useState(null)
  const [paymentRequest, setPaymentRequest] = useState(null)
  const [registration, setRegistration] = useState(null)
  const [registrationRevision, setRegistrationRevision] = useState(0)
  const registrationSnapshot = useRef(null)
  const [submissions, setSubmissions] = useState([])
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const lookupSequence = useRef(0)
  const activeReference = useRef(null)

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
    if (initial.bookingReference) lookup()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      className={`inner-page-shell flex flex-col bg-[#fafbfc]${paymentRequest || (reservation && registration) ? ' payment-request-document-page' : ''}`}
      id="top"
    >
      <InnerPageHeader contentClassName="justify-between">
        <Link to="/packages" className="ui-button ui-button-secondary min-h-9">
          Packages
        </Link>
      </InnerPageHeader>
      <main className="inner-page-container flex-1 pt-28 pb-16 max-[860px]:pt-24">
        <div className="mx-auto max-w-[1040px]">
          <header className="mb-5">
            <h1 className="m-0 font-body text-[clamp(26px,3.5vw,36px)] leading-tight font-medium tracking-tight text-ink">
              Manage your booking
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink/65">
              Check your booking or payment request using your reference.
            </p>
          </header>
          <form
            className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 rounded-[20px] border border-ink/10 bg-white p-5 sm:p-6 max-[640px]:grid-cols-1"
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
              {paymentRequest.status === 'REJECTED' ? (
                <Link className="ui-button ui-button-secondary justify-self-start" to="/packages">
                  Start a new request
                </Link>
              ) : null}
            </div>
          ) : null}
          {!loading && reservation && registration ? (
            <div className="mt-5 grid gap-5">
              <ReservationSummary reservation={reservation} />
              <div className="grid grid-cols-2 items-start gap-5 max-[1000px]:grid-cols-1">
                <PaymentProofPanel
                  key={reservation.bookingReference}
                  credentials={activeCredentials}
                  reservation={reservation}
                  submissions={submissions}
                  refresh={refresh}
                />
                <OccupantsPanel
                  key={`${reservation.bookingReference}-${registrationRevision}`}
                  credentials={activeCredentials}
                  reservation={reservation}
                  registration={registration}
                  refresh={refresh}
                />
              </div>
            </div>
          ) : null}
          {paymentRequest || (reservation && registration) ? (
            <div className="mt-5 flex justify-start">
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
      <LandingFooter />
      {paymentRequest ? <PaymentRequestReceipt request={paymentRequest} /> : null}
      {reservation && registration ? (
        <BookingReceipt
          reservation={reservation}
          registration={registration}
          submissions={submissions}
        />
      ) : null}
    </div>
  )
}
