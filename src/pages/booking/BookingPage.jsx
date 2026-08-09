import { BookingPageFlow, BookingPageHeader, useBookingPageLogic } from '../../components/booking'
export default function BookingPage() {
  const booking = useBookingPageLogic()

  return (
    <div className="min-h-screen bg-sand-soft">
      <BookingPageHeader detailsTo={booking.detailsTo} />
      <BookingPageFlow {...booking} />
    </div>
  )
}
