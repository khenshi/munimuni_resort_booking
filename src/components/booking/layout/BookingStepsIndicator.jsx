import { stepLabels } from '../utils/booking-utils'

export default function BookingStepsIndicator({ step }) {
  return (
    <ol
      className="mb-3.5 grid list-none grid-cols-3 gap-2.5 p-0 max-[900px]:grid-cols-2"
      aria-label="Booking steps"
    >
      {stepLabels.map((label, index) => {
        const stepNumber = index + 1
        const isDone = stepNumber < step
        const isActive = stepNumber === step
        return (
          <li key={label} className="flex flex-col items-center gap-1.5 text-center">
            <span
              className={`inline-flex size-[34px] items-center justify-center rounded-full border text-sm font-bold ${
                isActive
                  ? 'border-transparent bg-cyan text-white'
                  : isDone
                    ? 'border-cyan/40 bg-cyan/15 text-[#116787]'
                    : 'border-ink/20 bg-white text-ink/80'
              }`}
              aria-hidden="true"
            >
              {stepNumber}
            </span>
            <span className={`text-xs ${isActive || isDone ? 'text-ink' : 'text-ink/65'}`}>
              {label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
