import { formatBookingDate } from '../../../features/booking/format'
import { isValidISODate } from '../../../features/offers/utils/availability'
import { Link } from 'react-router-dom'
import { formatMoney } from '../../../features/offers/utils/public-package'
import { getInitialPayment } from '../../../features/booking/payment'
import PaymentAccountInstructions from '../PaymentAccountInstructions'
import CheckoutHoldNotice from './CheckoutHoldNotice'
import VoucherPricingEvidence from '../../../features/booking/VoucherPricingEvidence'

export default function BookingStepPayment({
  embedded = false,
  formData,
  paymentErrors,
  onChange,
  quote,
  isCheckingAvailability,
  selectedOffer,
  checkout,
  restartCheckout,
}) {
  const hold = checkout?.hold
  const canEnterProof = hold && (checkout.active || checkout.recovery?.proofKey)
  const payment = getInitialPayment(quote, formData.paymentOption)
  const reviewItemClass = 'grid content-start gap-1'
  const labelClass = 'text-xs font-medium text-ink/65'
  const inputClass = 'ui-field text-[13px]'

  return (
    <div className="grid min-w-0 gap-5">
      {!embedded ? <h2 className="font-display text-[25px] text-ink">Review & pay</h2> : null}

      <details open className="group/review border-b border-ink/10 pb-5">
        <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-semibold text-ink focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-cyan [&::-webkit-details-marker]:hidden">
          Check your booking
          <span
            className="text-sm font-normal text-ink/45 group-open/review:rotate-180"
            aria-hidden="true"
          >
            ⌄
          </span>
        </summary>
        <dl className="mt-3 grid grid-cols-2 gap-x-5 gap-y-4 text-[13px] leading-relaxed max-[560px]:grid-cols-1">
          <div className={reviewItemClass}>
            <dt className="text-xs text-ink/55">Package</dt>
            <dd className="m-0 font-medium text-ink">{selectedOffer?.title}</dd>
          </div>
          <div className={reviewItemClass}>
            <dt className="text-xs text-ink/55">
              Dates · {formData.guests} {String(formData.guests) === '1' ? 'guest' : 'guests'}
            </dt>
            <dd className="m-0 font-medium text-ink">
              {isValidISODate(formData.checkInDate)
                ? formatBookingDate(formData.checkInDate)
                : 'Not selected'}
              {selectedOffer?.type === 'OVERNIGHT' && isValidISODate(formData.checkOutDate)
                ? ` – ${formatBookingDate(formData.checkOutDate)}`
                : ''}
            </dd>
          </div>
          <div className={reviewItemClass}>
            <dt className="text-xs text-ink/55">Primary contact</dt>
            <dd className="m-0 break-words text-ink">
              <span className="block font-medium">
                {[formData.firstName, formData.lastName].filter(Boolean).join(' ')}
              </span>
              <span className="text-xs text-ink/60">{formData.email}</span>
            </dd>
          </div>
          <div className={reviewItemClass}>
            <dt className="text-xs text-ink/55">Booking total</dt>
            <dd className="m-0 font-medium text-ink">{formatMoney(quote?.pricing?.totalAmount)}</dd>
          </div>
        </dl>
      </details>

      {!hold ? (
        <div className="grid gap-2">
          <label className="text-[13px] font-semibold text-ink/75" htmlFor="reviewVoucherCode">
            Voucher code <span className="font-normal text-ink/50">(optional)</span>
          </label>
          <input
            id="reviewVoucherCode"
            className={`${inputClass} uppercase`}
            value={formData.voucherCode ?? ''}
            onChange={(event) => onChange('voucherCode', event.target.value)}
            autoComplete="off"
            placeholder="Enter voucher code"
          />
          <p className="text-xs text-ink/60">The server quote refreshes after the code changes.</p>
        </div>
      ) : null}
      {!hold ? (
        <VoucherPricingEvidence pricing={quote?.pricing} requestedCode={formData.voucherCode} />
      ) : null}

      {!hold ? (
        <fieldset className="min-w-0 border-0 p-0">
          <legend className="mb-3 text-[15px] font-semibold text-ink">
            Choose how much to pay{' '}
            <span className="text-red-700" aria-hidden="true">
              *
            </span>
          </legend>
          <div
            className={`grid gap-3 ${payment.options.length > 1 ? 'min-[560px]:grid-cols-2' : ''}`}
          >
            {payment.options.map((option) => (
              <label
                className={`flex cursor-pointer items-center gap-3 rounded-[14px] border p-4 transition-colors duration-150 ${
                  payment.option === option.value
                    ? 'border-ocean/55 bg-ocean/[.035]'
                    : 'border-ink/15 hover:border-ink/30'
                }`}
                key={option.value}
              >
                <input
                  className="size-4 shrink-0 accent-ocean"
                  type="radio"
                  name="paymentOption"
                  value={option.value}
                  checked={payment.option === option.value}
                  disabled={isCheckingAvailability || !quote?.availability.available}
                  onChange={() => onChange('paymentOption', option.value)}
                />
                <span className="text-sm text-ink">
                  <span className="block text-[13px] font-medium text-ink/70">{option.label}</span>
                  <span
                    className={`mt-1 block text-[18px] leading-tight font-semibold tracking-tight ${payment.option === option.value ? 'text-ocean' : 'text-ink'}`}
                  >
                    {formatMoney(option.amount)}
                  </span>
                </span>
              </label>
            ))}
          </div>
          {paymentErrors?.paymentOption ? (
            <p className="ui-field-error mt-2" role="alert">
              {paymentErrors.paymentOption}
            </p>
          ) : null}
        </fieldset>
      ) : null}

      {payment.option === 'DOWNPAYMENT' ? (
        <p className="-mt-3 text-xs leading-relaxed text-ink/60">
          Settle the remaining balance online or at the front desk before check-in.
        </p>
      ) : null}
      {paymentErrors?.amount ? (
        <p className="ui-field-error -mt-3" role="alert">
          {paymentErrors.amount}
        </p>
      ) : null}

      <CheckoutHoldNotice checkout={checkout} onRestart={restartCheckout} />

      {!hold ? (
        <p className="text-[13px] leading-relaxed text-ink/65">
          Proceed to payment to reserve availability for a timed payment window. The exact amount
          and time remaining will appear before you transfer.
        </p>
      ) : null}

      {hold && checkout.active && !checkout.hasSubmission && !checkout.recovery?.cancelRequested ? (
        <PaymentAccountInstructions compact />
      ) : null}

      {canEnterProof ? (
        <>
          <section
            className="grid min-w-0 grid-cols-2 gap-4 border-t border-ink/10 pt-5 max-[560px]:grid-cols-1"
            aria-labelledby="booking-receipt-heading"
          >
            <header className="col-span-full">
              <h3 id="booking-receipt-heading" className="text-[15px] font-semibold text-ink">
                Add your receipt
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-ink/60">
                Staff will review your reference and receipt.
              </p>
            </header>
            {/* Transaction reference */}
            <div className="flex min-w-0 flex-col gap-1.5">
              <label className={labelClass} htmlFor="externalReference">
                Transaction reference{' '}
                <span className="text-red-700" aria-hidden="true">
                  *
                </span>
              </label>
              <input
                id="externalReference"
                className={inputClass}
                maxLength="150"
                value={formData.externalReference}
                onChange={(event) => onChange('externalReference', event.target.value)}
                placeholder="e.g. GCash Ref No. / Bank Ref"
                required
                aria-invalid={Boolean(paymentErrors?.externalReference)}
              />
              {paymentErrors?.externalReference ? (
                <p className="ui-field-error" role="alert">
                  {paymentErrors.externalReference}
                </p>
              ) : null}
            </div>

            {/* Payment receipt upload */}
            <div className="flex min-w-0 flex-col gap-1.5">
              <label className={labelClass} htmlFor="paymentProof">
                Receipt image{' '}
                <span className="text-red-700" aria-hidden="true">
                  *
                </span>
              </label>
              <input
                id="paymentProof"
                className={`${inputClass} file:mr-3 file:cursor-pointer file:rounded-[8px] file:border file:border-ink/15 file:bg-sand-soft file:px-3 file:py-1 file:font-body file:text-xs file:font-semibold file:text-ink hover:file:bg-white`}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                aria-invalid={Boolean(paymentErrors?.file)}
                onChange={(event) => onChange('paymentProof', event.target.files?.[0] ?? null)}
                required={!formData.paymentProof}
              />
              {paymentErrors?.file ? (
                <p className="ui-field-error" role="alert">
                  {paymentErrors.file}
                </p>
              ) : (
                <p className="text-xs text-ink/50">JPEG, PNG, or WebP · Up to 5 MB</p>
              )}
              {formData.paymentProof && !paymentErrors?.file ? (
                <p className="text-xs font-medium text-ocean">
                  Attached: {formData.paymentProof.name}
                </p>
              ) : null}
            </div>
          </section>

          {/* Terms agreement */}
          <div className="border-t border-ink/10 pt-5">
            <label
              className="flex min-h-11 cursor-pointer items-start gap-3"
              htmlFor="termsAccepted"
            >
              <input
                id="termsAccepted"
                type="checkbox"
                className="mt-0.5 size-4 shrink-0 accent-cyan"
                checked={formData.termsAccepted}
                disabled={!quote?.availability.available || isCheckingAvailability}
                onChange={(event) => onChange('termsAccepted', event.target.checked)}
              />
              <span className="text-[13px] leading-[1.6] text-ink/70">
                I confirm my booking details and payment amount, and agree to the{' '}
                <Link
                  className="font-semibold text-cyan underline decoration-cyan/35 underline-offset-2"
                  to="/policies"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  booking and cancellation policy
                </Link>
                .{' '}
                <span className="text-red-700" aria-hidden="true">
                  *
                </span>
              </span>
            </label>
          </div>
        </>
      ) : null}
    </div>
  )
}
