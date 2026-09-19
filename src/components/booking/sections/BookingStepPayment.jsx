import { formatMoney } from '../../../features/offers/utils/public-package'

export default function BookingStepPayment({ formData, paymentErrors, onChange, quote }) {
  const requiredAmount = quote?.payment?.requiredAmount ?? quote?.pricing?.totalAmount

  return (
    <div className="grid grid-cols-2 items-start gap-x-4 gap-y-4 max-[720px]:grid-cols-1">
      <header className="col-span-full mb-1">
        <h2 className="mt-1.5 font-display text-[26px] text-ink">Payment details</h2>
        <p className="mt-1 text-sm leading-[1.6] text-ink/60">
          Final step: pay the full quoted amount externally, then attach one receipt for manual
          review.
        </p>
      </header>

      <div className="col-span-full rounded-xl border border-cyan/20 bg-cyan/[.07] p-4">
        <p className="text-xs font-semibold tracking-[.12em] text-ink/50 uppercase">
          Full payment required
        </p>
        <p className="mt-1 font-display text-[30px] text-cyan">
          {requiredAmount ? formatMoney(requiredAmount) : 'Updating…'}
        </p>
        <p className="mt-1 text-xs leading-[1.5] text-ink/55">
          Your proof will be reviewed by resort staff. Uploading it does not confirm the booking.
        </p>
        {paymentErrors?.amount ? (
          <p className="ui-field-error mt-2" role="alert">
            {paymentErrors.amount}
          </p>
        ) : null}
      </div>

      <label className="ui-label">
        Payment method
        <select
          className="ui-field mt-1"
          value={formData.paymentMethod}
          onChange={(event) => onChange('paymentMethod', event.target.value)}
        >
          <option value="E_WALLET">E-wallet</option>
          <option value="BANK_TRANSFER">Bank transfer</option>
        </select>
        {paymentErrors?.method ? <p className="ui-field-error">{paymentErrors.method}</p> : null}
      </label>

      <label className="ui-label">
        Transaction reference <span className="font-normal text-ink/45">(optional)</span>
        <input
          className="ui-field mt-1"
          maxLength="150"
          value={formData.externalReference}
          onChange={(event) => onChange('externalReference', event.target.value)}
        />
        {paymentErrors?.externalReference ? (
          <p className="ui-field-error">{paymentErrors.externalReference}</p>
        ) : null}
      </label>

      <label className="ui-label col-span-full">
        Payment receipt
        <input
          className="ui-field mt-1 file:mr-3"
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
          <p className="mt-1 text-xs leading-[1.5] text-ink/55">
            JPEG, PNG, or WebP, up to 5 MB. Collected only for payment verification.
          </p>
        )}
        {formData.paymentProof ? (
          <p className="mt-2 text-sm font-medium break-all text-ink/70">
            Selected: {formData.paymentProof.name}
          </p>
        ) : null}
      </label>
    </div>
  )
}
