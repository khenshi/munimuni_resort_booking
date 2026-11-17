import { useEffect, useMemo, useState } from 'react'
import { formatMoney } from '../../../features/offers/utils/public-package'
import { maxBookingExtras } from '../utils/booking-request-utils'
import {
  areSelectedExtraQuantitiesValid,
  getExtraQuantityError,
  isQuantityExtra,
} from '../utils/booking-extras-utils'

import grillerImg from '../../../assets/griller.jpg'
import waterjugImg from '../../../assets/waterjug.jpg'
import orangeKayakImg from '../../../assets/orangekayak.jpg'
import blueKayakImg from '../../../assets/bluekayak.jpg'
import snorkelImg from '../../../assets/snorkling.jpg'
import lifevestImg from '../../../assets/lifevest.jpg'

const pricingModeCopy = {
  FLAT: 'Per stay',
  PER_GUEST: 'Per guest',
  PER_NIGHT: 'Per night',
  PER_QUANTITY: 'Per item',
}

const noop = () => {}

function getExtraImage(extra) {
  const slug = (extra?.slug || '').toLowerCase()
  const name = (extra?.name || '').toLowerCase()
  if (slug.includes('orange') || name.includes('orange')) return orangeKayakImg
  if (slug.includes('blue') || name.includes('blue')) return blueKayakImg
  if (slug.includes('kayak') || name.includes('kayak')) return blueKayakImg
  if (slug.includes('grill') || name.includes('grill')) return grillerImg
  if (slug.includes('snorkel') || name.includes('snorkel')) return snorkelImg
  if (slug.includes('life') || name.includes('life vest')) return lifevestImg
  if (slug.includes('water') || name.includes('water')) return waterjugImg
  return null
}

export default function BookingStepExtras({
  embedded = false,
  bookingExtras = [],
  formData,
  onChange = noop,
  isLoadingExtras,
  extrasError,
  onRetryExtras = noop,
  onExtraQuantityValidityChange = noop,
  extrasFieldError,
  quote,
}) {
  const selectedExtras = useMemo(() => formData?.selectedExtras || [], [formData?.selectedExtras])
  const [quantityDrafts, setQuantityDrafts] = useState({})
  const [activeCategory, setActiveCategory] = useState('ALL')

  const selectedById = useMemo(
    () => new Map(selectedExtras.map((selection) => [selection.extraId, selection])),
    [selectedExtras],
  )
  const selectedCount = selectedExtras.length

  useEffect(() => {
    onExtraQuantityValidityChange(
      areSelectedExtraQuantitiesValid(selectedExtras, bookingExtras, quantityDrafts),
    )
  }, [bookingExtras, onExtraQuantityValidityChange, quantityDrafts, selectedExtras])

  // Filter extras by category if needed
  const categories = useMemo(() => {
    if (!bookingExtras.length) return []
    const set = new Set(['ALL'])
    for (const extra of bookingExtras) {
      const slug = (extra.slug || '').toLowerCase()
      const name = (extra.name || '').toLowerCase()
      if (
        slug.includes('kayak') ||
        name.includes('kayak') ||
        slug.includes('snorkel') ||
        name.includes('snorkel') ||
        slug.includes('vest')
      ) {
        set.add('ACTIVITIES')
      } else if (
        slug.includes('grill') ||
        name.includes('grill') ||
        slug.includes('water') ||
        name.includes('water')
      ) {
        set.add('AMENITIES')
      }
    }
    return Array.from(set)
  }, [bookingExtras])

  const filteredExtras = useMemo(() => {
    if (activeCategory === 'ALL') return bookingExtras
    return bookingExtras.filter((extra) => {
      const slug = (extra.slug || '').toLowerCase()
      const name = (extra.name || '').toLowerCase()
      if (activeCategory === 'ACTIVITIES') {
        return (
          slug.includes('kayak') ||
          name.includes('kayak') ||
          slug.includes('snorkel') ||
          name.includes('snorkel') ||
          slug.includes('vest')
        )
      }
      if (activeCategory === 'AMENITIES') {
        return (
          slug.includes('grill') ||
          name.includes('grill') ||
          slug.includes('water') ||
          name.includes('water')
        )
      }
      return true
    })
  }, [bookingExtras, activeCategory])

  const toggleExtra = (extra) => {
    const selected = selectedById.has(extra.id)
    if (!selected && selectedCount >= maxBookingExtras) return
    const next = selectedExtras.filter((selection) => selection.extraId !== extra.id)
    if (!selected) {
      next.push({ extraId: extra.id, ...(isQuantityExtra(extra) ? { quantity: 1 } : {}) })
      if (isQuantityExtra(extra)) {
        setQuantityDrafts((current) => ({ ...current, [extra.id]: '1' }))
      }
    } else {
      setQuantityDrafts((current) => {
        const updated = { ...current }
        delete updated[extra.id]
        return updated
      })
    }
    onChange('selectedExtras', next)
  }

  const updateQuantity = (extra, value) => {
    setQuantityDrafts((current) => ({ ...current, [extra.id]: value }))
    const errorMessage = getExtraQuantityError(value, extra.maxQuantity)
    if (errorMessage) return
    onChange(
      'selectedExtras',
      selectedExtras.map((selection) =>
        selection.extraId === extra.id ? { extraId: extra.id, quantity: Number(value) } : selection,
      ),
    )
  }

  return (
    <div className="w-full">
      {selectedCount >= maxBookingExtras ? (
        <p className="mb-3 text-sm text-ink/65" role="status">
          You can select up to {maxBookingExtras} extras. Remove one to choose another.
        </p>
      ) : null}
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          {!embedded ? (
            <h2 className="font-display text-[25px] text-ink">Make it your stay</h2>
          ) : null}
          <p className={`${embedded ? 'mt-0' : 'mt-1'} text-sm leading-[1.6] text-ink/60`}>
            Optional extras for your visit.
          </p>
        </div>
        {selectedCount > 0 ? (
          <span className="self-center text-xs font-medium text-ocean">
            {selectedCount} {selectedCount === 1 ? 'add-on' : 'add-ons'} selected
            {quote?.pricing?.extrasSubtotal
              ? ` · ${formatMoney(quote.pricing.extrasSubtotal)}`
              : ''}
          </span>
        ) : null}
      </header>

      {/* Category filters if more than 3 extras */}
      {categories.length > 2 ? (
        <div className="mb-5 flex flex-wrap gap-2">
          {categories.map((cat) => {
            const label = cat === 'ALL' ? 'All' : cat === 'ACTIVITIES' ? 'Activities' : 'Amenities'
            const isActive = activeCategory === cat
            return (
              <button
                aria-pressed={isActive}
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`min-h-11 cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-150 ${
                  isActive
                    ? 'bg-cyan text-white shadow-sm'
                    : 'border border-ink/15 bg-white text-ink/70 hover:border-cyan/40 hover:text-ink'
                }`}
              >
                {label}
              </button>
            )
          })}
        </div>
      ) : null}

      {isLoadingExtras ? (
        <div className="grid grid-cols-1 gap-3 min-[640px]:grid-cols-2">
          <div className="h-32 rounded-[18px] border border-ink/10 bg-sand-soft/50 animate-pulse" />
          <div className="h-32 rounded-[18px] border border-ink/10 bg-sand-soft/50 animate-pulse" />
        </div>
      ) : extrasError ? (
        <div className="rounded-[16px] border border-red-200 bg-red-50/70 p-5 text-sm" role="alert">
          <p className="font-semibold text-red-800">{extrasError}</p>
          <button
            className="mt-3 text-xs font-semibold text-red-800 underline hover:no-underline cursor-pointer"
            type="button"
            onClick={onRetryExtras}
          >
            Retry loading add-ons
          </button>
        </div>
      ) : !bookingExtras.length ? (
        <div className="rounded-[16px] border border-dashed border-ink/15 bg-white/60 p-8 text-center">
          <p className="font-display text-lg text-ink">No add-ons available</p>
          <p className="mt-1 text-xs text-ink/55">
            There are no optional add-ons currently configured for this package.
          </p>
          <p className="mt-4 text-xs font-medium text-ink/60">
            Continue below to enter your guest details.
          </p>
        </div>
      ) : (
        <div
          role="region"
          aria-label="Available booking extras"
          tabIndex={0}
          className="grid max-h-[744px] auto-rows-[minmax(236px,max-content)] grid-cols-1 gap-3 overflow-y-auto overscroll-contain p-1 [scrollbar-gutter:stable] focus-visible:rounded-xl focus-visible:outline-2 focus-visible:outline-cyan max-[980px]:max-h-[58dvh] min-[640px]:grid-cols-2"
        >
          {filteredExtras.map((extra) => {
            const isSelected = selectedById.has(extra.id)
            const isQuantity = isQuantityExtra(extra)
            const quantity = quantityDrafts[extra.id] ?? selectedById.get(extra.id)?.quantity ?? 1
            const quantityError =
              isSelected && isQuantity ? getExtraQuantityError(quantity, extra.maxQuantity) : ''
            const imageSrc = getExtraImage(extra)

            return (
              <article
                key={extra.id}
                className={`flex min-w-0 flex-col gap-3 rounded-[14px] border p-4 transition-colors duration-150 ${
                  isSelected
                    ? 'border-cyan/45 bg-cyan/[.025]'
                    : 'border-ink/10 bg-white hover:border-ink/20'
                }`}
              >
                <div className="flex items-start gap-3">
                  {imageSrc ? (
                    <img
                      src={imageSrc}
                      alt={extra.name}
                      className="size-14 rounded-[10px] object-cover shrink-0 outline outline-1 -outline-offset-1 outline-black/10"
                    />
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <h4 className="text-[15px] leading-snug text-ink font-semibold">
                      {extra.name}
                    </h4>
                    <p className="mt-1.5 text-sm font-medium text-ink">
                      {formatMoney(extra.price)}{' '}
                      <span className="text-[11px] font-normal text-ink/50">
                        · {pricingModeCopy[extra.pricingMode] || 'Per stay'}
                      </span>
                    </p>
                  </div>
                </div>

                {extra.description ? (
                  <p className="text-xs leading-relaxed text-ink/60">{extra.description}</p>
                ) : null}
                {extra.effect === 'EARLY_CHECK_IN' && extra.earlyCheckInTime ? (
                  <p className="text-[11px] font-medium text-cyan/90">
                    Early check-in from {extra.earlyCheckInTime}
                  </p>
                ) : null}

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-ink/[.08] pt-3">
                  {isSelected ? (
                    <>
                      {isQuantity ? (
                        <div className="flex flex-col gap-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="sr-only">Quantity:</span>
                            <div className="flex items-center rounded-[10px] border border-ink/15 bg-white p-0.5">
                              <button
                                type="button"
                                onClick={() => {
                                  const currentVal = Number(quantity)
                                  if (currentVal <= 1) {
                                    toggleExtra(extra)
                                  } else {
                                    updateQuantity(extra, currentVal - 1)
                                  }
                                }}
                                className="flex size-11 items-center justify-center rounded-lg text-sm font-medium text-ink/70 hover:bg-sand-soft hover:text-ink transition-colors duration-150 cursor-pointer"
                                aria-label={`Decrease ${extra.name} quantity`}
                              >
                                −
                              </button>
                              <input
                                type="number"
                                min="1"
                                max={extra.maxQuantity ?? undefined}
                                value={quantity}
                                onChange={(e) => updateQuantity(extra, e.target.value)}
                                className="w-9 rounded-sm border-0 bg-transparent p-0 text-center text-sm font-medium text-ink [appearance:textfield] focus-visible:outline-2 focus-visible:outline-cyan [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-outer-spin-button]:appearance-none"
                                aria-label={`${extra.name} quantity`}
                              />
                              <button
                                type="button"
                                disabled={
                                  extra.maxQuantity !== null &&
                                  Number(quantity) >= extra.maxQuantity
                                }
                                onClick={() => {
                                  const currentVal = Number(quantity)
                                  if (
                                    extra.maxQuantity === null ||
                                    currentVal < extra.maxQuantity
                                  ) {
                                    updateQuantity(extra, currentVal + 1)
                                  }
                                }}
                                className="flex size-11 items-center justify-center rounded-lg text-sm font-medium text-ink/70 hover:bg-sand-soft hover:text-ink disabled:opacity-30 disabled:cursor-not-allowed transition-colors duration-150 cursor-pointer"
                                aria-label={`Increase ${extra.name} quantity`}
                              >
                                +
                              </button>
                            </div>
                          </div>
                          {extra.maxQuantity ? (
                            <span className="text-[10px] text-ink/45">Max {extra.maxQuantity}</span>
                          ) : null}
                          {quantityError ? (
                            <p className="ui-field-error text-[11px]" role="alert">
                              {quantityError}
                            </p>
                          ) : null}
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan">
                          <span className="size-2 rounded-full bg-cyan" /> Selected
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleExtra(extra)}
                        aria-label={`Remove ${extra.name}`}
                        className="min-h-11 cursor-pointer rounded-lg px-3 py-2 text-xs font-medium text-ink/55 transition-colors duration-150 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-cyan"
                      >
                        Remove
                      </button>
                    </>
                  ) : (
                    <div className="w-full">
                      <button
                        type="button"
                        onClick={() => toggleExtra(extra)}
                        disabled={selectedCount >= maxBookingExtras}
                        className="ui-button ui-button-secondary w-full gap-1.5 text-xs"
                      >
                        <span>+</span> Add to stay
                      </button>
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}

      {extrasFieldError ? (
        <p className="ui-field-error mt-4 text-xs" role="alert">
          {extrasFieldError}
        </p>
      ) : null}
    </div>
  )
}
