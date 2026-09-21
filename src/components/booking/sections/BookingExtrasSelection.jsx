import { useEffect, useMemo, useRef, useState } from 'react'
import { formatMoney } from '../../../features/offers/utils/public-package'
import { getExtraQuantityError, isQuantityExtra } from '../utils/booking-extras-utils'

const pricingModeCopy = {
  FLAT: 'One-time fee',
  PER_GUEST: 'Per guest',
  PER_NIGHT: 'Per night',
  PER_QUANTITY: 'Per quantity',
}
const noop = () => {}

function quantityDraftsFor(selections) {
  return Object.fromEntries(
    selections
      .filter((selection) => selection.quantity !== undefined)
      .map((selection) => [selection.extraId, String(selection.quantity)]),
  )
}

export default function BookingExtrasSelection({
  extras = [],
  selectedExtras = [],
  onChange = noop,
  isLoading,
  error,
  onRetry = noop,
  onQuantityValidityChange = noop,
  fieldError,
  quote,
  isCheckingAvailability,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [quantityDrafts, setQuantityDrafts] = useState({})
  const originalSelections = useRef([])
  const openButtonRef = useRef(null)
  const closeButtonRef = useRef(null)
  const modalRef = useRef(null)
  const onChangeRef = useRef(onChange)
  const selectedExtrasRef = useRef(selectedExtras)
  const selectedById = useMemo(
    () => new Map(selectedExtras.map((selection) => [selection.extraId, selection])),
    [selectedExtras],
  )
  const selectedCount = selectedExtras.length

  useEffect(() => {
    onChangeRef.current = onChange
    selectedExtrasRef.current = selectedExtras
  }, [onChange, selectedExtras])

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

  useEffect(() => {
    if (!isOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        if (
          JSON.stringify(selectedExtrasRef.current) !== JSON.stringify(originalSelections.current)
        ) {
          onChangeRef.current(originalSelections.current)
        }
        setQuantityDrafts(quantityDraftsFor(originalSelections.current))
        setIsOpen(false)
        return
      }
      if (event.key !== 'Tab') return

      const focusableElements = modalRef.current?.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      )
      if (!focusableElements?.length) return
      const firstElement = focusableElements[0]
      const lastElement = focusableElements[focusableElements.length - 1]
      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault()
        lastElement.focus()
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault()
        firstElement.focus()
      }
    }
    const openButton = openButtonRef.current
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKeyDown)
    closeButtonRef.current?.focus()

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
      openButton?.focus()
    }
  }, [isOpen])

  const openModal = () => {
    originalSelections.current = selectedExtras.map((selection) => ({ ...selection }))
    setQuantityDrafts(quantityDraftsFor(selectedExtras))
    setIsOpen(true)
  }

  const closeModal = ({ keepChanges = false } = {}) => {
    if (
      !keepChanges &&
      JSON.stringify(selectedExtras) !== JSON.stringify(originalSelections.current)
    ) {
      onChange(originalSelections.current)
    }
    if (!keepChanges) setQuantityDrafts(quantityDraftsFor(originalSelections.current))
    setIsOpen(false)
  }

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

  const hasQuantityError = extras.some((extra) => {
    if (!isQuantityExtra(extra) || !selectedById.has(extra.id)) return false
    return Boolean(
      getExtraQuantityError(
        quantityDrafts[extra.id] ?? selectedById.get(extra.id).quantity,
        extra.maxQuantity,
      ),
    )
  })

  return (
    <section aria-labelledby="booking-extras-heading">
      <div className="rounded-[14px] border border-cyan/20 bg-[linear-gradient(135deg,rgba(0,169,216,.08),rgba(255,255,255,.92))] p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="ui-eyebrow">Optional extras</p>
            <h3 className="mt-1 font-display text-[22px] text-ink" id="booking-extras-heading">
              Add something extra to your stay
            </h3>
            <p className="mt-1 max-w-[560px] text-sm leading-[1.6] text-ink/60">
              Browse available add-ons and include them in your reservation before payment.
            </p>
            {selectedCount ? (
              <p className="mt-2 text-sm font-semibold text-cyan">
                {selectedCount} {selectedCount === 1 ? 'extra' : 'extras'} selected
                {quote?.pricing?.extrasSubtotal
                  ? ` · ${formatMoney(quote.pricing.extrasSubtotal)}`
                  : ''}
              </p>
            ) : null}
          </div>
          <button
            className="ui-button ui-button-primary shrink-0"
            type="button"
            onClick={openModal}
            ref={openButtonRef}
            disabled={isLoading || Boolean(error) || !extras.length}
          >
            {selectedCount ? 'Manage extras' : 'View extras'}
          </button>
        </div>

        {isLoading ? (
          <p className="mt-3 text-sm text-ink/60" role="status">
            Loading available extras…
          </p>
        ) : error ? (
          <div className="mt-3" role="alert">
            <p className="text-sm text-red-800">{error}</p>
            <button className="ui-button ui-button-secondary mt-2" type="button" onClick={onRetry}>
              Try again
            </button>
          </div>
        ) : !extras.length ? (
          <p className="mt-3 text-sm leading-[1.6] text-ink/60">
            No optional extras are currently available for this package.
          </p>
        ) : null}
        {fieldError ? (
          <p className="ui-field-error mt-3" role="alert">
            {fieldError}
          </p>
        ) : null}
      </div>

      {isOpen ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/55 p-4 backdrop-blur-[2px]"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal()
          }}
        >
          <div
            className="flex max-h-[min(780px,calc(100dvh-32px))] w-full max-w-[780px] flex-col overflow-hidden rounded-[20px] border border-white/30 bg-sand-soft shadow-[0_28px_80px_rgba(0,0,0,.28)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="extras-modal-title"
            aria-describedby="extras-modal-description"
            ref={modalRef}
          >
            <header className="flex items-start justify-between gap-4 border-b border-ink/10 bg-white px-5 py-4 max-[560px]:px-4">
              <div>
                <p className="ui-eyebrow">Customize your reservation</p>
                <h2 className="mt-1 font-display text-[26px] text-ink" id="extras-modal-title">
                  Choose optional extras
                </h2>
                <p
                  className="mt-1 text-sm leading-[1.55] text-ink/60"
                  id="extras-modal-description"
                >
                  Select any add-ons you would like. Prices are confirmed by the updated quote.
                </p>
              </div>
              <button
                className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink/15 bg-white text-xl text-ink transition hover:border-cyan/40 hover:bg-cyan/[.07]"
                type="button"
                aria-label="Close extras without saving changes"
                onClick={() => closeModal()}
                ref={closeButtonRef}
              >
                ×
              </button>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto p-5 max-[560px]:p-4">
              <div className="overflow-hidden rounded-[14px] border border-ink/10 bg-white">
                {extras.map((extra, index) => {
                  const selected = selectedById.get(extra.id)
                  const isQuantity = isQuantityExtra(extra)
                  const quantity = quantityDrafts[extra.id] ?? selected?.quantity ?? 1
                  const quantityError =
                    selected && isQuantity ? getExtraQuantityError(quantity, extra.maxQuantity) : ''
                  return (
                    <article
                      className={`p-4 transition-colors ${
                        index ? 'border-t border-ink/10' : ''
                      } ${selected ? 'bg-cyan/[.05]' : 'bg-white'}`}
                      key={extra.id}
                    >
                      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
                        <div className="min-w-0">
                          <h3 className="font-display text-lg text-ink">{extra.name}</h3>
                          {extra.description ? (
                            <p className="mt-1 text-sm leading-[1.55] text-ink/60">
                              {extra.description}
                            </p>
                          ) : null}
                          <p className="mt-2 text-xs font-semibold tracking-[.06em] text-ink/50 uppercase">
                            {formatMoney(extra.price)} · {pricingModeCopy[extra.pricingMode]}
                          </p>
                        </div>
                        <button
                          className={`ui-button min-h-9 px-3 ${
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
            </div>

            <footer className="border-t border-ink/10 bg-white px-5 py-4 max-[560px]:px-4">
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold tracking-[.1em] text-ink/50 uppercase">
                    Extras summary
                  </p>
                  <p className="mt-1 text-sm text-ink/60">
                    {selectedCount
                      ? `${selectedCount} ${selectedCount === 1 ? 'extra' : 'extras'} selected`
                      : 'No extras selected'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-ink/50">Extras subtotal</p>
                  <p className="mt-1 font-display text-[24px] text-cyan" aria-live="polite">
                    {isCheckingAvailability || (selectedCount && !quote)
                      ? 'Updating…'
                      : formatMoney(quote?.pricing?.extrasSubtotal ?? '0.00')}
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-3 max-[520px]:grid max-[520px]:grid-cols-2">
                <button
                  className="ui-button ui-button-secondary"
                  type="button"
                  onClick={() => closeModal()}
                >
                  Cancel
                </button>
                <button
                  className="ui-button ui-button-primary"
                  type="button"
                  onClick={() => closeModal({ keepChanges: true })}
                  disabled={hasQuantityError || isCheckingAvailability || !quote}
                >
                  Confirm extras
                </button>
              </div>
            </footer>
          </div>
        </div>
      ) : null}
    </section>
  )
}
