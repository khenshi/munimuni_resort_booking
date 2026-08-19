import { useEffect, useMemo } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  PackageOfferDateEditor,
  PackageOfferDetailsCard,
  PackageOfferGallerySection,
  resolveOfferDetail,
  resolveSelectedAvailabilityItem,
} from '../../components/packages/details'

export default function PackageOfferDetailsPage() {
  const { offerType, offerId } = useParams()
  const location = useLocation()
  const query = new URLSearchParams(location.search)
  const prefillCheckInDate = query.get('checkInDate') ?? ''
  const prefillGuests = query.get('guests') ?? ''

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [offerType, offerId])

  const detail = useMemo(() => resolveOfferDetail(offerType, offerId), [offerType, offerId])

  const selectedAvailabilityItem = useMemo(
    () => resolveSelectedAvailabilityItem(offerType, offerId),
    [offerType, offerId],
  )

  return (
    <div className="inner-page-shell">
      <main className="inner-page-container min-h-screen pt-[116px] pb-9 max-[860px]:pt-[132px] max-[860px]:pb-6">
        <section
          className="ui-surface mt-5 flex flex-col p-6"
          aria-labelledby="offer-detail-heading"
        >
          <p className="ui-eyebrow">Offer Details</p>

          <PackageOfferDetailsCard detail={detail} headingId="offer-detail-heading" />

          {detail ? (
            <PackageOfferGallerySection
              headingId="offer-gallery-heading"
              galleryImages={detail.galleryImages}
            />
          ) : null}

          {detail ? (
            <PackageOfferDateEditor
              key={`${offerType}-${offerId}-${location.search}`}
              offerType={offerType}
              offerId={offerId}
              offerTitle={detail.title}
              offerSubtitle={detail.subtitle}
              offerPriceInfo={detail.priceInfo}
              selectedAvailabilityItem={selectedAvailabilityItem}
              initialCheckInDate={prefillCheckInDate}
              initialGuests={prefillGuests}
            />
          ) : null}

          <Link
            to="/packages"
            className="mt-2.5 inline-flex self-start rounded-md text-[13px] font-semibold text-ink/70 no-underline hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cyan/70"
          >
            Back to Packages
          </Link>
        </section>
      </main>
    </div>
  )
}
