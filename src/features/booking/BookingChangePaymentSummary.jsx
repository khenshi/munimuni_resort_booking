import { formatMoney } from '../offers/utils/public-package'

/** Show only server-calculated balances after the booking's existing payments. */
export default function BookingChangePaymentSummary({ pricing, showTotal = false }) {
  const quote = pricing.feeQuote
  const hasFee = Number(quote.appliedFee) > 0
  const refund = Number(pricing.maximumRefund) > 0
  const additional = pricing.paymentShortfall
  const hasAdditional = additional != null
  const row = (label, value, emphasis = false) => (
    <div
      key={label}
      className={`flex items-baseline justify-between gap-4 ${emphasis ? 'border-t border-ink/10 pt-3 font-semibold' : ''}`}
    >
      <dt className="text-xs text-ink/60">{label}</dt>
      <dd className="m-0 text-right text-[13px] text-ink">{formatMoney(value)}</dd>
    </div>
  )
  return (
    <section className="mt-4" aria-label="Updated booking payment summary">
      <dl className="grid gap-3">
        {hasFee && row('Updated booking', quote.revisedCharges)}
        {hasFee && row('Change fee', quote.appliedFee)}
        {showTotal && row('New total', quote.revisedPayable, true)}
        {row('Already paid', quote.availablePayments)}
        {refund
          ? row('Estimated refund', pricing.maximumRefund, true)
          : row('Balance remaining', pricing.balanceDue, true)}
        {hasAdditional && Number(additional) > 0 && row('Needed after approval', additional)}
      </dl>
      <p className="mt-4 text-xs leading-relaxed text-ink/60">
        {refund
          ? 'Your previous payments are accounted for. Staff will confirm and process any refund after approval.'
          : !hasAdditional
            ? 'Your previous payments carry over. The resort will confirm whether any additional payment is needed.'
            : Number(additional) > 0
              ? 'After the resort approves, pay the amount needed to confirm this change. That payment goes toward your remaining balance.'
              : Number(pricing.balanceDue) > 0
                ? 'Your existing payment covers the required amount for this change. The remaining balance is still due under your booking’s payment terms.'
                : 'Your previous payment fully covers the updated booking. No additional payment is needed.'}
      </p>
    </section>
  )
}
