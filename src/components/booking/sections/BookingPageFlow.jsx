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
  const actionButtonClass =
    'inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-[10px] border border-ink/25 bg-white px-3.5 py-2 text-ink disabled:cursor-not-allowed disabled:opacity-50 max-[900px]:w-full'
  const primaryActionClass = `${actionButtonClass} border-transparent bg-cyan text-white`

  return (
    <main className="px-5 pt-28 pb-7 max-[900px]:px-4 max-[900px]:pt-[104px] max-[900px]:pb-6">
      <section className="mx-auto w-full max-w-[980px]" aria-labelledby="booking-heading">
        <p className="text-xs tracking-[.2em] text-ink/60 uppercase">Reservation</p>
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
          <form
            className="rounded-[20px] border border-ink/10 bg-white p-[18px] shadow-[0_18px_48px_rgba(0,0,0,.08)]"
            onSubmit={submitBooking}
          >
            <BookingStepsIndicator step={step} />

            <div className="rounded-[14px] border border-ink/10 bg-[rgba(246,251,255,.82)] p-3.5">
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
