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
  const actionButtonClass =
    'inline-flex min-h-11 cursor-pointer items-center justify-center rounded-[12px] border border-ink/20 bg-white px-5 py-2.5 font-body text-[13px] font-semibold tracking-[.02em] text-ink transition-all hover:border-cyan hover:bg-cyan/10 max-[900px]:w-full'
  const primaryActionClass =
    'inline-flex min-h-12 cursor-pointer items-center justify-center rounded-[12px] border-0 bg-cyan px-7 font-body text-[13px] font-semibold tracking-[.04em] text-white shadow-[0_10px_24px_rgba(0,139,177,.2)] transition-[transform,background-color,box-shadow] duration-200 hover:-translate-y-px hover:bg-[#009bc7] hover:shadow-[0_14px_28px_rgba(0,139,177,.28)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:transform-none disabled:shadow-none min-w-[180px] max-[900px]:min-w-0 max-[900px]:w-full'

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
    <main className="inner-page-container max-w-[1280px] pt-28 pb-9 max-[900px]:pt-[104px] max-[900px]:pb-6">
      <section className="w-full" aria-labelledby="booking-heading">
        <h1
          className="mb-6 font-display text-[clamp(32px,4vw,44px)] font-medium text-ink"
          id="booking-heading"
        >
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
          <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(420px,480px)] items-start gap-8 max-[1024px]:grid-cols-1 max-[1024px]:gap-6">
            <form
              className="min-w-0 scroll-mt-[104px] rounded-[22px] border border-ink/10 bg-white p-7 shadow-[0_20px_50px_rgba(7,28,34,0.08),0_4px_16px_rgba(0,0,0,0.04)] max-[560px]:p-4.5"
              onSubmit={handleFormSubmit}
              ref={formRef}
            >
              <BookingStepsIndicator step={step} onStepClick={editStep} />

              <fieldset disabled={isSubmitting} className="min-w-0 border-0 p-0">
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
                    {step === 2 &&
                    (!formData.selectedExtras || formData.selectedExtras.length === 0)
                      ? 'Skip to guest details'
                      : 'Continue'}{' '}
                    <span aria-hidden="true">→</span>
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

            <div className="max-[1024px]:order-first">
              <BookingReservationSummary
                selectedOffer={selectedOffer}
                formData={formData}
                detailsTo={detailsTo}
                quote={quote}
                isLoadingQuote={isCheckingAvailability}
                step={step}
              />
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
