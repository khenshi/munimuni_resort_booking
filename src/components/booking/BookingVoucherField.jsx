import { useState } from 'react'

export default function BookingVoucherField({ id = 'voucherCode', value = '', onChange, error }) {
  const [draft, setDraft] = useState(null)
  const [isOpen, setIsOpen] = useState(Boolean(error))
  const inputValue = draft ?? value
  const applyVoucher = () => {
    const code = inputValue.trim().toUpperCase()
    if (code !== value.trim().toUpperCase()) onChange(code)
    setDraft(null)
  }

  return (
    <details
      className="group/voucher min-w-0"
      open={isOpen || Boolean(error)}
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-[13px] font-medium text-ocean focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan [&::-webkit-details-marker]:hidden">
        <svg
          className="size-4 shrink-0 group-open/voucher:rotate-180"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
        {value.trim() ? 'Edit voucher code' : 'Add a voucher code'}
        <span className="font-normal text-ink/45">(optional)</span>
      </summary>
      <div className="mt-2 grid gap-1.5">
        <label className="sr-only" htmlFor={id}>
          Voucher code
        </label>
        <div className="flex items-center gap-2">
          <input
            id={id}
            className="ui-field min-w-0 flex-1 text-[13px] uppercase"
            value={inputValue}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={applyVoucher}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                applyVoucher()
              }
            }}
            placeholder="Enter voucher code"
            autoComplete="off"
            aria-invalid={Boolean(error)}
            aria-describedby={`${id}-${error ? 'error' : 'help'}`}
          />
          <button
            type="button"
            className="ui-button ui-button-secondary shrink-0"
            onClick={applyVoucher}
          >
            Apply
          </button>
        </div>
        {error ? (
          <p className="ui-field-error" id={`${id}-error`} role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </details>
  )
}
