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
      className="grid grid-cols-[minmax(0,1fr)_minmax(290px,360px)] items-start gap-6 max-[980px]:grid-cols-1 max-[980px]:gap-4"
      role="status"
      aria-live="polite"
      aria-label="Loading booking form"
    >
      <span className="sr-only">Loading booking form</span>
      <div className="ui-surface p-[18px] max-[560px]:p-4">
        <div className="mb-6 flex gap-3">
          {[1, 2, 3].map((item) => (
            <SkeletonBlock className="h-10 flex-1" key={item} />
          ))}
        </div>
        <div className="ui-surface-muted space-y-4 p-4">
          <SkeletonBlock className="h-6 w-40" />
          <div className="grid grid-cols-2 gap-4 max-[720px]:grid-cols-1">
            <SkeletonBlock className="h-11" />
            <SkeletonBlock className="h-11" />
          </div>
          <SkeletonBlock className="h-11 w-2/5" />
        </div>
        <div className="mt-5 flex justify-between border-t border-ink/10 pt-4">
          <SkeletonBlock className="h-10 w-28" />
          <SkeletonBlock className="h-10 w-40" />
        </div>
      </div>
      <div className="ui-surface p-5 max-[980px]:order-first">
        <SkeletonBlock className="h-5 w-36" />
        <SkeletonBlock className="mt-4 h-7 w-3/4" />
        <div className="mt-5 space-y-3">
          <SkeletonBlock className="h-4 w-full" />
          <SkeletonBlock className="h-4 w-4/5" />
          <SkeletonBlock className="h-4 w-2/3" />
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
      <div className="rounded-[26px] bg-ocean p-8 max-[700px]:p-5">
        <SkeletonBlock className="h-4 w-28 bg-white/25" />
        <SkeletonBlock className="mt-4 h-10 w-3/5 bg-white/25" />
        <SkeletonBlock className="mt-4 h-4 w-full max-w-[720px] bg-white/25" />
      </div>
      <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(310px,.65fr)] items-start gap-8 max-[980px]:grid-cols-1 max-[980px]:gap-6">
        <div className="space-y-5">
          <SkeletonBlock className="h-[clamp(240px,34vw,430px)] rounded-[24px]" />
          <SkeletonBlock className="h-7 w-48" />
          <div className="grid grid-cols-2 gap-4 max-[700px]:grid-cols-1">
            {[1, 2, 3, 4].map((item) => (
              <SkeletonBlock className="h-16" key={item} />
            ))}
          </div>
        </div>
        <div className="ui-surface p-5 max-[980px]:order-first">
          <SkeletonBlock className="h-6 w-44" />
          <SkeletonBlock className="mt-5 h-11" />
          <SkeletonBlock className="mt-4 h-11" />
          <SkeletonBlock className="mt-4 h-11" />
          <SkeletonBlock className="mt-5 h-11" />
        </div>
      </div>
    </div>
  )
}
