import { formatMoney } from '../offers/utils/public-package'

const allocationType = {
  PACKAGE: 'Package',
  ENTRANCE: 'Entrance',
  EXTRA: 'Extra',
}

export default function VoucherPricingEvidence({ pricing, requestedCode = '' }) {
  if (!pricing) return null
  const voucher = pricing.voucher
  const allocations = Array.isArray(pricing.discountAllocations) ? pricing.discountAllocations : []
  if (
    !voucher &&
    pricing.discountAmount == null &&
    allocations.length === 0 &&
    !requestedCode.trim()
  )
    return null
  return (
    <section
      className="mt-4 rounded-xl border border-ink/10 bg-cream/40 p-3 text-sm"
      aria-label="Voucher pricing"
    >
      <h3 className="font-semibold text-ink">Voucher pricing</h3>
      {voucher ? (
        <p className="mt-2 text-ink/75">
          Server quote includes code: <strong>{voucher.code}</strong> ·{' '}
          {voucher.applicationBasis === 'PER_NIGHT' ? 'Per charged night' : 'Subtotal'} ·{' '}
          {voucher.chargeScope === 'PACKAGE_AND_EXTRAS'
            ? 'Package and eligible extras'
            : 'Package charges'}
        </p>
      ) : (
        <p className="mt-2 text-ink/65">
          {requestedCode.trim()
            ? `The server quote did not include an applied voucher for ${requestedCode.trim().toUpperCase()}.`
            : 'No voucher discount is recorded.'}
        </p>
      )}
      {pricing.discountAmount != null ? (
        <p className="mt-2 text-ink">
          Discount: <strong>{formatMoney(pricing.discountAmount)}</strong>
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
                  <span className="block text-xs">Eligible {formatMoney(row.eligibleAmount)}</span>
                </span>
                <strong className="text-ink">−{formatMoney(row.discountAmount)}</strong>
              </li>
            )
          })}
        </ul>
      ) : null}
    </section>
  )
}
