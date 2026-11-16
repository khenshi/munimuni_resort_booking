import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { LandingFooter } from '../../components/landing'
import IncludedAccommodations from '../../components/packages/details/IncludedAccommodations'
import { getPackage } from '../../api/packages'
import { publicErrorMessage } from '../../api/client'
import { packagePriceLabel, toOffer } from '../../features/offers/utils/public-package'
import {
  PackageOfferDateEditor,
  PackageOfferDetailsCard,
  PackageOfferDetailsList,
  PackageOfferGallerySection,
} from '../../components/packages/details'
import { PackageDetailsLoadingSkeleton } from '../../components/shared/loading/LoadingSkeletons'

function PackageOfferDetails() {
  const { offerType, offerId } = useParams()
  const location = useLocation()
  const query = new URLSearchParams(location.search)
  const prefillCheckInDate = query.get('checkInDate') ?? ''
  const prefillCheckOutDate = query.get('checkOutDate') ?? ''
  const prefillGuests = query.get('guests') ?? ''
  const [detail, setDetail] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [offerType, offerId])

  useEffect(() => {
    let active = true
    getPackage(offerId)
      .then((item) => {
        if (!active) return
        const offer = toOffer(item)
        setDetail({
          ...offer,
          title: item.name,
          subtitle: item.description || item.shortDescription || '',
          priceInfo: packagePriceLabel(item),
          details: item.inclusions,
          requirements: item.requirements,
          galleryImages: offer.galleryImages,
        })
      })
      .catch((requestError) => {
        if (active) setError(publicErrorMessage(requestError, 'This package could not be loaded.'))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [offerId])

  return (
    <div className="inner-page-shell" id="top">
      <main className="inner-page-container min-h-screen pt-[108px] pb-12 max-[860px]:pt-[92px] sm:pb-16">
        <section className="flex flex-col" aria-labelledby="offer-detail-heading">
          {isLoading ? <PackageDetailsLoadingSkeleton /> : null}
          {error ? (
            <div className="rounded-[20px] border border-ink/10 bg-white p-6" role="alert">
              <h1 id="offer-detail-heading" className="m-0 font-display text-2xl text-ink">
                Unable to load this package
              </h1>
              <p className="mt-3 text-sm leading-7 text-ink/65">{error}</p>
            </div>
          ) : null}
          {!isLoading && !error ? (
            <>
              <PackageOfferDetailsCard detail={detail} headingId="offer-detail-heading" />

              {detail ? (
                <div className="mt-6 grid grid-cols-[minmax(0,1fr)_360px] grid-rows-[min-content_1fr] items-start gap-x-8 gap-y-6 max-[980px]:grid-cols-1 max-[980px]:grid-rows-none sm:mt-8">
                  <div className="min-w-0">
                    <PackageOfferGallerySection
                      key={`${offerType}-${offerId}`}
                      headingId="offer-gallery-heading"
                      galleryImages={detail.galleryImages}
                    />
                  </div>

                  <aside
                    className="sticky top-[88px] col-start-2 row-span-2 row-start-1 min-w-0 max-[980px]:static max-[980px]:col-start-auto max-[980px]:row-span-1 max-[980px]:row-start-auto"
                    aria-label="Book this offer"
                  >
                    <PackageOfferDateEditor
                      key={`${offerType}-${offerId}-${location.search}`}
                      offerType={offerType}
                      offerId={offerId}
                      offerTitle={detail.title}
                      offerSubtitle={detail.subtitle}
                      offerPriceInfo={detail.priceInfo}
                      offerPriceCaption={detail.priceCaption}
                      packageId={detail.apiId}
                      regularPackage={detail}
                      packageSlug={detail.slug}
                      packageType={detail.type}
                      maxGuests={detail.maxGuests}
                      includedGuests={detail.includedGuests}
                      initialCheckInDate={prefillCheckInDate}
                      initialCheckOutDate={prefillCheckOutDate}
                      initialGuests={prefillGuests}
                    />
                  </aside>
                  <div className="min-w-0 space-y-8">
                    <IncludedAccommodations key={detail.apiId} requirements={detail.requirements} />
                    <PackageOfferDetailsList details={detail.details} />
                  </div>
                </div>
              ) : null}
            </>
          ) : null}
        </section>
      </main>
      <LandingFooter />
    </div>
  )
}

export default function PackageOfferDetailsPage() {
  const { offerId } = useParams()
  return <PackageOfferDetails key={offerId} />
}
