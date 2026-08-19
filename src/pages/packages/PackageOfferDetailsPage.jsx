import { useEffect, useMemo } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  PackageOfferDateEditor,
  PackageOfferDetailsCard,
  PackageOfferDetailsList,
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
      <main className="inner-page-container min-h-screen pt-[108px] pb-9 max-[860px]:pt-[104px] max-[860px]:pb-6">
        <section className="mt-5 flex flex-col" aria-labelledby="offer-detail-heading">
          <Link
            to="/packages"
            className="mb-5 inline-flex self-start rounded-md text-[13px] font-semibold text-ink/65 no-underline transition-colors hover:text-cyan focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cyan/70"
          >
            <span aria-hidden="true">←</span>&nbsp; Back to all packages
          </Link>

          <div className="grid grid-cols-[minmax(0,1.55fr)_minmax(300px,.65fr)] items-start gap-8 max-[980px]:grid-cols-1 max-[980px]:gap-6">
            <div className="min-w-0">
              <p className="ui-eyebrow">Offer Details</p>
              <PackageOfferDetailsCard detail={detail} headingId="offer-detail-heading" />

              {detail ? (
                <>
                  <PackageOfferGallerySection
                    key={`${offerType}-${offerId}`}
                    headingId="offer-gallery-heading"
                    galleryImages={detail.galleryImages}
                  />
                  <PackageOfferDetailsList details={detail.details} />
                </>
              ) : null}
            </div>

            {detail ? (
              <aside className="sticky top-[108px] max-[980px]:static" aria-label="Book this offer">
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
              </aside>
            ) : null}
          </div>
        </section>
      </main>
    </div>
  )
}
