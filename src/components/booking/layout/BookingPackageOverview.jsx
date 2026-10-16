import { bookingPanelClass } from './booking-styles'
import PackageCardGallery from '../../packages/packages-list-page/sections/package-offers-section/components/PackageCardGallery'

export default function BookingPackageOverview({ selectedOffer, formData }) {
  const isOvernight = selectedOffer.type === 'OVERNIGHT'
  return (
    <section
      className={`${bookingPanelClass} col-start-1 grid min-h-[148px] grid-cols-[164px_minmax(0,1fr)] max-[980px]:col-start-auto max-[980px]:row-start-1 max-[560px]:grid-cols-[112px_minmax(0,1fr)]`}
      aria-label="Selected package"
    >
      <PackageCardGallery offer={selectedOffer} imageLoading="eager" compact />
      <div className="flex min-w-0 flex-col justify-center p-4">
        <h2 className="m-0 font-body text-[19px] leading-snug font-semibold tracking-[-.02em] text-ink max-[560px]:text-base">
          {selectedOffer.title}
        </h2>
        <p className="mt-1 text-xs text-ink/60">
          {isOvernight ? 'Overnight stay' : 'Day tour'}
          {formData.guests
            ? ` · ${formData.guests} ${formData.guests === '1' ? 'guest' : 'guests'}`
            : ''}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink/70">
          {selectedOffer.maxGuests ? (
            <span className="inline-flex items-center gap-1.5">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.87" />
                <circle cx="9" cy="7" r="4" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              Up to {selectedOffer.maxGuests} guests
            </span>
          ) : null}
          {selectedOffer.includedGuests ? (
            <span>Rate includes {selectedOffer.includedGuests}</span>
          ) : null}
        </div>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
          {selectedOffer.requirements?.length ? (
            <p className="text-xs leading-relaxed text-ink/60">
              {selectedOffer.requirements
                .map(({ quantity, accommodationType }) => `${quantity} × ${accommodationType.name}`)
                .join(' · ')}
            </p>
          ) : null}
          <p className="text-sm font-semibold text-ink">
            {selectedOffer.priceLabel || selectedOffer.priceInfo}
          </p>
        </div>
      </div>
    </section>
  )
}
