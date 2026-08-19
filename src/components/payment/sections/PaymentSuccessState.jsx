export default function PaymentSuccessState({
  transactionSummary,
  bookingData,
  paymentMethod,
  formatCurrency,
  onReturnHome,
}) {
  const packageTitle =
    bookingData?.selectedOffer?.title ||
    bookingData?.title ||
    bookingData?.propertyName ||
    'Resort Stay'

  return (
    <div className="max-w-[760px]">
      <div className="mb-4 rounded-[18px] border border-cyan/25 bg-cyan/[.08] p-5">
        <span
          className="inline-flex size-11 items-center justify-center rounded-full bg-cyan text-xl text-white"
          aria-hidden="true"
        >
          ✓
        </span>
        <h2 className="mt-3 font-display text-[28px] text-ink">Your reservation is confirmed</h2>
        <p className="mt-2 leading-[1.65] text-ink/65">
          Booking {transactionSummary.bookingReference} was confirmed with a{' '}
          {transactionSummary.paymentType} payment.
        </p>
      </div>

      <div className="ui-surface p-5 max-[560px]:p-4">
        <h2 className="font-display text-[24px] text-ink">Transaction summary</h2>
        <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm text-ink/65 [&_strong]:text-ink max-[620px]:grid-cols-1">
          <p>
            <strong>Booking Reference:</strong> {transactionSummary.bookingReference}
          </p>
          <p>
            <strong>Package:</strong> {packageTitle}
          </p>
          <p>
            <strong>Payment Method:</strong> {paymentMethod || 'Cash'}
          </p>
          <p>
            <strong>Total Amount:</strong> {formatCurrency(transactionSummary.totalAmount)}
          </p>
          <p>
            <strong>Amount Paid:</strong> {formatCurrency(transactionSummary.amountPaid)}
          </p>
          <p>
            <strong>Outstanding Balance:</strong>{' '}
            {formatCurrency(transactionSummary.outstandingBalance)}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={onReturnHome} className="ui-button ui-button-primary">
          Return Home
        </button>
      </div>
    </div>
  )
}
