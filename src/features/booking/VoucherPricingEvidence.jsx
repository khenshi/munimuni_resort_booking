import { formatMoney } from '../offers/utils/public-package'

const allocationType = {
  PACKAGE: 'Package',
  ENTRANCE: 'Entrance',
  EXTRA: 'Extra',
}

export default function VoucherPricingEvidence({ pricing, requestedCode = '', compact = false }) {
  if (!pricing) return null
  const voucher = pricing.voucher
  const allocations = Array.isArray(pricing.discountAllocations) ? pricing.discountAllocations : []
  if (
    !voucher &&
    (pricing.discountAmount == null || /^0(?:\.0+)?$/.test(pricing.discountAmount)) &&
    allocations.length === 0 &&
    !requestedCode.trim()
  )
    return null
  return (
    <details
      className="group/discount my-4 rounded-xl border border-ocean/15 bg-ocean/[.035] p-3 text-[13px]"
      open={!compact}
      aria-label="Voucher pricing"
    >
      <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="block font-semibold text-ink">
            {voucher ? 'Voucher applied' : 'Voucher discount'}
          </span>
          {voucher ? (
            <span className="mt-0.5 block break-all text-xs font-medium text-ocean">
              {voucher.code}
            </span>
          ) : null}
        </span>
        <span className="flex shrink-0 items-center gap-2 font-semibold text-ocean">
          {pricing.discountAmount != null ? `−${formatMoney(pricing.discountAmount)}` : 'Details'}
          <svg
            className="size-3.5 group-open/discount:rotate-180"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </summary>
      <div className="mt-3 border-t border-ocean/10 pt-3">
        {voucher ? (
          <p className="text-xs leading-relaxed text-ink/65">
            {voucher.applicationBasis === 'PER_NIGHT' ? 'Per charged night' : 'Subtotal'} ·{' '}
            {voucher.chargeScope === 'PACKAGE_AND_EXTRAS'
              ? 'Package and eligible extras'
              : 'Package charges'}
          </p>
        ) : requestedCode.trim() ? (
          <p className="text-xs leading-relaxed text-ink/65">
            Code {requestedCode.trim().toUpperCase()} has not been applied to this quote.
          </p>
        ) : null}
        {allocations.length ? (
          <ul className="mt-2 grid gap-2" aria-label="Saved discount allocation breakdown">
            {allocations.map((row, index) => {
              const identified = Boolean(row.type || row.lineId)
              return (
                <li
                  className="flex flex-wrap justify-between gap-x-3 gap-y-1 border-t border-ink/10 pt-2"
                  key={`${row.lineId ?? 'aggregate'}-${row.date ?? 'all-dates'}-${index}`}
                >
                  <span className="text-ink/70">
                    {identified
                      ? `${allocationType[row.type] ?? row.type ?? 'Line'}${row.lineId ? ` · ${row.lineId}` : ''}`
                      : 'Aggregate discount'}
                    {row.date ? ` · ${row.date}` : ' · All dates'}
                    <span className="block text-xs">
                      Eligible {formatMoney(row.eligibleAmount)}
                    </span>
                  </span>
                  <strong className="text-ink">−{formatMoney(row.discountAmount)}</strong>
                </li>
              )
            })}
          </ul>
        ) : null}
      </div>
    </details>
  )
}
