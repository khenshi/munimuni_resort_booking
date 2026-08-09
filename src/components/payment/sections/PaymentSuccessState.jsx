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
    <>
      <div className="mt-3 mb-4 rounded-[18px] border border-cyan/35 bg-cyan/10 px-5 py-[1.15rem]">
        <p className="mt-1.5 text-ink-soft">
          Booking {transactionSummary.bookingReference} was confirmed with a{' '}
          {transactionSummary.paymentType} payment.
        </p>
      </div>

      <div className="mb-4 rounded-[20px] border border-ink/10 bg-white/90 p-5 shadow-[0_18px_44px_rgba(22,32,51,.08)] max-[560px]:rounded-2xl max-[560px]:p-4">
        <h2 className="mb-5 font-display text-[clamp(1.35rem,2.2vw,1.8rem)] text-ink">
          Transaction Summary
        </h2>
        <div className="mt-[.9rem] grid grid-cols-2 gap-x-5 gap-y-[.55rem] text-[.95rem] text-ink-soft [&_strong]:text-[#102841] max-[860px]:grid-cols-1">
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

      <div className="mt-[1.1rem] flex flex-wrap gap-[.65rem]">
        <button
          type="button"
          onClick={onReturnHome}
          className="mt-4 cursor-pointer rounded-xl border border-transparent bg-[#11263d] px-[1.1rem] py-[.82rem] font-body font-bold text-white transition-all hover:-translate-y-px hover:shadow-[0_12px_24px_rgba(17,38,61,.3)]"
        >
          Return Home
        </button>
      </div>
    </>
  )
}
