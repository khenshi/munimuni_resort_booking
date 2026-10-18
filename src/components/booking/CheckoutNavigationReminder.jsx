import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

export default function CheckoutNavigationReminder({ expiresAt, onDismiss }) {
  const { pathname } = useLocation()
  const hasLeftCheckout = useRef(false)

  useEffect(() => {
    if (pathname !== '/booking') hasLeftCheckout.current = true
    if (
      pathname === '/booking-confirmation' ||
      (pathname === '/booking' && hasLeftCheckout.current)
    )
      onDismiss()
  }, [pathname, onDismiss])

  useEffect(() => {
    const remaining = Date.parse(expiresAt) - Date.now()
    const timeout = window.setTimeout(onDismiss, Math.max(0, Math.min(8000, remaining)))
    return () => window.clearTimeout(timeout)
  }, [expiresAt, onDismiss])

  return (
    <aside
      aria-label="Checkout reminder"
      className="fixed right-4 bottom-4 z-[60] flex w-[calc(100%-32px)] max-w-[460px] items-start gap-3 rounded-[14px] border border-ink/10 bg-white py-3 pr-2 pl-4 text-ink shadow-lg sm:right-6 sm:bottom-6"
    >
      <p role="status" className="m-0 flex-1 self-center text-sm leading-relaxed">
        Your checkout remains reserved until the timer ends. You can return to finish payment.
      </p>
      <button
        type="button"
        aria-label="Dismiss checkout reminder"
        className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-ink/60 hover:bg-sand-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
        onClick={onDismiss}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="m6 6 12 12M6 18 18 6" />
        </svg>
      </button>
    </aside>
  )
}
