import { buildFullName } from '../utils/booking-form-utils'

function formatCurrency(value) {
  return `PHP ${value.toLocaleString('en-US')}`
}

function calculateCostBreakdown(selectedOffer, formData) {
  const guestCount = Math.max(1, Number.parseInt(formData.guests, 10) || 1)
  let offerCost = Number(selectedOffer?.price) || 0
  let offerLabel = selectedOffer.title

  if (selectedOffer?.offerType === 'daytour' && selectedOffer?.offerId === 'basic') {
    offerCost = (Number(selectedOffer?.price) || 0) * guestCount
    offerLabel = `${selectedOffer.title} (${guestCount} guest${guestCount > 1 ? 's' : ''})`
  }

  const totalCost = offerCost

  return {
    offerLabel,
    offerCost,
    totalCost,
  }
}

export default function BookingStepReview({ formData, selectedOffer, onChange }) {
  const { offerLabel, offerCost, totalCost } = calculateCostBreakdown(selectedOffer, formData)
  const guestDisplayName = buildFullName(formData.firstName, formData.lastName)

  return (
    <div className="[&_p]:text-ink/80 [&_p+_p]:mt-[7px]">
      <p>
        <strong>Offer:</strong> {selectedOffer.title}
      </p>
      <p>
        <strong>Date:</strong> {formData.checkInDate || 'Not set'}
      </p>
      {formData.checkOutDate ? (
        <p>
          <strong>Check-out:</strong> {formData.checkOutDate}
        </p>
      ) : null}
      <p>
        <strong>Guests:</strong> {formData.guests || 'Not set'}
      </p>
      <p>
        <strong>Guest Name:</strong> {guestDisplayName || 'Not set'}
      </p>
      <p>
        <strong>Email:</strong> {formData.email || 'Not set'}
      </p>

      <div className="mt-[18px] rounded-[10px] border border-cyan/25 bg-cyan/10 p-3.5">
        <h3 className="mb-3 text-sm font-semibold text-ink">Cost Breakdown</h3>
        <div className="flex items-center justify-between border-b border-cyan/15 py-1.5 text-[13px] text-ink/80">
          <span>{offerLabel}</span>
          <span className="font-semibold text-cyan">{formatCurrency(offerCost)}</span>
        </div>

        <div className="mt-1 flex items-center justify-between border-t-2 border-cyan/30 pt-2.5 text-[13px] font-semibold text-ink">
          <span>Total Amount</span>
          <span className="font-semibold text-cyan">{formatCurrency(totalCost)}</span>
        </div>
      </div>

      <label className="mt-3.5 flex items-start gap-2 text-ink/80">
        <input
          type="checkbox"
          checked={formData.termsAccepted}
          onChange={(e) => onChange('termsAccepted', e.target.checked)}
        />
        <span>
          I agree to the{' '}
          <a
            className="text-[#007bff] underline"
            href="/policies"
            target="_blank"
            rel="noopener noreferrer"
          >
            booking and cancellation policy
          </a>
          .
        </span>
      </label>
    </div>
  )
}
