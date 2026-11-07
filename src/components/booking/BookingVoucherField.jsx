export default function BookingVoucherField({ id = 'voucherCode', value = '', onChange, error }) {
  return (
    <details className="group/voucher min-w-0" open={Boolean(error)}>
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
        <input
          id={id}
          className="ui-field text-[13px] uppercase"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Enter voucher code"
          autoComplete="off"
          aria-invalid={Boolean(error)}
          aria-describedby={`${id}-${error ? 'error' : 'help'}`}
        />
        <p id={`${id}-help`} className="text-xs leading-relaxed text-ink/60">
          Price updates automatically.
        </p>
        {error ? (
          <p className="ui-field-error" id={`${id}-error`} role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </details>
  )
}
