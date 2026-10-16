import BookingStepStayDetails from './BookingStepStayDetails'
import BookingStepExtras from './BookingStepExtras'
import BookingStepGuestInfo from './BookingStepGuestInfo'
import BookingStepPayment from './BookingStepPayment'

export default function BookingStepContent(props) {
  const { step } = props

  if (step === 1) return <BookingStepStayDetails {...props} embedded />
  if (step === 2) return <BookingStepExtras {...props} embedded />
  if (step === 3) return <BookingStepGuestInfo {...props} embedded />
  return <BookingStepPayment {...props} embedded />
}
