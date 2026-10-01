import { Link } from 'react-router-dom'
import { formatMoney } from '../../../features/offers/utils/public-package'
import { getInitialPayment } from '../../../features/booking/payment'

export default function BookingStepPayment({
  formData,
  paymentErrors,
  onChange,
  quote,
  isCheckingAvailability,
}) {
  const payment = getInitialPayment(quote, formData.paymentOption)
  const labelClass = 'text-[13px] font-semibold text-ink/75'
  const inputClass = 'ui-field rounded-[12px]'

  return (
    <div className="grid grid-cols-2 items-start gap-x-5 gap-y-4.5 max-[720px]:grid-cols-1">
      <header className="col-span-full mb-1">
        <h2 className="font-display text-[26px] text-ink">Payment details</h2>
        <p className="mt-1 text-sm leading-[1.6] text-ink/60">
          Choose your initial payment, pay externally, then attach one receipt for staff review.
        </p>
      </header>

      <fieldset className="col-span-full min-w-0 border-0 p-0">
        <legend className={`${labelClass} mb-2`}>Payment option</legend>
        <div className="grid gap-2 min-[560px]:grid-cols-2">
          {payment.options.map((option) => (
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 ${
                payment.option === option.value ? 'border-cyan/40 bg-cyan/[.06]' : 'border-ink/15'
              }`}
              key={option.value}
            >
              <input
                className="mt-1 size-4 shrink-0 accent-ocean"
                type="radio"
                name="paymentOption"
                value={option.value}
                checked={payment.option === option.value}
                disabled={isCheckingAvailability || !quote?.availability.available}
                onChange={() => onChange('paymentOption', option.value)}
              />
              <span className="text-sm text-ink">
                <span className="block font-semibold">{option.label}</span>
                <span className="mt-1 block">{formatMoney(option.amount)}</span>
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

      <div className="col-span-full rounded-[16px] border border-cyan/25 bg-[linear-gradient(135deg,rgba(0,169,216,.08),rgba(21,63,66,.04))] p-4.5">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-xs font-semibold text-ink/75">Amount to pay now</span>
          <span className="text-[11px] text-ink/65">
            {payment.option === 'DOWNPAYMENT' ? 'Downpayment' : 'Full payment'}
          </span>
        </div>
        <p className="mt-1 font-display text-[32px] font-semibold text-ocean">
          {payment.amount ? formatMoney(payment.amount) : 'Updating…'}
        </p>
        <p className="mt-1 text-xs text-ink/60">
          {payment.option === 'DOWNPAYMENT'
            ? 'Staff verifies your downpayment before confirmation. Settle the remaining balance online or at the front desk before check-in.'
            : 'Payment is verified by resort staff before reservation confirmation.'}
        </p>
        {paymentErrors?.amount ? (
          <p className="ui-field-error mt-2" role="alert">
            {paymentErrors.amount}
          </p>
        ) : null}
      </div>

      {/* Payment method selector */}
      <div className="col-span-full flex flex-col gap-2">
        <span className={labelClass}>Payment method</span>
        <div
          className="inline-flex max-w-fit rounded-full border border-ink/10 bg-ink/[0.04] p-1"
          role="tablist"
          aria-label="Payment method"
        >
          <button
            type="button"
            role="tab"
            aria-selected={formData.paymentMethod === 'E_WALLET'}
            onClick={() => onChange('paymentMethod', 'E_WALLET')}
            className={`cursor-pointer rounded-full px-5 py-2 font-body text-xs font-semibold transition-all duration-200 ${
              formData.paymentMethod === 'E_WALLET'
                ? 'bg-white text-ink shadow-[0_2px_8px_rgba(0,0,0,0.1)]'
                : 'text-ink/65 hover:text-ink'
            }`}
          >
            E-wallet (GCash / Maya)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={formData.paymentMethod === 'BANK_TRANSFER'}
            onClick={() => onChange('paymentMethod', 'BANK_TRANSFER')}
            className={`cursor-pointer rounded-full px-5 py-2 font-body text-xs font-semibold transition-all duration-200 ${
              formData.paymentMethod === 'BANK_TRANSFER'
                ? 'bg-white text-ink shadow-[0_2px_8px_rgba(0,0,0,0.1)]'
                : 'text-ink/65 hover:text-ink'
            }`}
          >
            Bank transfer
          </button>
        </div>
        {paymentErrors?.method ? (
          <p className="ui-field-error mt-1">{paymentErrors.method}</p>
        ) : null}
      </div>

      {/* Transaction reference */}
      <div className="col-span-full flex flex-col gap-1.5">
        <label className={labelClass} htmlFor="externalReference">
          Transaction reference <span className="font-normal text-ink/65">(required)</span>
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
          <p className="ui-field-error">{paymentErrors.externalReference}</p>
        ) : null}
      </div>

      {/* Payment receipt upload */}
      <div className="col-span-full flex flex-col gap-1.5">
        <label className={labelClass} htmlFor="paymentProof">
          Payment receipt screenshot
        </label>
        <input
          id="paymentProof"
          className={`${inputClass} file:mr-3 file:cursor-pointer file:rounded-[8px] file:border file:border-ink/15 file:bg-sand-soft file:px-3 file:py-1 file:font-body file:text-xs file:font-semibold file:text-ink hover:file:bg-white`}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-invalid={Boolean(paymentErrors?.file)}
          onChange={(event) => onChange('paymentProof', event.target.files?.[0] ?? null)}
          required
        />
        {paymentErrors?.file ? (
          <p className="ui-field-error" role="alert">
            {paymentErrors.file}
          </p>
        ) : (
          <p className="text-xs text-ink/50">
            JPEG, PNG, or WebP up to 5 MB. Collected only for payment verification.
          </p>
        )}
        {formData.paymentProof ? (
          <p className="text-xs font-semibold text-cyan">
            ✓ Selected file: {formData.paymentProof.name}
          </p>
        ) : null}
      </div>

      {/* Terms agreement */}
      <div className="col-span-full pt-1">
        <label
          className={`flex cursor-pointer items-start gap-3 rounded-[14px] border p-4 transition-colors ${
            formData.termsAccepted
              ? 'border-cyan/35 bg-cyan/[.07]'
              : 'border-ink/10 bg-white hover:border-cyan/25'
          }`}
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
            I have reviewed my reservation and agree to the{' '}
            <Link
              className="font-semibold text-cyan underline decoration-cyan/35 underline-offset-2"
              to="/policies"
              target="_blank"
              rel="noopener noreferrer"
            >
              booking and cancellation policy
            </Link>
            .
          </span>
        </label>
      </div>
    </div>
  )
}
