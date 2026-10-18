import { LandingFooter } from '../../components/landing'
import { BookingPageFlow, BookingPageHeader, useBookingPageLogic } from '../../components/booking'
import { isActiveCheckoutHold } from '../../features/booking/checkout-hold'

export default function BookingPage({ onCheckoutNavigation }) {
  const booking = useBookingPageLogic()

  const remindOnNavigation = (event) => {
    if (
      !onCheckoutNavigation ||
      !isActiveCheckoutHold(booking.checkout?.hold) ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return
    const link = event.target.closest?.('a[href]')
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return
    const destination = new URL(link.href, window.location.href)
    if (destination.origin === window.location.origin && destination.pathname !== '/booking')
      onCheckoutNavigation(booking.checkout.hold.expiresAt)
  }

  return (
    <div className="inner-page-shell bg-[#fafbfc]" id="top" onClickCapture={remindOnNavigation}>
      <BookingPageHeader detailsTo={booking.detailsTo} />
      <BookingPageFlow {...booking} />
      <LandingFooter />
    </div>
  )
}
