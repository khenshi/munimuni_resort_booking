import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import BookingStateNotice from './BookingStateNotice'
import BookingStepContent from './BookingStepContent'
import BookingStepsIndicator from '../layout/BookingStepsIndicator'
import BookingReservationSummary from '../layout/BookingReservationSummary'
import { BookingLoadingSkeleton } from '../../shared/loading/LoadingSkeletons'

export default function BookingPageFlow({
  pageHeading,
  selectedOffer,
  prefilledCheckInDate,
  isMissingPrefilledDate,
  prefilledDateUnavailable,
  formData,
  step,
  setStep,
  submitBooking,
  canProceed,
  minCheckInDate,
  checkInValidationMessage,
  guestValidationMessage,
  guestInfoErrors,
  paymentErrors,
  guestCapacityHint,
  maxAllowedGuests,
  onChange,
  activeDateUnavailable,
  detailsTo,
  isLoadingOffer,
  loadError,
  availabilityMessage,
  isCheckingAvailability,
  endDateError,
  submitError,
  isSubmitting,
  quote,
  bookingExtras,
  isLoadingExtras,
  extrasError,
  retryBookingExtras,
  onExtraQuantityValidityChange,
  extrasFieldError,
}) {
  const formRef = useRef(null)
  const navigate = useNavigate()
  const actionButtonClass = 'ui-button ui-button-secondary max-[900px]:w-full'
  const primaryActionClass =
    'ui-button ui-button-primary min-w-[180px] max-[900px]:min-w-0 max-[900px]:w-full'

  const scrollToForm = () => {
    window.requestAnimationFrame(() => {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      formRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      })
    })
  }

  const moveToStep = (direction) => {
    if (isSubmitting) return
    if (direction > 0 && !canProceed) return
    setStep((currentStep) => Math.min(4, Math.max(1, currentStep + direction)))
    scrollToForm()
  }

  const editStep = (targetStep) => {
    if (isSubmitting) return
    setStep(targetStep)
    scrollToForm()
  }

  const handlePrevious = () => {
    if (isSubmitting) return
    if (step > 1) {
      moveToStep(-1)
      return
    }

    navigate(-1)
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: 'auto' }))
    })
  }

  const handleFormSubmit = (event) => {
    event.preventDefault()
    if (step < 4) {
      if (canProceed && !isSubmitting) {
        moveToStep(1)
      }
    } else {
      submitBooking(event)
    }
  }

  return (
    <main className="inner-page-container pt-28 pb-9 max-[900px]:pt-[104px] max-[900px]:pb-6">
      <section className="w-full" aria-labelledby="booking-heading">
        <p className="ui-eyebrow">Reservation</p>
        <h1 className="mt-2 mb-[18px] text-[clamp(30px,4vw,44px)] text-ink" id="booking-heading">
          {pageHeading}
        </h1>

        {isLoadingOffer ? (
          <BookingLoadingSkeleton />
        ) : loadError ? (
          <BookingStateNotice
            title="Package unavailable"
            message={loadError}
            actionTo="/packages"
            actionLabel="Browse Packages"
          />
        ) : !selectedOffer ? (
          <BookingStateNotice
            title="No selected offer yet"
            message="Please choose an offer first so we can pre-fill your booking details."
            actionTo="/packages"
            actionLabel="Browse Offers"
          />
        ) : isMissingPrefilledDate ? (
          <BookingStateNotice
            title="Select date first"
            message="Please choose a check-in date from the offers page before continuing to booking."
            actionTo="/packages"
            actionLabel="Choose Date"
          />
        ) : prefilledDateUnavailable ? (
          <BookingStateNotice
            title="Selected date is unavailable"
            message={`The selected offer is not available on ${prefilledCheckInDate}. Please choose another date before booking.`}
            actionTo="/packages"
            actionLabel="Choose Another Date"
          />
        ) : (
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(290px,360px)] items-start gap-6 max-[980px]:grid-cols-1 max-[980px]:gap-4">
            <form
              className="ui-surface min-w-0 scroll-mt-[104px] p-[18px] max-[560px]:p-4"
              onSubmit={handleFormSubmit}
              ref={formRef}
            >
              <BookingStepsIndicator step={step} onStepClick={editStep} />

              <fieldset disabled={isSubmitting} className="ui-surface-muted min-w-0 p-3.5">
                <BookingStepContent
                  quote={quote}
                  step={step}
                  selectedOffer={selectedOffer}
                  formData={formData}
                  minCheckInDate={minCheckInDate}
                  checkInValidationMessage={checkInValidationMessage}
                  guestValidationMessage={guestValidationMessage}
                  guestInfoErrors={guestInfoErrors}
                  paymentErrors={paymentErrors}
                  guestCapacityHint={guestCapacityHint}
                  maxAllowedGuests={maxAllowedGuests}
                  isCheckingAvailability={isCheckingAvailability}
                  endDateError={endDateError}
                  onChange={onChange}
                  onEditStep={editStep}
                  bookingExtras={bookingExtras}
                  isLoadingExtras={isLoadingExtras}
                  extrasError={extrasError}
                  onRetryExtras={retryBookingExtras}
                  onExtraQuantityValidityChange={onExtraQuantityValidityChange}
                  extrasFieldError={extrasFieldError}
                  availabilityMessage={
                    activeDateUnavailable
                      ? availabilityMessage ||
                        'This package is unavailable for the selected details.'
                      : isCheckingAvailability
                        ? 'Checking current availability…'
                        : availabilityMessage
                  }
                />
              </fieldset>

              {step >= 3 && availabilityMessage ? (
                <p className="ui-field-error mt-4" role="alert">
                  {availabilityMessage}
                </p>
              ) : null}

              {submitError ? (
                <p
                  className="ui-field-error mt-4 rounded-lg border border-red-200 bg-red-50 p-3"
                  role="alert"
                >
                  {submitError}
                </p>
              ) : null}

              <div className="mt-5 flex items-center gap-3 border-t border-ink/10 pt-4 max-[900px]:sticky max-[900px]:bottom-0 max-[900px]:z-20 max-[900px]:grid max-[900px]:grid-cols-[minmax(0,.72fr)_minmax(0,1.28fr)] max-[900px]:rounded-[14px] max-[900px]:border max-[900px]:border-ink/10 max-[900px]:bg-white/95 max-[900px]:p-2.5 max-[900px]:shadow-[0_-10px_30px_rgba(22,32,51,.08)] max-[900px]:backdrop-blur-md">
                <button
                  type="button"
                  className={actionButtonClass}
                  onClick={handlePrevious}
                  disabled={isSubmitting}
                >
                  <span aria-hidden="true">←</span> Previous
                </button>

                {step < 4 ? (
                  <button
                    key="continue"
                    type="button"
                    className={`${primaryActionClass} ml-auto max-[900px]:ml-0`}
                    disabled={!canProceed || isSubmitting}
                    onClick={() => moveToStep(1)}
                  >
                    Continue <span aria-hidden="true">→</span>
                  </button>
                ) : (
                  <button
                    key="submit"
                    type="submit"
                    className={`${primaryActionClass} ml-auto max-[900px]:ml-0`}
                    disabled={!canProceed || isSubmitting}
                  >
                    {isSubmitting ? 'Submitting for review…' : 'Submit booking and payment'}{' '}
                    <span aria-hidden="true">→</span>
                  </button>
                )}
              </div>
            </form>

            <div className="max-[980px]:order-first">
              <BookingReservationSummary
                selectedOffer={selectedOffer}
                formData={formData}
                detailsTo={detailsTo}
                quote={quote}
                isLoadingQuote={isCheckingAvailability}
              />
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
