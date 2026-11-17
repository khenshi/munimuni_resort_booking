import { bookingPanelClass } from './booking-styles'
import { stepLabels as defaultStepLabels } from '../utils/booking-utils'

const stepNavClass =
  'flex min-h-11 w-full items-center justify-center gap-2 rounded-[10px] border-0 bg-transparent p-0 text-xs font-medium focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-cyan max-[560px]:flex-col max-[560px]:gap-1.5 max-[560px]:text-[10px]'

const defaultTitles = ['Dates & guests', 'Extras for your stay', 'Your details', 'Review & pay']

export default function BookingStepsIndicator({
  step,
  onStepClick,
  children,
  locked = false,
  stepLabels = defaultStepLabels,
  titles = defaultTitles,
  headingId = 'booking-active-step-heading',
  ariaLabel = 'Booking steps',
}) {
  return (
    <section className={bookingPanelClass} aria-labelledby={headingId}>
      <ol
        className="m-0 grid list-none grid-cols-4 gap-3 px-5 pt-5 pb-4 max-[560px]:gap-1.5 max-[560px]:px-3 max-[560px]:pt-4"
        aria-label={ariaLabel}
      >
        {stepLabels.map((label, index) => {
          const number = index + 1
          const done = number < step
          const active = number === step
          const content = (
            <>
              <span
                className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full border text-[13px] font-medium max-[560px]:size-7 ${active ? 'border-ocean bg-ocean text-white' : done ? 'border-ocean/25 bg-ocean/[.04] text-ocean' : 'border-ink/45'}`}
                aria-hidden="true"
              >
                {done ? '✓' : number}
              </span>
              <span className={active || done ? 'text-ink' : 'text-ink/45'}>{label}</span>
            </>
          )
          return (
            <li key={label} aria-current={active ? 'step' : undefined}>
              {done ? (
                <button
                  type="button"
                  disabled={locked}
                  className={`${stepNavClass} cursor-pointer hover:bg-ink/[.03]`}
                  onClick={() => onStepClick?.(number)}
                  aria-label={`Go back to step ${number}: ${label}`}
                >
                  {content}
                </button>
              ) : (
                <div className={stepNavClass}>{content}</div>
              )}
            </li>
          )
        })}
      </ol>
      <div className="mx-5 border-t border-ink/20 pt-[22px] pb-5 max-[560px]:mx-4 max-[560px]:pt-5 max-[560px]:pb-4">
        <h2
          className={`m-0 font-body text-[22px] leading-snug font-medium tracking-[-.02em] text-ink ${step === 2 ? 'mb-1.5' : 'mb-5'}`}
          id={headingId}
        >
          {titles[step - 1]}
        </h2>
        {children}
      </div>
    </section>
  )
}
