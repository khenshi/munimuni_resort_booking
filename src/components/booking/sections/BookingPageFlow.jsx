import {
  bookingGridClass,
  bookingFormClass,
  bookingSummaryPositionClass,
} from '../layout/booking-styles'
import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import BookingStateNotice from './BookingStateNotice'
import BookingStepContent from './BookingStepContent'
import BookingStepsIndicator from '../layout/BookingStepsIndicator'
import BookingReservationSummary from '../layout/BookingReservationSummary'
import BookingPackageOverview from '../layout/BookingPackageOverview'
import { BookingLoadingSkeleton } from '../../shared/loading/LoadingSkeletons'
import CheckoutHoldNotice from './CheckoutHoldNotice'
import CancelCheckoutButton from './CancelCheckoutButton'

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
  retryQuote,
  quoteError,
  quoteInputError,
  rejectedPaymentRequest,
  onExtraQuantityValidityChange,
  extrasFieldError,
  checkout,
  restartCheckout,
}) {
  const formRef = useRef(null)
  const navigate = useNavigate()
  const actionButtonClass = 'ui-button ui-button-secondary gap-2 max-[900px]:w-full'
  const primaryActionClass =
    'ui-button ui-button-primary min-h-12 min-w-[160px] gap-2 px-5 max-[900px]:min-w-0 max-[900px]:w-full'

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
    <main className="inner-page-container max-w-[1100px] pt-[104px] pb-12 max-[900px]:pt-[90px] max-[900px]:pb-8">
      <section className="w-full" aria-labelledby="booking-heading">
        <h1
          className="m-0 mb-6 font-body text-[26px] leading-tight font-medium tracking-[-.025em] text-ink max-[560px]:text-[23px]"
          id="booking-heading"
        >
          {pageHeading}
        </h1>

        {checkout?.error && !checkout.hold ? (
          <CheckoutHoldNotice checkout={checkout} onRestart={restartCheckout} />
        ) : isLoadingOffer ? (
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
          <div className={bookingGridClass}>
            <BookingPackageOverview selectedOffer={selectedOffer} formData={formData} />
            <form
              className={`${bookingFormClass} scroll-mt-[88px]`}
              onSubmit={handleFormSubmit}
              ref={formRef}
            >
              <BookingStepsIndicator
                step={step}
                onStepClick={editStep}
                locked={Boolean(checkout?.hold) || isSubmitting}
              >
                <fieldset disabled={isSubmitting} className="min-w-0 border-0 p-0">
                  <BookingStepContent
                    quote={quote}
                    checkout={checkout}
                    restartCheckout={restartCheckout}
                    step={step}
                    selectedOffer={selectedOffer}
                    formData={formData}
                    minCheckInDate={minCheckInDate}
                    checkInValidationMessage={checkInValidationMessage}
                    guestValidationMessage={guestValidationMessage}
                    guestInfoErrors={guestInfoErrors}
                    quoteInputError={quoteInputError}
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

                {quoteError ? (
                  <button
                    type="button"
                    className="ui-button ui-button-secondary mt-4"
                    onClick={retryQuote}
                    disabled={isCheckingAvailability || isSubmitting}
                  >
                    Retry availability & price
                  </button>
                ) : null}

                {submitError ? (
                  <p
                    className="ui-field-error mt-4 rounded-lg border border-red-200 bg-red-50 p-3"
                    role="alert"
                  >
                    {submitError}
                  </p>
                ) : null}

                {rejectedPaymentRequest ? (
                  <section
                    className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4"
                    aria-label="Payment proof result"
                  >
                    <h2 className="text-sm font-semibold text-red-900">
                      Payment proof not accepted
                    </h2>
                    <p className="mt-2 text-sm text-red-900">
                      {rejectedPaymentRequest.rejectionCode === 'AMOUNT_MISMATCH'
                        ? 'The submitted amount did not match the required payment.'
                        : 'The payment window had ended when your proof was received.'}
                    </p>
                    <p className="mt-2 text-xs text-red-900/80">
                      No booking or payment was created. The old hold cannot be reused. Check the
                      refreshed quote and start a new checkout if you want to try again. This proof
                      record remains available in booking lookup.
                    </p>
                  </section>
                ) : null}

                <div className="mt-6 flex items-center gap-3 border-t border-ink/12 pt-5 max-[980px]:sticky max-[980px]:bottom-0 max-[980px]:z-20 max-[980px]:grid max-[980px]:grid-cols-[minmax(0,.7fr)_minmax(0,1.3fr)] max-[980px]:bg-white max-[980px]:pt-3 max-[980px]:pb-[max(.75rem,env(safe-area-inset-bottom))]">
                  {checkout?.canCancel ? (
                    <CancelCheckoutButton
                      checkout={checkout}
                      disabled={isSubmitting}
                      className="max-[900px]:w-full"
                    />
                  ) : (
                    <button
                      type="button"
                      className={actionButtonClass}
                      onClick={handlePrevious}
                      disabled={isSubmitting || Boolean(checkout?.hold)}
                    >
                      <span aria-hidden="true">←</span> Previous
                    </button>
                  )}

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
                      {isSubmitting
                        ? checkout?.hold
                          ? 'Submitting for review…'
                          : 'Reserving your booking…'
                        : !checkout?.hold
                          ? 'Proceed to payment'
                          : checkout.recovery?.proofKey
                            ? 'Retry previous submission'
                            : 'Submit payment for review'}{' '}
                      <span aria-hidden="true">→</span>
                    </button>
                  )}
                </div>
              </BookingStepsIndicator>
            </form>

            <div className={bookingSummaryPositionClass}>
              <BookingReservationSummary
                selectedOffer={selectedOffer}
                formData={formData}
                detailsTo={detailsTo}
                quote={quote}
                isLoadingQuote={isCheckingAvailability}
                step={step}
                checkoutLocked={Boolean(checkout?.hold)}
              />
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
