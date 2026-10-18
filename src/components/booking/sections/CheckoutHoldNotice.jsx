import { Link } from 'react-router-dom'
import { formatMoney } from '../../../features/offers/utils/public-package'

export default function CheckoutHoldNotice({ checkout, onRestart }) {
  if (!checkout) return null
  const {
    hold,
    active,
    now,
    recovery,
    isBusy,
    isRestoring,
    error,
    storageAvailable,
    cancelled,
    hasTransferred,
  } = checkout
  if (!hold)
    return (
      <div className="grid gap-3">
        {recovery?.startKey && !recovery.reference ? (
          <p
            className="rounded-[10px] border border-amber-200 bg-amber-50 p-3 text-[13px] leading-relaxed text-amber-950"
            role="status"
          >
            A previous checkout attempt was interrupted. Use the same booking details and payment
            option to retry. Do not send payment until your payment window is loaded.
          </p>
        ) : null}
        {error ? (
          <section className="rounded-[20px] border border-ink/10 bg-white p-5" role="alert">
            <h2 className="m-0 text-lg font-semibold text-ink">Resume your checkout</h2>
            <p className="mt-2 text-sm text-ink/65">{error}</p>
            <button
              type="button"
              className="ui-button ui-button-primary mt-4"
              onClick={checkout.retryRestore}
              disabled={isRestoring}
            >
              Retry checkout recovery
            </button>
            <Link to="/manage-booking" className="ui-button ui-button-secondary mt-4 ml-3">
              Check a payment request
            </Link>
            {checkout.canRestartRecovery ? (
              <div className="mt-4 border-t border-ink/10 pt-4">
                <p className="text-[13px] leading-relaxed text-ink/65">
                  This checkout is no longer available. If you already transferred money, contact
                  the resort before starting again.
                </p>
                <button
                  type="button"
                  className="ui-button ui-button-secondary mt-3"
                  onClick={onRestart}
                >
                  Review booking again
                </button>
              </div>
            ) : null}
          </section>
        ) : null}
      </div>
    )
  const remaining = Math.max(0, Math.ceil((Date.parse(hold.expiresAt) - now) / 1000))
  const countdown = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`
  return (
    <section
      className={`grid gap-3 rounded-[14px] border px-4 pt-4 pb-2 ${active ? 'border-ink/10 bg-sand-soft/40' : 'border-amber-200 bg-amber-50'}`}
      aria-label="Payment window"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3
            className={`m-0 ${active ? 'text-xs font-medium text-ink/60' : 'text-sm font-semibold text-ink'}`}
          >
            {cancelled
              ? 'Checkout cancelled'
              : active
                ? hold.paymentOption === 'DOWNPAYMENT'
                  ? 'Downpayment due now'
                  : 'Amount due now'
                : hold.status === 'CONVERTED'
                  ? 'Payment submission recorded'
                  : 'Payment window ended'}
          </h3>
          {active ? (
            <p className="mt-1 text-[28px] leading-tight font-semibold tracking-tight text-ink">
              {formatMoney(hold.requiredInitialAmount)}
            </p>
          ) : (
            <p className="mt-1 text-xs leading-relaxed text-ink/65">
              {cancelled
                ? 'Your checkout hold has been released.'
                : 'Do not send another payment for this checkout.'}
            </p>
          )}
        </div>
        {active ? (
          <div className="shrink-0 text-right">
            <p className="text-xs text-ink/60">Time left</p>
            <span
              role="timer"
              aria-label="Time remaining to submit payment"
              className="mt-1 block text-[22px] leading-tight font-semibold text-ocean tabular-nums"
            >
              {countdown}
            </span>
          </div>
        ) : null}
      </div>
      {!active ? (
        <dl className="flex flex-wrap items-baseline justify-between gap-2 border-t border-ink/10 pt-3">
          <dt className="text-xs text-ink/65">
            {hold.paymentOption === 'DOWNPAYMENT' ? 'Downpayment amount' : 'Checkout amount'}
          </dt>
          <dd className="m-0 text-xl font-semibold text-ink">
            {formatMoney(hold.requiredInitialAmount)}
          </dd>
        </dl>
      ) : null}
      {recovery?.proofKey ? (
        <p className="text-[13px] leading-relaxed text-ink/75" role="status">
          Your previous submission may already have been received. Retry with the original
          transaction reference and the same receipt to recover its result. If you cannot, contact
          the resort before paying again.
        </p>
      ) : !active ? (
        hold.status === 'CONVERTED' ? (
          <Link to="/manage-booking" className="ui-button ui-button-secondary justify-self-start">
            Check payment request
          </Link>
        ) : hasTransferred ? (
          <p className="text-[13px] leading-relaxed text-ink/75" role="status">
            You marked this transfer as made. Contact the resort about your payment before starting
            another checkout.
          </p>
        ) : (
          <>
            <p className="text-[13px] leading-relaxed text-ink/75" role="status">
              {cancelled
                ? 'Review your booking before starting a new checkout.'
                : 'If you already transferred money, contact the resort before starting again. A new checkout requires another availability check.'}
            </p>
            <button
              type="button"
              className="ui-button ui-button-secondary justify-self-start"
              onClick={onRestart}
              disabled={isBusy}
            >
              Review booking & start again
            </button>
          </>
        )
      ) : null}
      {!storageAvailable ? (
        <p className="text-xs leading-relaxed text-amber-900">
          Your browser blocked checkout recovery storage. Keep this tab open until submission
          finishes.
        </p>
      ) : null}
      {error ? (
        <p className="ui-field-error" role="alert">
          {error}
        </p>
      ) : null}
      {checkout.cancelError ? (
        <p className="ui-field-error" role="alert">
          {checkout.cancelError}
        </p>
      ) : null}
      {recovery?.cancelRequested && !hasTransferred && !isBusy && !checkout.cancelError ? (
        <p className="text-xs leading-relaxed text-ink/65" role="status">
          Cancellation has not been confirmed. Retry cancellation; your original expiry still
          applies.
        </p>
      ) : null}
      {!cancelled ? (
        <div className="flex items-center justify-between gap-3">
          {active ? (
            <p className="text-xs leading-relaxed text-ink/60">
              {hasTransferred
                ? recovery?.proofKey
                  ? 'Retry with your original payment details.'
                  : 'Submit your receipt before time runs out.'
                : 'Leaving this page keeps the timer running.'}
            </p>
          ) : null}
          <button
            type="button"
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-[8px] px-1 text-xs font-medium text-ocean underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan disabled:cursor-wait disabled:opacity-50"
            aria-label="Refresh payment window"
            onClick={checkout.refresh}
            disabled={isBusy}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 7v5h-5M4 17v-5h5" />
              <path d="M6 7a7 7 0 0 1 12-1l2 6M4 12l2 6a7 7 0 0 0 12-1" />
            </svg>
            {isBusy ? 'Checking…' : 'Refresh'}
          </button>
        </div>
      ) : null}
    </section>
  )
}
