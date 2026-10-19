import {
  bookingGridClass,
  bookingPanelClass,
  bookingFormClass,
  bookingSummaryPositionClass,
} from '../../booking/layout/booking-styles'
function SkeletonBlock({ className = '' }) {
  return (
    <span
      className={`block animate-pulse rounded-lg bg-ink/[.09] ${className}`}
      aria-hidden="true"
    />
  )
}

export function OffersLoadingSkeleton() {
  return (
    <div className="space-y-5" role="status" aria-live="polite" aria-label="Loading offers">
      <span className="sr-only">Loading offers</span>
      <div className="rounded-[20px] border border-ink/10 bg-white p-5 shadow-[0_12px_32px_rgba(22,32,51,.05)] md:p-6">
        <SkeletonBlock className="h-6 w-44" />
        <SkeletonBlock className="mt-2 h-4 w-full max-w-[430px]" />
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 min-[900px]:grid-cols-3">
          <SkeletonBlock className="h-11" />
          <SkeletonBlock className="h-11" />
          <SkeletonBlock className="h-11" />
        </div>
      </div>
      <div className="grid gap-4">
        {[1, 2, 3].map((item) => (
          <div className="package-card" key={item}>
            <div className="package-card-left">
              <SkeletonBlock className="package-card-photo" />
              <div className="package-card-details space-y-3">
                <SkeletonBlock className="h-5 w-28" />
                <SkeletonBlock className="h-7 w-3/4" />
                <SkeletonBlock className="h-4 w-full" />
                <SkeletonBlock className="h-4 w-2/3" />
              </div>
            </div>
            <div className="package-card-actions space-y-3">
              <SkeletonBlock className="h-7 w-3/4" />
              <SkeletonBlock className="h-11 w-full" />
              <SkeletonBlock className="h-11 w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function BookingLoadingSkeleton() {
  return (
    <div
      className={bookingGridClass}
      role="status"
      aria-live="polite"
      aria-label="Loading booking form"
    >
      <span className="sr-only">Loading booking form</span>
      <div className={`${bookingPanelClass} col-start-1 flex gap-5 p-5 max-[980px]:row-start-1`}>
        <SkeletonBlock className="h-32 w-1/3" />
        <div className="flex-1 space-y-3">
          <SkeletonBlock className="h-5 w-4/5" />
          <SkeletonBlock className="h-4 w-1/2" />
          <SkeletonBlock className="h-4 w-2/3" />
        </div>
      </div>
      <div className={`${bookingFormClass} space-y-3`}>
        <div className={`${bookingPanelClass} p-5`}>
          <div className="mb-5 grid grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((item) => (
              <SkeletonBlock className="h-8" key={item} />
            ))}
          </div>
          <SkeletonBlock className="h-8 w-1/2" />
          <div className="mt-5 space-y-4 border-t border-ink/15 pt-5">
            <SkeletonBlock className="h-12 w-full" />
            <SkeletonBlock className="h-40 w-full" />
            <SkeletonBlock className="h-12 w-2/3" />
          </div>
        </div>
      </div>
      <div className={`${bookingSummaryPositionClass} ${bookingPanelClass} p-5`}>
        <SkeletonBlock className="h-6 w-3/4" />
        <div className="mt-5 space-y-4">
          <SkeletonBlock className="h-4 w-full" />
          <SkeletonBlock className="h-4 w-1/2" />
          <SkeletonBlock className="h-24 w-full" />
          <SkeletonBlock className="h-12 w-full" />
        </div>
      </div>
    </div>
  )
}

export function PackageDetailsLoadingSkeleton() {
  return (
    <div
      className="space-y-8"
      role="status"
      aria-live="polite"
      aria-label="Loading package details"
    >
      <span className="sr-only">Loading package details</span>
      <div className="border-b border-ink/10 pb-8">
        <SkeletonBlock className="h-10 w-3/4 max-w-[680px]" />
        <SkeletonBlock className="mt-3 h-4 w-full max-w-[460px]" />
        <SkeletonBlock className="mt-4 h-7 w-56" />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_360px] items-start gap-8 max-[980px]:grid-cols-1">
        <div className="min-w-0 space-y-4">
          <SkeletonBlock className="aspect-[16/10] w-full rounded-[20px] max-[560px]:aspect-[4/3]" />
          <div className="grid grid-cols-4 gap-2.5">
            {[1, 2, 3, 4].map((item) => (
              <SkeletonBlock className="aspect-[4/3]" key={item} />
            ))}
          </div>
        </div>
        <div className="rounded-[20px] border border-ink/10 bg-white p-6">
          <SkeletonBlock className="h-7 w-40" />
          <SkeletonBlock className="mt-3 h-6 w-3/4" />
          <SkeletonBlock className="mt-6 h-72 w-full" />
          <div className="mt-4 grid grid-cols-2 gap-4">
            <SkeletonBlock className="h-11" />
            <SkeletonBlock className="h-11" />
          </div>
          <SkeletonBlock className="mt-5 h-12 w-full" />
        </div>
      </div>
    </div>
  )
}
