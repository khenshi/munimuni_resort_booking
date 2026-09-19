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
import PaymentRequestSummary from '../../features/booking/PaymentRequestSummary'
import { formatManilaDateTime } from '../../features/booking/format'

const terminalStatuses = new Set(['REJECTED', 'CANCELLED', 'EXPIRED'])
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

function PaymentProofPanel({ credentials, reservation, submissions, refresh }) {
  const [form, setForm] = useState({
    amount: reservation.deposit?.requiredAmount ?? reservation.paymentSummary?.balanceDue ?? '',
    method: 'E_WALLET',
    externalReference: '',
    file: null,
  })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const idempotencyKey = useRef(null)
  const disabled = terminalStatuses.has(reservation.status) || reservation.deposit?.satisfied

  const submit = async (event) => {
    event.preventDefault()
    setErrors({})
    setMessage('')
    if (!form.file) return setErrors({ file: 'Choose a payment-proof image.' })
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(form.file.type)) {
      return setErrors({ file: 'Use a JPEG, PNG, or WebP image.' })
    }
    if (form.file.size > 5 * 1024 * 1024) {
      return setErrors({ file: 'The image must be 5 MB or smaller.' })
    }
    setBusy(true)
    const formElement = event.currentTarget
    idempotencyKey.current ||= crypto.randomUUID()
    try {
      await submitPaymentProof({
        ...credentials,
        amount: form.amount,
        method: form.method,
        externalReference: form.externalReference || null,
        idempotencyKey: idempotencyKey.current,
        file: form.file,
      })
      setMessage('Proof submitted for staff review. It is not approved yet.')
      setForm((current) => ({ ...current, externalReference: '', file: null }))
      idempotencyKey.current = null
      formElement.reset()
      await refresh()
    } catch (error) {
      setErrors({
        ...(error?.fieldErrors ?? {}),
        form: publicErrorMessage(error, 'Proof could not be submitted.'),
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="ui-surface p-5 max-[560px]:p-4">
      <h2 className="font-display text-2xl text-ink">Payment proof</h2>
      <p className="mt-1 text-sm text-ink/60">
        Upload a receipt after paying externally. Resort staff verifies it manually.
      </p>
      {!disabled ? (
        <form className="mt-5 grid gap-4" onSubmit={submit}>
          <label className="ui-label">
            Amount paid
            <input
              className="ui-field mt-1"
              inputMode="decimal"
              value={form.amount}
              onChange={(event) => {
                idempotencyKey.current = null
                setForm({ ...form, amount: event.target.value })
              }}
            />
            <ErrorText errors={errors} path="amount" />
          </label>
          <label className="ui-label">
            Payment method
            <select
              className="ui-field mt-1"
              value={form.method}
              onChange={(event) => {
                idempotencyKey.current = null
                setForm({ ...form, method: event.target.value })
              }}
            >
              <option value="E_WALLET">E-wallet</option>
              <option value="BANK_TRANSFER">Bank transfer</option>
            </select>
            <ErrorText errors={errors} path="method" />
          </label>
          <label className="ui-label">
            Transaction reference <span className="font-normal text-ink/45">(optional)</span>
            <input
              className="ui-field mt-1"
              maxLength="150"
              value={form.externalReference}
              onChange={(event) => {
                idempotencyKey.current = null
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
              onChange={(event) => {
                idempotencyKey.current = null
                setForm({ ...form, file: event.target.files?.[0] ?? null })
              }}
            />
            <ErrorText errors={errors} path="file" />
          </label>
          <p className="text-xs leading-[1.5] text-ink/55">
            Collected only to verify this reservation payment. Maximum 5 MB.
          </p>
          {errors.form ? <p className="ui-field-error">{errors.form}</p> : null}
          {message ? (
            <p className="rounded-lg bg-cyan/10 p-3 text-sm text-ink" role="status">
              {message}
            </p>
          ) : null}
          <button className="ui-button ui-button-primary" disabled={busy}>
            {busy ? 'Uploading…' : 'Submit for review'}
          </button>
        </form>
      ) : (
        <p className="mt-4 rounded-lg bg-ink/5 p-3 text-sm text-ink/65">
          Payment uploads are closed for this booking status.
        </p>
      )}
      <div className="mt-6 border-t border-ink/10 pt-5">
        <h3 className="font-semibold text-ink">Submission status</h3>
        {submissions.length ? (
          <ul className="mt-3 grid gap-3">
            {submissions.map((item) => (
              <li className="rounded-xl border border-ink/10 p-3 text-sm" key={item.id}>
                <div className="flex justify-between gap-3">
                  <strong className="text-ink">{item.status}</strong>
                  <span>{item.amount}</span>
                </div>
                <p className="mt-1 text-ink/55">
                  Submitted {formatManilaDateTime(item.submittedAt)}
                </p>
                {item.status === 'REJECTED' && item.rejectionReason ? (
                  <p className="ui-field-error mt-2">{item.rejectionReason}</p>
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

function OccupantsPanel({ credentials, reservation, registration, refresh }) {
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
  const disabled = terminalStatuses.has(reservation.status)
  const update = (index, key, value) =>
    setGuests((current) =>
      current.map((guest, guestIndex) =>
        guestIndex === index ? { ...guest, [key]: value } : guest,
      ),
    )

  const save = async () => {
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
      setBusy(false)
    }
  }

  return (
    <section className="ui-surface p-5 max-[560px]:p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-ink">Guest information</h2>
          <p className="mt-1 text-sm text-ink/60">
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
                  value={guest.dateOfBirth}
                  onChange={(event) => update(index, 'dateOfBirth', event.target.value)}
                />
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
  const initial = location.state?.credentials ?? { bookingReference: '', email: '' }
  const [credentials, setCredentials] = useState(initial)
  const [activeCredentials, setActiveCredentials] = useState(null)
  const [reservation, setReservation] = useState(null)
  const [paymentRequest, setPaymentRequest] = useState(null)
  const [registration, setRegistration] = useState(null)
  const [submissions, setSubmissions] = useState([])
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const refresh = useCallback(
    async (nextCredentials = activeCredentials) => {
      if (!nextCredentials) return
      const [nextReservation, nextRegistration, proofResult] = await Promise.all([
        lookupReservation(nextCredentials),
        lookupOccupants(nextCredentials),
        lookupPaymentSubmissions(nextCredentials),
      ])
      setReservation(nextReservation)
      setRegistration(nextRegistration)
      setSubmissions(proofResult.submissions)
      setActiveCredentials(nextCredentials)
    },
    [activeCredentials],
  )

  const lookup = async (event) => {
    event?.preventDefault()
    setError('')
    setFieldErrors({})
    setLoading(true)
    const normalized = {
      bookingReference: credentials.bookingReference.trim().toUpperCase(),
      email: credentials.email.trim().toLowerCase(),
    }
    try {
      try {
        const nextPaymentRequest = await lookupBookingPaymentRequest({
          reference: normalized.bookingReference,
          email: normalized.email,
        })
        setPaymentRequest(nextPaymentRequest)
        setReservation(null)
        setRegistration(null)
        setSubmissions([])
        setActiveCredentials(null)
      } catch (requestError) {
        if (![400, 404].includes(requestError?.status)) throw requestError
        await refresh(normalized)
        setPaymentRequest(null)
      }
    } catch (requestError) {
      setReservation(null)
      setPaymentRequest(null)
      setFieldErrors(requestError?.fieldErrors ?? {})
      setError(publicErrorMessage(requestError, 'The booking could not be loaded.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (initial.bookingReference && initial.email) lookup()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!reservation || reservation.status !== 'PENDING' || !reservation.deposit?.paymentDeadline)
      return
    const remaining = new Date(reservation.deposit.paymentDeadline).getTime() - Date.now()
    const timeout = window.setTimeout(
      () => refresh().catch(() => {}),
      Math.max(1000, Math.min(remaining + 1000, 60000)),
    )
    return () => window.clearTimeout(timeout)
  }, [reservation, refresh])

  return (
    <div className="inner-page-shell">
      <InnerPageHeader contentClassName="justify-between">
        <Link to="/packages" className="ui-button ui-button-secondary min-h-9">
          Packages
        </Link>
      </InnerPageHeader>
      <main className="inner-page-container pt-28 pb-12">
        <div className="mx-auto max-w-[900px]">
          <p className="ui-eyebrow">Guest self-service</p>
          <h1 className="mt-2 mb-3 text-[clamp(34px,5vw,48px)] text-ink">
            Find your booking or payment request
          </h1>
          <p className="mb-6 text-ink/60">
            Use the reference and the same email entered during checkout.
          </p>
          <form
            className="ui-surface grid grid-cols-[1fr_1fr_auto] items-end gap-4 p-5 max-[760px]:grid-cols-1"
            onSubmit={lookup}
          >
            <label className="ui-label">
              Booking or payment-request reference
              <input
                className="ui-field mt-1 uppercase"
                autoComplete="off"
                value={credentials.bookingReference}
                onChange={(event) =>
                  setCredentials({ ...credentials, bookingReference: event.target.value })
                }
              />
              <ErrorText errors={fieldErrors} path="bookingReference" />
            </label>
            <label className="ui-label">
              Email
              <input
                className="ui-field mt-1"
                type="email"
                autoComplete="email"
                value={credentials.email}
                onChange={(event) => setCredentials({ ...credentials, email: event.target.value })}
              />
              <ErrorText errors={fieldErrors} path="email" />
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
          {paymentRequest ? (
            <div className="mt-6 grid gap-4">
              <PaymentRequestSummary request={paymentRequest} />
              {paymentRequest.status === 'APPROVED' &&
              getApprovedBookingReference(paymentRequest) ? (
                <button
                  className="ui-button ui-button-primary justify-self-start"
                  type="button"
                  onClick={async () => {
                    const approvedCredentials = {
                      bookingReference: getApprovedBookingReference(paymentRequest),
                      email: credentials.email.trim().toLowerCase(),
                    }
                    setCredentials(approvedCredentials)
                    setLoading(true)
                    setError('')
                    try {
                      await refresh(approvedCredentials)
                      setPaymentRequest(null)
                    } catch (requestError) {
                      setError(
                        publicErrorMessage(
                          requestError,
                          'The confirmed booking could not be loaded.',
                        ),
                      )
                    } finally {
                      setLoading(false)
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
          {reservation && registration ? (
            <div className="mt-6 grid gap-6">
              <ReservationSummary reservation={reservation} />
              {reservation.status === 'PENDING' &&
              reservation.deposit?.paymentDeadline &&
              Date.now() > new Date(reservation.deposit.paymentDeadline).getTime() ? (
                <p className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
                  The payment deadline has passed. Status refreshes automatically; a pending proof
                  may still be under review.
                </p>
              ) : null}
              <div className="grid grid-cols-2 items-start gap-6 max-[820px]:grid-cols-1">
                <PaymentProofPanel
                  credentials={activeCredentials}
                  reservation={reservation}
                  submissions={submissions}
                  refresh={refresh}
                />
                <OccupantsPanel
                  key={`${reservation.bookingReference}-${registration.registeredCount}`}
                  credentials={activeCredentials}
                  reservation={reservation}
                  registration={registration}
                  refresh={refresh}
                />
              </div>
            </div>
          ) : null}
        </div>
      </main>
    </div>
  )
}
