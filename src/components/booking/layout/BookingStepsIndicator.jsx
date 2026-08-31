import { stepLabels } from '../utils/booking-utils'

export default function BookingStepsIndicator({ step, onStepClick }) {
  return (
    <ol className="mb-6 flex list-none items-start p-0 max-[560px]:mb-5" aria-label="Booking steps">
      {stepLabels.map((label, index) => {
        const stepNumber = index + 1
        const isDone = stepNumber < step
        const isActive = stepNumber === step
        return (
          <li
            key={label}
            className={`relative flex flex-1 flex-col items-center gap-2 text-center after:absolute after:top-[17px] after:left-[calc(50%+22px)] after:h-px after:w-[calc(100%-44px)] last:after:hidden ${
              isDone ? 'after:bg-cyan' : 'after:bg-ink/15'
            }`}
            aria-current={isActive ? 'step' : undefined}
          >
            {isDone ? (
              <button
                type="button"
                onClick={() => onStepClick?.(stepNumber)}
                className="group flex cursor-pointer flex-col items-center gap-2 border-0 bg-transparent p-0 transition-opacity hover:opacity-85 focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
                aria-label={`Go back to step ${stepNumber}: ${label}`}
              >
                <span
                  className="relative z-10 inline-flex size-9 items-center justify-center rounded-full border border-cyan bg-white text-sm font-bold text-cyan transition-colors group-hover:bg-cyan group-hover:text-white"
                  aria-hidden="true"
                >
                  ✓
                </span>
                <span className="text-xs font-medium text-ink/75 transition-colors group-hover:text-cyan max-[480px]:text-[10px]">
                  {label}
                </span>
              </button>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <span
                  className={`relative z-10 inline-flex size-9 items-center justify-center rounded-full border text-sm font-bold transition-colors ${
                    isActive
                      ? 'border-cyan bg-cyan text-white shadow-[0_5px_14px_rgba(0,169,216,.28)]'
                      : 'border-ink/15 bg-white text-ink/45'
                  }`}
                  aria-hidden="true"
                >
                  {stepNumber}
                </span>
                <span
                  className={`text-xs font-medium max-[480px]:text-[10px] ${
                    isActive ? 'text-ink' : 'text-ink/45'
                  }`}
                >
                  {label}
                </span>
              </div>
            )}
          </li>
        )
      })}
    </ol>
  )
}
