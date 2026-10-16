// Shared Tailwind recipes keep the booking surfaces and breakpoints consistent.
export const bookingPanelClass =
  'min-w-0 overflow-hidden rounded-[20px] border border-ink/10 bg-white'

export const bookingGridClass =
  'grid grid-cols-[minmax(0,1fr)_344px] grid-rows-[min-content_1fr] items-start gap-4 max-[980px]:grid-cols-1 max-[980px]:grid-rows-none'

export const bookingFormClass =
  'col-start-1 min-w-0 max-[980px]:col-start-auto max-[980px]:row-start-3'

export const bookingSummaryPositionClass =
  'sticky top-[88px] col-start-2 row-span-2 row-start-1 min-w-0 max-[980px]:static max-[980px]:col-start-auto max-[980px]:row-span-1 max-[980px]:row-start-2'

export const bookingDisclosureClass =
  'flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 text-[14px] leading-6 text-ink focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-cyan [&::-webkit-details-marker]:hidden [&>span]:text-[17px]'
