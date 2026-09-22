export function isQuantityExtra(extra) {
  return extra.pricingMode === 'PER_QUANTITY'
}

export function getExtraQuantityError(value, maxQuantity) {
  const quantity = String(value ?? '').trim()
  if (!/^\d+$/.test(quantity) || Number(quantity) < 1)
    return 'Enter a whole quantity of at least 1.'
  if (Number(quantity) > maxQuantity) return `Choose no more than ${maxQuantity}.`
  return ''
}

export function areSelectedExtraQuantitiesValid(selections = [], extras = [], quantityDrafts = {}) {
  const selectedById = new Map(selections.map((selection) => [selection.extraId, selection]))
  return !extras.some((extra) => {
    if (!isQuantityExtra(extra) || !selectedById.has(extra.id)) return false
    const quantity = quantityDrafts[extra.id] ?? selectedById.get(extra.id)?.quantity
    return Boolean(getExtraQuantityError(quantity, extra.maxQuantity))
  })
}

export function reconcileSelectedExtras(selections = [], extras = []) {
  const extrasById = new Map(extras.map((extra) => [extra.id, extra]))
  return selections.flatMap((selection) => {
    const extra = extrasById.get(selection.extraId)
    if (!extra) return []
    if (!isQuantityExtra(extra)) return [{ extraId: extra.id }]
    const quantity = selection.quantity
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > extra.maxQuantity) return []
    return [{ extraId: extra.id, quantity }]
  })
}
