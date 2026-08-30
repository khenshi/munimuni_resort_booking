import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { getPackage } from '../../api/packages'
import { publicErrorMessage } from '../../api/client'
import { packagePriceLabel, toOffer } from '../../features/offers/utils/public-package'
import {
  PackageOfferDateEditor,
  PackageOfferDetailsCard,
  PackageOfferDetailsList,
  PackageOfferGallerySection,
} from '../../components/packages/details'

export default function PackageOfferDetailsPage() {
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
        const galleryImages = [
          ...(item.images ?? []),
          ...(item.requirements ?? []).flatMap(
            (requirement) => requirement.accommodationType.images ?? [],
          ),
        ].map((image) => image.url)
        setDetail({
          ...offer,
          title: item.name,
          subtitle: item.description || item.shortDescription || '',
          priceInfo: packagePriceLabel(item),
          details: item.inclusions,
          requirements: item.requirements,
          galleryImages,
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
    <div className="inner-page-shell">
      <main className="inner-page-container min-h-screen pt-[108px] pb-9 max-[860px]:pt-[104px] max-[860px]:pb-6">
        <section className="mt-5 flex flex-col" aria-labelledby="offer-detail-heading">
          {isLoading ? (
            <div className="rounded-[24px] border border-ink/10 bg-white p-8" role="status">
              <p className="ui-eyebrow">Package details</p>
              <p className="mt-3 text-sm text-ink/60">Loading the latest package information…</p>
            </div>
          ) : null}
          {error ? (
            <p className="ui-field-error" role="alert">
              {error}
            </p>
          ) : null}
          {!isLoading && !error ? (
            <>
              <PackageOfferDetailsCard detail={detail} headingId="offer-detail-heading" />

              {detail ? (
                <div className="mt-8 grid grid-cols-[minmax(0,1.6fr)_minmax(310px,.65fr)] items-start gap-8 max-[980px]:grid-cols-1 max-[980px]:gap-6">
                  <div className="min-w-0">
                    <PackageOfferGallerySection
                      key={`${offerType}-${offerId}`}
                      headingId="offer-gallery-heading"
                      galleryImages={detail.galleryImages}
                    />
                    <PackageOfferDetailsList details={detail.details} />
                  </div>

                  <aside
                    className="sticky top-[96px] max-[980px]:static max-[980px]:order-first"
                    aria-label="Book this offer"
                  >
                    <PackageOfferDateEditor
                      key={`${offerType}-${offerId}-${location.search}`}
                      offerType={offerType}
                      offerId={offerId}
                      offerTitle={detail.title}
                      offerSubtitle={detail.subtitle}
                      offerPriceInfo={detail.priceInfo}
                      packageSlug={detail.slug}
                      packageType={detail.type}
                      maxGuests={detail.maxGuests}
                      includedGuests={detail.includedGuests}
                      initialCheckInDate={prefillCheckInDate}
                      initialCheckOutDate={prefillCheckOutDate}
                      initialGuests={prefillGuests}
                    />
                  </aside>
                </div>
              ) : null}
            </>
          ) : null}
        </section>
      </main>
    </div>
  )
}
