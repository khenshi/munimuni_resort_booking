import { useEffect, useRef, useState } from 'react'
import {
  getBookingFeePolicy,
  requestBookingOtp,
  verifyBookingOtp,
} from '../../api/booking-management'
import BookingAmendmentPanel from './BookingAmendmentPanel'
import { formatMoney } from '../offers/utils/public-package'

const genericMessage =
  'If the booking is eligible, a management code will be sent to its contact email.'

function accessError(error, verifying) {
  if (error?.status === 503 || error?.status === 410)
    return 'Booking management or email verification is currently unavailable. Please contact the resort.'
  if (error?.status === 429)
    return 'Too many attempts. Please wait before requesting or verifying another code.'
  if (verifying && (error?.status === 400 || error?.status === 401))
    return 'The code could not be verified. Try again or request a new code.'
  return 'Unable to reach booking management. Check your connection and try again. If no code arrives, check spam or contact the resort.'
}

export default function BookingAccessPanel({
  bookingReference,
  contactEmail,
  reservation,
  refresh,
  session,
  setSession,
  uncertainKind,
  onUncertainChange,
  workspaceTarget,
}) {
  const email = contactEmail?.trim().toLowerCase() ?? ''
  const historyOnly = reservation?.status === 'CANCELLED'
  const at = email.lastIndexOf('@')
  const maskedEmail = at > 0 ? `${email.slice(0, 1)}***@${email.slice(at + 1)}` : ''
  const [otp, setOtp] = useState('')
  const [requested, setRequested] = useState(false)
  const [resendAt, setResendAt] = useState(0)
  const [now, setNow] = useState(Date.now)
  const [policy, setPolicy] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const inFlight = useRef(false)
  const generation = useRef(0)
  const resendSeconds = Math.max(0, Math.ceil((resendAt - now) / 1000))

  useEffect(() => {
    const tick = () => {
      const time = Date.now()
      setNow(time)
      if (session && time >= Date.parse(session.expiresAt)) {
        generation.current += 1
        inFlight.current = false
        setBusy(false)
        setSession(null)
        setPolicy(null)
        setRequested(false)
        setOtp('')
        setError('')
        setMessage('Please verify your email again to continue.')
      }
    }
    const timer = window.setInterval(tick, 1000)
    window.addEventListener('focus', tick)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', tick)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [session, setSession])

  useEffect(
    () => () => {
      generation.current += 1
    },
    [],
  )

  const run = async (action) => {
    if (inFlight.current) return
    inFlight.current = true
    const current = generation.current
    setBusy(true)
    setError('')
    setFieldErrors({})
    const isCurrent = () => current === generation.current
    try {
      await action(isCurrent)
    } catch (requestError) {
      if (!isCurrent()) return
      if (requestError?.status === 401) {
        setSession(null)
        setPolicy(null)
        setRequested(false)
        setOtp('')
        setMessage('Please verify your email again to continue.')
        return
      }
      setFieldErrors(requestError?.fieldErrors ?? {})
      setError(accessError(requestError, requested && !session))
    } finally {
      if (isCurrent()) {
        inFlight.current = false
        setBusy(false)
      }
    }
  }

  const requestCode = (event) => {
    event?.preventDefault()
    if (!email || Date.now() < resendAt) return
    void run(async (isCurrent) => {
      // Also cool down after uncertain delivery; the server may have sent the code.
      const time = Date.now()
      setNow(time)
      setResendAt(time + 60000)
      await requestBookingOtp({ bookingReference, email: email.trim().toLowerCase() })
      if (!isCurrent()) return
      setRequested(true)
      setOtp('')
      setMessage(genericMessage)
    })
  }

  const loadPolicy = async (token, isCurrent) => {
    const result = await getBookingFeePolicy(token)
    if (isCurrent()) setPolicy(result)
  }

  const verify = (event) => {
    event.preventDefault()
    if (!/^\d{6}$/.test(otp)) {
      setFieldErrors({ otp: 'Enter the six-digit code from your email.' })
      return
    }
    void run(async (isCurrent) => {
      const result = await verifyBookingOtp(
        { bookingReference, email: email.trim().toLowerCase() },
        otp,
      )
      if (!isCurrent()) return
      if (
        !/^[a-f0-9]{64}$/.test(result?.managementToken) ||
        !(Date.parse(result?.expiresAt) > Date.now())
      )
        throw new Error('Invalid management access response')
      setSession({ ...result, bookingReference, contactEmail: email })
      setOtp('')
      setMessage('')
      if (!historyOnly) await loadPolicy(result.managementToken, isCurrent)
    })
  }

  return (
    <section
      className="rounded-[20px] border border-ink/10 bg-white p-5 sm:p-6"
      aria-labelledby="booking-access-heading"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="booking-access-heading" className="m-0 font-body text-xl font-medium text-ink">
              {historyOnly ? 'Verify email for request history' : 'Changes & cancellations'}
            </h2>
            {session ? (
              <span
                role="status"
                className="inline-flex items-center gap-1.5 rounded-full bg-cyan/10 px-2.5 py-1 text-xs font-semibold text-cyan"
              >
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
                Email verified
              </span>
            ) : null}
          </div>
        </div>
      </div>
      {!session ? (
        <p className="mt-2 text-sm leading-relaxed text-ink/60">
          {historyOnly
            ? 'Verify your email to see the cancellation decision and refund updates.'
            : 'Verify your email to request a change or cancellation and track its progress.'}
        </p>
      ) : null}
      <dl className="mt-4 rounded-xl bg-sand-soft/35 px-4 py-3 text-sm">
        <div>
          <dt className="text-xs text-ink/55">Booking contact email</dt>
          <dd className="mt-1 font-medium break-all text-ink">
            {maskedEmail || 'No contact email available'}
          </dd>
        </div>
      </dl>
      {!email ? (
        <p className="mt-3 text-sm text-ink/65">
          Contact the resort to update the booking email before requesting a code.
        </p>
      ) : null}
      {!session ? (
        <>
          {!requested ? (
            <form className="mt-4 grid max-w-xl gap-3" onSubmit={requestCode}>
              {fieldErrors.email ? (
                <p id="management-email-error" className="ui-field-error" role="alert">
                  {fieldErrors.email}
                </p>
              ) : null}
              <button
                className="ui-button ui-button-primary w-full"
                disabled={busy || !email || resendSeconds > 0}
              >
                {busy
                  ? 'Requesting code…'
                  : resendSeconds > 0
                    ? `Request code in ${resendSeconds}s`
                    : 'Request email code'}
              </button>
            </form>
          ) : (
            <form className="mt-4 grid max-w-xl gap-3" onSubmit={verify}>
              <p className="text-sm text-ink/65">
                Check your inbox or spam folder. Codes expire after 10 minutes.
              </p>
              <label className="ui-label" htmlFor="management-otp">
                Six-digit email code
              </label>
              <input
                id="management-otp"
                className="ui-field"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                minLength={6}
                maxLength={6}
                required
                value={otp}
                disabled={busy}
                onChange={(event) => setOtp(event.target.value)}
                aria-invalid={Boolean(fieldErrors.otp)}
                aria-describedby={fieldErrors.otp ? 'management-otp-error' : undefined}
              />
              {fieldErrors.otp ? (
                <p id="management-otp-error" className="ui-field-error" role="alert">
                  {fieldErrors.otp}
                </p>
              ) : null}
              <div className="flex flex-wrap gap-3">
                <button className="ui-button ui-button-primary" disabled={busy}>
                  {busy ? 'Please wait…' : 'Verify code'}
                </button>
                <button
                  type="button"
                  className="ui-button ui-button-secondary"
                  disabled={busy || !email || resendSeconds > 0}
                  onClick={requestCode}
                >
                  {resendSeconds > 0 ? `Resend in ${resendSeconds}s` : 'Resend code'}
                </button>
              </div>
            </form>
          )}
        </>
      ) : historyOnly ? null : (
        <div className="mt-5 border-t border-ink/10 pt-4">
          {policy ? (
            <details>
              <summary className="cursor-pointer text-sm font-medium text-ocean focus-visible:outline-2 focus-visible:outline-cyan">
                Change &amp; cancellation fees
              </summary>
              <dl className="mt-3 grid grid-cols-2 gap-4 rounded-xl bg-ink/3 p-4 text-sm">
                <div>
                  <dt className="text-xs text-ink/55">Booking change</dt>
                  <dd className="mt-2 text-xl font-semibold text-ink">
                    {formatMoney(policy.bookingChangeFee)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink/55">Cancellation</dt>
                  <dd className="mt-2 text-xl font-semibold text-ink">
                    {formatMoney(policy.bookingCancellationFee)}
                  </dd>
                </div>
              </dl>
              <p className="mt-3 text-xs text-ink/55">
                Your payments carry over. Any change fee is included in the review before you
                submit.
              </p>
            </details>
          ) : busy ? (
            <p className="text-sm text-ink/55" role="status">
              Loading fees…
            </p>
          ) : (
            <button
              type="button"
              className="ui-button ui-button-secondary"
              onClick={() =>
                void run((isCurrent) => loadPolicy(session.managementToken, isCurrent))
              }
            >
              Retry loading fees
            </button>
          )}
        </div>
      )}
      {reservation && !historyOnly
        ? ['AMENDMENT', 'CANCELLATION'].map((kind) => (
            <BookingAmendmentPanel
              key={kind}
              kind={kind}
              uncertainKind={uncertainKind}
              onUncertainChange={onUncertainChange}
              reservation={reservation}
              workspaceTarget={workspaceTarget}
              session={session}
              refresh={refresh}
              onUnauthorized={() => {
                generation.current += 1
                inFlight.current = false
                setBusy(false)
                setSession(null)
                setPolicy(null)
                setRequested(false)
                setOtp('')
                setError('')
                setMessage('Please verify your email again to continue.')
              }}
            />
          ))
        : null}
      {message ? (
        <p className="mt-3 text-sm text-ink/65" role="status">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="ui-field-error mt-3" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  )
}
