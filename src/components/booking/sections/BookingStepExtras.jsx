import { useEffect, useMemo, useState } from 'react'
import { formatMoney } from '../../../features/offers/utils/public-package'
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
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-ink/10 pb-5">
        <div>
          <h2 className="font-display text-[26px] text-ink">Enhance your stay</h2>
          <p className="mt-1 text-sm leading-[1.6] text-ink/60">
            Select optional add-ons to customize your stay, or skip ahead if you prefer.
          </p>
        </div>
        {selectedCount > 0 ? (
          <span className="self-center rounded-full border border-cyan/20 bg-cyan/[.08] px-3.5 py-1 text-xs font-semibold text-cyan">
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
            const label =
              cat === 'ALL'
                ? 'All Add-ons'
                : cat === 'ACTIVITIES'
                  ? 'Water Sports & Activities'
                  : 'Dining & Amenities'
            const isActive = activeCategory === cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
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
        <div className="grid grid-cols-2 gap-4 max-[640px]:grid-cols-1">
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
        <div className="grid grid-cols-2 gap-4 max-[640px]:grid-cols-1">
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
                className={`flex flex-col justify-between rounded-[18px] border p-4.5 transition-all duration-200 ${
                  isSelected
                    ? 'border-cyan/45 bg-cyan/[.04] shadow-[0_4px_16px_rgba(0,169,216,0.08)]'
                    : 'border-ink/10 bg-white hover:border-ink/20 hover:shadow-sm'
                }`}
              >
                <div className="flex items-start gap-4">
                  {imageSrc ? (
                    <img
                      src={imageSrc}
                      alt={extra.name}
                      className="size-16 rounded-[14px] object-cover shrink-0 border border-ink/10"
                    />
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <h4 className="font-display text-base leading-tight text-ink font-medium">
                      {extra.name}
                    </h4>
                    <p className="mt-1 text-xs font-semibold text-cyan">
                      {formatMoney(extra.price)}{' '}
                      <span className="font-normal text-ink/50">
                        · {pricingModeCopy[extra.pricingMode] || 'Per stay'}
                      </span>
                    </p>
                    {extra.description ? (
                      <p className="mt-1.5 text-xs leading-relaxed text-ink/60 line-clamp-2">
                        {extra.description}
                      </p>
                    ) : null}
                    {extra.effect === 'EARLY_CHECK_IN' && extra.earlyCheckInTime ? (
                      <p className="mt-1.5 text-[11px] font-medium text-cyan/90">
                        Early check-in from {extra.earlyCheckInTime}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-ink/10 pt-3.5">
                  {isSelected ? (
                    <>
                      {isQuantity ? (
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-ink/60">Qty:</span>
                            <div className="flex items-center rounded-full border border-ink/20 bg-white p-0.5 shadow-sm">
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
                                className="flex size-7 items-center justify-center rounded-full text-xs font-bold text-ink/70 hover:bg-sand-soft hover:text-ink transition cursor-pointer"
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
                                className="w-9 text-center text-xs font-bold text-ink border-0 bg-transparent p-0 focus:outline-none"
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
                                className="flex size-7 items-center justify-center rounded-full text-xs font-bold text-ink/70 hover:bg-sand-soft hover:text-ink disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                                aria-label={`Increase ${extra.name} quantity`}
                              >
                                +
                              </button>
                            </div>
                            {extra.maxQuantity ? (
                              <span className="text-[11px] text-ink/40">
                                (Max {extra.maxQuantity})
                              </span>
                            ) : null}
                          </div>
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
                        className="cursor-pointer rounded-full border border-ink/15 bg-white px-3 py-1 text-xs font-medium text-ink/65 hover:border-red-300 hover:bg-red-50 hover:text-red-700 transition"
                      >
                        Remove
                      </button>
                    </>
                  ) : (
                    <div className="ml-auto">
                      <button
                        type="button"
                        onClick={() => toggleExtra(extra)}
                        className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-cyan/40 bg-cyan/[.08] px-4 py-1.5 text-xs font-semibold text-cyan hover:bg-cyan hover:text-white transition-all shadow-sm"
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
