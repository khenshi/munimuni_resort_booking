export default function BookingGuardPopup({ isOpen, title, message, onClose }) {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[140] flex items-center justify-center bg-[rgba(9,15,24,.5)] p-4"
      role="presentation"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] rounded-2xl border border-cyan/30 bg-white p-5 shadow-[0_20px_50px_rgba(9,15,24,.24)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-guard-popup-title"
        aria-describedby="booking-guard-popup-message"
        onClick={(event) => event.stopPropagation()}
      >
        <h3 className="text-xl text-ink" id="booking-guard-popup-title">
          {title}
        </h3>
        <p
          className="mt-2.5 text-[15px] leading-[1.55] text-ink/80"
          id="booking-guard-popup-message"
        >
          {message}
        </p>
        <button
          type="button"
          className="mt-4 inline-flex cursor-pointer items-center justify-center rounded-[10px] border border-transparent bg-[linear-gradient(135deg,#00a9d8_0%,#0091b8_100%)] px-3.5 py-2.5 font-body text-[13px] font-semibold tracking-[.2px] text-white hover:-translate-y-px hover:shadow-[0_6px_14px_rgba(0,169,216,.3)] focus-visible:border-ink/50 focus-visible:outline-none"
          onClick={onClose}
        >
          Got it
        </button>
      </div>
    </div>
  )
}
