import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import InnerPageHeader from '../../components/shared/layout/InnerPageHeader'
import ReservationSummary from '../../features/booking/ReservationSummary'

export default function BookingConfirmationPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const reservation = location.state?.reservation
  const lookupEmail = location.state?.lookupEmail
  if (!reservation || !lookupEmail) return <Navigate to="/manage-booking" replace />

  return (
    <div className="inner-page-shell">
      <InnerPageHeader contentClassName="justify-between">
        <button
          className="ui-button ui-button-secondary min-h-9"
          type="button"
          onClick={() => navigate('/')}
        >
          Resort home
        </button>
      </InnerPageHeader>
      <main className="inner-page-container pt-28 pb-12">
        <div className="mx-auto max-w-[780px]">
          <p className="ui-eyebrow">Reservation created</p>
          <h1 className="mt-2 mb-3 text-[clamp(34px,5vw,50px)] text-ink">
            Save your booking reference
          </h1>
          <p className="mb-6 max-w-[680px] leading-[1.7] text-ink/65">
            Take a screenshot now. The resort does not automatically email this reference yet, and
            you need it with your email to restore the booking.
          </p>
          <ReservationSummary reservation={reservation} />
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              className="ui-button ui-button-primary"
              onClick={() =>
                navigate('/manage-booking', {
                  state: {
                    credentials: {
                      bookingReference: reservation.bookingReference,
                      email: lookupEmail,
                    },
                  },
                })
              }
            >
              Continue to payment and guest details
            </button>
            <button
              type="button"
              className="ui-button ui-button-secondary"
              onClick={() => window.print()}
            >
              Print or save
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}
