import { useState } from 'react'
import { Link } from 'react-router-dom'

function formatDate(value) {
  if (!value) return 'Not selected'

  return new Intl.DateTimeFormat('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}

function buildEditSelectionTo(detailsTo, formData) {
  if (!detailsTo || detailsTo === '/packages') return '/packages'

  const params = new URLSearchParams()
  if (formData.checkInDate) params.set('checkInDate', formData.checkInDate)
  if (formData.checkOutDate) params.set('checkOutDate', formData.checkOutDate)
  if (formData.guests) params.set('guests', formData.guests)
  const query = params.toString()

  return query ? `${detailsTo}?${query}` : detailsTo
}

export default function BookingReservationSummary({ selectedOffer, formData, detailsTo }) {
  const [isOpen, setIsOpen] = useState(false)
  const editSelectionTo = buildEditSelectionTo(detailsTo, formData)

  const isOvernight =
    selectedOffer?.type === 'OVERNIGHT' || selectedOffer?.offerType === 'overnight'
  const numberOfNights =
    isOvernight && formData.checkInDate && formData.checkOutDate
      ? Math.max(
          1,
          Math.round(
            (new Date(`${formData.checkOutDate}T00:00:00`) -
              new Date(`${formData.checkInDate}T00:00:00`)) /
              86400000,
          ),
        )
      : null

  return (
    <aside
      className="sticky top-[108px] overflow-hidden rounded-[20px] border border-ink/10 bg-white shadow-[0_18px_46px_rgba(22,32,51,.1)] max-[980px]:static"
      aria-labelledby="reservation-summary-heading"
    >
      <button
        type="button"
        className="hidden w-full cursor-pointer items-center justify-between gap-4 border-0 bg-white px-4 py-3.5 text-left max-[980px]:flex"
        aria-expanded={isOpen}
        aria-controls="reservation-summary-content"
        onClick={() => setIsOpen((current) => !current)}
      >
        <span>
          <span className="block text-[11px] font-semibold tracking-[.16em] text-ink/50 uppercase">
            Your selection
          </span>
          <span className="mt-0.5 block font-display text-lg text-ink">{selectedOffer.title}</span>
        </span>
        <span
          className={`text-cyan transition-transform ${isOpen ? 'rotate-180' : ''}`}
          aria-hidden="true"
        >
          ↓
        </span>
      </button>

      <div
        className={`max-[980px]:border-t max-[980px]:border-ink/10 ${isOpen ? 'block' : 'block max-[980px]:hidden'}`}
        id="reservation-summary-content"
      >
        {selectedOffer.imageUrl ? (
          <img
            className="block aspect-[16/10] w-full object-cover max-[980px]:hidden"
            src={selectedOffer.imageUrl}
            alt={`${selectedOffer.title} booking selection`}
          />
        ) : null}

        <div className="p-5 max-[980px]:p-4">
          <p className="ui-eyebrow max-[980px]:hidden">Your Selection</p>
          <h2
            className="mt-1.5 font-display text-[24px] leading-tight text-ink max-[980px]:hidden"
            id="reservation-summary-heading"
          >
            {selectedOffer.title}
          </h2>
          <p className="mt-2 text-sm font-semibold text-cyan">{selectedOffer.priceInfo}</p>

          <dl className="mt-4 grid gap-3 border-y border-ink/10 py-4 text-sm">
            <div className="flex items-start justify-between gap-4">
              <dt className="text-ink/55">Check-in</dt>
              <dd className="m-0 text-right font-medium text-ink">
                {formatDate(formData.checkInDate)}
              </dd>
            </div>
            {formData.checkOutDate ? (
              <div className="flex items-start justify-between gap-4">
                <dt className="text-ink/55">Check-out</dt>
                <dd className="m-0 text-right font-medium text-ink">
                  {formatDate(formData.checkOutDate)}
                </dd>
              </div>
            ) : null}
            {numberOfNights ? (
              <div className="flex items-start justify-between gap-4">
                <dt className="text-ink/55">Duration</dt>
                <dd className="m-0 text-right font-medium text-ink">
                  {numberOfNights} {numberOfNights === 1 ? 'night' : 'nights'}
                </dd>
              </div>
            ) : null}
            <div className="flex items-start justify-between gap-4">
              <dt className="text-ink/55">Guests</dt>
              <dd className="m-0 text-right font-medium text-ink">
                {formData.guests || 'Not selected'}
              </dd>
            </div>
          </dl>

          <Link
            to={editSelectionTo}
            className="mt-4 inline-flex text-[13px] font-semibold text-cyan no-underline hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cyan/70"
          >
            Edit package or dates
          </Link>

          <p className="mt-4 rounded-[10px] bg-cyan/[.07] px-3 py-2.5 text-[11px] leading-[1.55] text-ink/60">
            Your reservation is not confirmed until payment is completed.
          </p>
        </div>
      </div>
    </aside>
  )
}
