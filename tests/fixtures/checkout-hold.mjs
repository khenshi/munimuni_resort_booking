import { paymentRequestFixture } from './payment-request.mjs'

export function checkoutHoldFixture(overrides = {}) {
  return {
    reference: 'HOLD-0123456789ABCDEF',
    status: 'ACTIVE',
    expiresAt: new Date(Date.now() + 600000).toISOString(),
    totalAmount: '3200.00',
    paymentOption: 'DOWNPAYMENT',
    downpaymentPercentage: 50,
    requiredInitialAmount: '1600.00',
    inventoryHeld: true,
    booking: {
      ...paymentRequestFixture.booking,
      package: {
        ...paymentRequestFixture.booking.package,
        id: '00000000-0000-4000-8000-000000000001',
      },
    },
    ...overrides,
  }
}
