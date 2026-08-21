function formatDate(value) {
  if (!value) return 'Not applicable'

  return new Intl.DateTimeFormat('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}

export default function PaymentBookingSummary({ bookingData, totalAmount, formatCurrency }) {
  const offer = bookingData.selectedOffer

  return (
    <aside className="overflow-hidden rounded-[20px] border border-ink/10 bg-white shadow-[0_18px_46px_rgba(22,32,51,.1)]">
      {offer?.imageUrl ? (
        <img
          className="block aspect-[16/9] w-full object-cover max-[920px]:hidden"
          src={offer.imageUrl}
          alt={`${offer.title} reservation`}
        />
      ) : null}

      <div className="p-5 max-[560px]:p-4">
        <p className="ui-eyebrow">Reservation Summary</p>
        <h2 className="mt-1.5 font-display text-[24px] leading-tight text-ink">
          {offer?.title || bookingData.propertyName || 'Resort Stay'}
        </h2>

        <dl className="mt-4 grid gap-3 border-y border-ink/10 py-4 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-ink/50">Check-in</dt>
            <dd className="m-0 text-right font-medium text-ink">
              {formatDate(bookingData.checkInDate)}
            </dd>
          </div>
          {bookingData.checkOutDate ? (
            <div className="flex justify-between gap-4">
              <dt className="text-ink/50">Check-out</dt>
              <dd className="m-0 text-right font-medium text-ink">
                {formatDate(bookingData.checkOutDate)}
              </dd>
            </div>
          ) : null}
          <div className="flex justify-between gap-4">
            <dt className="text-ink/50">Guests</dt>
            <dd className="m-0 text-right font-medium text-ink">
              {bookingData.guests || bookingData.guestCount || 'Not set'}
            </dd>
          </div>
        </dl>

        <div className="mt-4 flex items-end justify-between gap-4">
          <span className="text-sm font-semibold text-ink/65">Reservation total</span>
          <strong className="font-display text-[25px] leading-none text-cyan">
            {formatCurrency(totalAmount)}
          </strong>
        </div>

        <p className="mt-4 rounded-[10px] bg-cyan/[.07] px-3 py-2.5 text-[11px] leading-[1.55] text-ink/60">
          Payment details are processed securely for this reservation.
        </p>
      </div>
    </aside>
  )
}
