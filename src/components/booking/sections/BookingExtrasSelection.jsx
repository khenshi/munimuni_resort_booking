import { useEffect, useMemo, useState } from 'react'
import { formatMoney } from '../../../features/offers/utils/public-package'
import { getExtraQuantityError, isQuantityExtra } from '../utils/booking-extras-utils'

const pricingModeCopy = {
  FLAT: 'One-time fee',
  PER_GUEST: 'Per guest',
  PER_NIGHT: 'Per night',
  PER_QUANTITY: 'Per quantity',
}
const noop = () => {}

export default function BookingExtrasSelection({
  extras = [],
  selectedExtras = [],
  onChange = noop,
  isLoading,
  error,
  onRetry = noop,
  onQuantityValidityChange = noop,
  fieldError,
}) {
  const [quantityDrafts, setQuantityDrafts] = useState({})
  const selectedById = useMemo(
    () => new Map(selectedExtras.map((selection) => [selection.extraId, selection])),
    [selectedExtras],
  )

  useEffect(() => {
    const errors = extras
      .filter((extra) => isQuantityExtra(extra) && selectedById.has(extra.id))
      .map((extra) =>
        getExtraQuantityError(
          quantityDrafts[extra.id] ?? selectedById.get(extra.id).quantity,
          extra.maxQuantity,
        ),
      )
    onQuantityValidityChange(!errors.some(Boolean))
  }, [extras, quantityDrafts, selectedById, onQuantityValidityChange])

  const toggleExtra = (extra) => {
    const selected = selectedById.has(extra.id)
    const next = selectedExtras.filter((selection) => selection.extraId !== extra.id)
    if (!selected) {
      next.push({ extraId: extra.id, ...(isQuantityExtra(extra) ? { quantity: 1 } : {}) })
      if (isQuantityExtra(extra)) setQuantityDrafts((current) => ({ ...current, [extra.id]: '1' }))
    }
    onChange(next)
  }

  const updateQuantity = (extra, value) => {
    setQuantityDrafts((current) => ({ ...current, [extra.id]: value }))
    const errorMessage = getExtraQuantityError(value, extra.maxQuantity)
    onQuantityValidityChange(!errorMessage)
    if (errorMessage) return
    onChange(
      selectedExtras.map((selection) =>
        selection.extraId === extra.id ? { extraId: extra.id, quantity: Number(value) } : selection,
      ),
    )
  }

  return (
    <section aria-labelledby="booking-extras-heading">
      <header className="mb-4">
        <p className="ui-eyebrow">Optional extras</p>
        <h3 className="mt-1 font-display text-[22px] text-ink" id="booking-extras-heading">
          Make your stay more comfortable
        </h3>
        <p className="mt-1 text-sm leading-[1.6] text-ink/60">
          Prices here describe the current options. Your updated quote confirms the actual total.
        </p>
      </header>

      {isLoading ? (
        <p className="rounded-[14px] bg-white p-4 text-sm text-ink/60" role="status">
          Loading available extras…
        </p>
      ) : error ? (
        <div className="rounded-[14px] border border-red-200 bg-red-50 p-4" role="alert">
          <p className="text-sm text-red-800">{error}</p>
          <button className="ui-button ui-button-secondary mt-3" type="button" onClick={onRetry}>
            Try again
          </button>
        </div>
      ) : !extras.length ? (
        <p className="rounded-[14px] bg-white p-4 text-sm leading-[1.6] text-ink/60">
          No optional extras are currently available for this package.
        </p>
      ) : (
        <div className="grid gap-3">
          {extras.map((extra) => {
            const selected = selectedById.get(extra.id)
            const isQuantity = isQuantityExtra(extra)
            const quantity = quantityDrafts[extra.id] ?? selected?.quantity ?? 1
            const quantityError =
              selected && isQuantity ? getExtraQuantityError(quantity, extra.maxQuantity) : ''
            return (
              <article
                className={`rounded-[14px] border bg-white p-4 transition-colors ${
                  selected ? 'border-cyan/40 bg-cyan/[.04]' : 'border-ink/10'
                }`}
                key={extra.id}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h4 className="font-display text-lg text-ink">{extra.name}</h4>
                    {extra.description ? (
                      <p className="mt-1 text-sm leading-[1.55] text-ink/60">{extra.description}</p>
                    ) : null}
                    <p className="mt-2 text-xs font-semibold tracking-[.08em] text-ink/50 uppercase">
                      {formatMoney(extra.price)} · {pricingModeCopy[extra.pricingMode]}
                    </p>
                  </div>
                  <button
                    className={`ui-button min-h-9 ${
                      selected ? 'ui-button-secondary' : 'ui-button-primary'
                    }`}
                    type="button"
                    aria-pressed={Boolean(selected)}
                    onClick={() => toggleExtra(extra)}
                  >
                    {selected ? 'Remove' : 'Add'}
                  </button>
                </div>

                {selected && isQuantity ? (
                  <label
                    className="ui-label mt-4 block max-w-[180px]"
                    htmlFor={`extra-${extra.id}`}
                  >
                    Quantity
                    <input
                      className="ui-field mt-1"
                      id={`extra-${extra.id}`}
                      type="number"
                      inputMode="numeric"
                      min="1"
                      max={extra.maxQuantity}
                      step="1"
                      value={quantity}
                      onChange={(event) => updateQuantity(extra, event.target.value)}
                      aria-invalid={Boolean(quantityError)}
                      aria-describedby={quantityError ? `extra-${extra.id}-error` : undefined}
                    />
                    {quantityError ? (
                      <p
                        className="ui-field-error mt-1"
                        id={`extra-${extra.id}-error`}
                        role="alert"
                      >
                        {quantityError}
                      </p>
                    ) : (
                      <p className="mt-1 text-xs text-ink/50">Maximum {extra.maxQuantity}</p>
                    )}
                  </label>
                ) : null}
              </article>
            )
          })}
        </div>
      )}
      {fieldError ? (
        <p className="ui-field-error mt-3" role="alert">
          {fieldError}
        </p>
      ) : null}
    </section>
  )
}
