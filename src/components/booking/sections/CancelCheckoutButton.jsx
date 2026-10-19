import { useEffect, useRef, useState } from 'react'

export default function CancelCheckoutButton({ checkout, disabled = false, className = '' }) {
  const [open, setOpen] = useState(false)
  const dialogRef = useRef(null)
  const busy = disabled || checkout.isBusy

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    else if (!open && dialog.open) dialog.close()
  }, [open, checkout.canCancel])

  if (!checkout.canCancel) return null
  return (
    <>
      <button
        type="button"
        className={`ui-button border-red-200 bg-white text-red-700 hover:bg-red-50 ${className}`}
        disabled={busy}
        onClick={() => setOpen(true)}
      >
        Cancel checkout
      </button>
      <dialog
        ref={dialogRef}
        className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-[440px] rounded-[20px] border border-ink/10 bg-white p-6 text-ink shadow-xl backdrop:bg-ink/35 sm:p-7"
        aria-labelledby="cancel-checkout-heading"
        aria-describedby="cancel-checkout-description"
        onCancel={(event) => {
          if (busy) event.preventDefault()
          else setOpen(false)
        }}
        onClose={() => setOpen(false)}
      >
        <h2
          id="cancel-checkout-heading"
          className="m-0 font-body text-[24px] leading-tight font-medium tracking-tight"
        >
          Cancel this checkout?
        </h2>
        <p id="cancel-checkout-description" className="mt-3 text-sm leading-relaxed text-ink/65">
          Only cancel if you haven’t transferred money. This releases your checkout hold. If you
          already paid, keep checkout open to submit your receipt or contact the resort.
        </p>
        {checkout.cancelError ? (
          <p className="ui-field-error mt-4" role="alert">
            {checkout.cancelError}
          </p>
        ) : null}
        <div className="mt-6 grid grid-cols-2 gap-3 max-[380px]:grid-cols-1">
          <button
            type="button"
            className="ui-button ui-button-primary"
            autoFocus
            disabled={busy}
            onClick={() => setOpen(false)}
          >
            Keep checkout
          </button>
          <button
            type="button"
            className="ui-button border-red-200 bg-white text-red-700 hover:bg-red-50"
            disabled={busy}
            onClick={async () => {
              if (await checkout.cancel()) setOpen(false)
            }}
          >
            {busy ? 'Cancelling…' : 'Yes, cancel checkout'}
          </button>
        </div>
      </dialog>
    </>
  )
}
