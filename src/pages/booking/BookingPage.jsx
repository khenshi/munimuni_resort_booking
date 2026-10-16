import { LandingFooter } from '../../components/landing'
import { BookingPageFlow, BookingPageHeader, useBookingPageLogic } from '../../components/booking'
export default function BookingPage() {
  const booking = useBookingPageLogic()

  return (
    <div className="inner-page-shell bg-[#fafbfc]" id="top">
      <BookingPageHeader detailsTo={booking.detailsTo} />
      <BookingPageFlow {...booking} />
      <LandingFooter />
    </div>
  )
}
