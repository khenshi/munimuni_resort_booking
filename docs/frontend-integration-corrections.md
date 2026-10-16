# Frontend Integration Corrections

Updated: 2026-10-16

Scope: customer booking frontend integration with the deployed MuniMuni Resort API.

## Corrections completed

- Removed the obsolete `method` field from initial booking payment requests and remaining-balance payment-proof requests. The backend now derives the payment method from the selected receiving account during staff review.
- Made `externalReference` consistently required for customer online payment proofs and aligned client-side validation with the backend DTOs.
- Added a customer API client for `GET /api/v1/public/payment-accounts`.
- Added shared payment-account instructions to both the initial booking payment step and the manage-booking remaining-balance flow, including loading, retry, empty, account-detail, and QR states.
- Removed the stale customer payment-method selectors that could submit a value no longer accepted by the strict backend contract.

## Audit findings requiring customer frontend follow-up

- The deployed OpenAPI contract makes public reads reference-only: payment-request lookup accepts `{ reference }`, while reservation, occupant, and payment-submission lookups accept `{ bookingReference }`.
- The current customer page still collects and sends email for those read requests. Email remains required for occupant replacement and payment-proof submission, so the frontend must obtain it from the returned reservation contact rather than send it with lookup requests.
- The implementation plan for this remaining lookup-boundary work is recorded in `docs/current.md`.

## Verification

- Deployed health, public payment-account, public package, lookup, authenticated payment queue, reservation, and payment-history routes were checked during the integration audit; none returned HTTP 500.
- Repaired 3 missing rental-ledger links across 4 deployed demo rental-payment rows using the repository recovery script.
- After redeployment, revenue summary, trends, transactions, sales, and notifications unread-count all returned HTTP 200.
- `npm run lint`
- `npm run typecheck`
- `npm run build`
- Focused booking tests currently report 18 passing and 1 failing test because the old test still calls the removed method-aware payment-reference helper; the implementation phase must update that fixture and add reference-only lookup coverage.
- The default admin Turbopack build remains environment-limited by worker-port permissions; the Webpack build passed during the audit. The admin frontend was not changed by this correction.

## Deployment fixes completed

- Completed the deployed rental-ledger backfill recovery. Revenue reporting is available again.
- Enabled `NOTIFICATIONS_ENABLED=true` in Render and redeployed the service. Staff notification unread counts are available again.
- Mutating payment-account, QR, and payment-approval routes were not executed against the demo database during verification to avoid changing demo records.
