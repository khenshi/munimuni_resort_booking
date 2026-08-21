import { stepLabels } from '../utils/booking-utils'

export default function BookingStepsIndicator({ step }) {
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
            <span
              className={`relative z-10 inline-flex size-9 items-center justify-center rounded-full border text-sm font-bold transition-colors ${
                isActive
                  ? 'border-cyan bg-cyan text-white shadow-[0_5px_14px_rgba(0,169,216,.28)]'
                  : isDone
                    ? 'border-cyan bg-white text-cyan'
                    : 'border-ink/15 bg-white text-ink/45'
              }`}
              aria-hidden="true"
            >
              {isDone ? '✓' : stepNumber}
            </span>
            <span
              className={`text-xs font-medium max-[480px]:text-[10px] ${
                isActive ? 'text-ink' : isDone ? 'text-ink/75' : 'text-ink/45'
              }`}
            >
              {label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
