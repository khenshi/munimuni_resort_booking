export default function PaymentBookingSummary({ bookingData, totalAmount, formatCurrency }) {
  return (
    <div className="mb-4 rounded-[20px] border border-ink/10 bg-white/90 p-5 shadow-[0_18px_44px_rgba(22,32,51,.08)] max-[560px]:rounded-2xl max-[560px]:p-4">
      <h2 className="mb-5 font-display text-[clamp(1.35rem,2.2vw,1.8rem)] text-ink">
        Booking Summary
      </h2>
      <div className="mt-[.9rem] grid grid-cols-2 gap-x-5 gap-y-[.55rem] text-[.95rem] text-ink-soft [&_strong]:text-[#102841] max-[860px]:grid-cols-1">
        <p>
          <strong>Booking Reference:</strong>{' '}
          {bookingData.bookingReference || 'Will be generated after payment'}
        </p>
        <p>
          <strong>Property:</strong>{' '}
          {bookingData.selectedOffer?.title || bookingData.propertyName || 'Resort Stay'}
        </p>
        <p>
          <strong>Check-in:</strong> {bookingData.checkInDate || 'N/A'}
        </p>
        <p>
          <strong>Check-out:</strong> {bookingData.checkOutDate || 'N/A'}
        </p>
        <p>
          <strong>Guests:</strong> {bookingData.guests || bookingData.guestCount || 'N/A'}
        </p>
        <p>
          <strong>Outstanding:</strong> {formatCurrency(bookingData.outstandingBalance || 0)}
        </p>
      </div>

      <div className="mt-4 border-t border-dashed border-ink/20 pt-[.85rem]">
        <h3 className="mb-[.55rem] text-base tracking-[.04em] text-[#193551] uppercase">
          Cost Breakdown
        </h3>
        <div className="flex items-baseline justify-between gap-3 border-b border-dashed border-ink/10 py-[.45rem] text-[#334e68]">
          <span>Room Charges</span>
          <span>{formatCurrency(bookingData.itemizedCosts?.room || 0)}</span>
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-3 border-t border-ink/20 pt-[.7rem] text-[#0f2740]">
          <span>
            <strong>Total</strong>
          </span>
          <span>
            <strong>{formatCurrency(totalAmount)}</strong>
          </span>
        </div>
      </div>
    </div>
  )
}
