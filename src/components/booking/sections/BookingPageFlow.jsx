import BookingStateNotice from './BookingStateNotice'
import BookingStepContent from './BookingStepContent'
import BookingStepsIndicator from '../layout/BookingStepsIndicator'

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
  guestCapacityHint,
  maxAllowedGuests,
  onChange,
  activeDateUnavailable,
}) {
  const actionButtonClass = 'ui-button ui-button-secondary max-[900px]:w-full'
  const primaryActionClass = 'ui-button ui-button-primary max-[900px]:w-full'

  return (
    <main className="px-5 pt-28 pb-7 max-[900px]:px-4 max-[900px]:pt-[104px] max-[900px]:pb-6">
      <section className="mx-auto w-full max-w-[980px]" aria-labelledby="booking-heading">
        <p className="ui-eyebrow">Reservation</p>
        <h1 className="mt-2 mb-[18px] text-[clamp(30px,4vw,44px)] text-ink" id="booking-heading">
          {pageHeading}
        </h1>

        {!selectedOffer ? (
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
          <form className="ui-surface p-[18px]" onSubmit={submitBooking}>
            <BookingStepsIndicator step={step} />

            <div className="ui-surface-muted p-3.5">
              <BookingStepContent
                step={step}
                selectedOffer={selectedOffer}
                formData={formData}
                minCheckInDate={minCheckInDate}
                checkInValidationMessage={checkInValidationMessage}
                guestValidationMessage={guestValidationMessage}
                guestInfoErrors={guestInfoErrors}
                guestCapacityHint={guestCapacityHint}
                maxAllowedGuests={maxAllowedGuests}
                onChange={onChange}
                availabilityMessage={
                  activeDateUnavailable
                    ? `This offer is unavailable on ${formData.checkInDate}. Pick another check-in date to continue.`
                    : ''
                }
              />
            </div>

            <div className="mt-3.5 flex items-center justify-start gap-2.5 max-[900px]:flex-col">
              <button
                type="button"
                className={actionButtonClass}
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
              >
                Previous
              </button>

              {step < 3 ? (
                <button
                  type="button"
                  className={`${primaryActionClass} ml-auto max-[900px]:ml-0`}
                  disabled={!canProceed}
                  onClick={() => setStep((s) => Math.min(3, s + 1))}
                >
                  Next Step
                </button>
              ) : (
                <button
                  type="submit"
                  className={`${primaryActionClass} ml-auto max-[900px]:ml-0`}
                  disabled={!canProceed}
                >
                  Proceed to Payment
                </button>
              )}
            </div>
          </form>
        )}
      </section>
    </main>
  )
}
