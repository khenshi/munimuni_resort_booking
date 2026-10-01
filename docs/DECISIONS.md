# Important Decisions

## Public API Boundary

The customer SPA calls only `/api/v1/public/*`. Staff authentication and operational data remain isolated from the public client. Consequence: customer self-service is limited to backend-supported public operations.

## Backend-Authoritative Booking Rules

Availability, quote pricing, permitted full/downpayment options, required initial payment, inventory holds, and status come from the backend. Quotes improve pre-submit UX but do not hold inventory; combined booking/payment submission revalidates. The browser uses returned decimal amounts without calculating a percentage. Consequence: the UI must handle changed availability/pricing and `409` responses.

## Passwordless Booking Access

Customers restore bookings with reference + email instead of accounts. Lookup uses POST so email is absent from URLs. Consequence: the reference must be shown prominently, and the pair must not be persisted or logged indefinitely.

## Manual Payment Verification

The active flow submits new booking details and one external full-payment or downpayment proof together as a `BookingPaymentRequest`; it does not collect card credentials or claim upload equals approval. Approval creates the confirmed reservation and verified initial payment together. A downpayment can leave a balance on a confirmed booking. Online balance proofs must cover the entire current outstanding balance, include a transaction reference, and remain separate `PaymentSubmission` records. A rejected balance proof can be replaced without implying that the reservation was released. Initial-request and later-proof status models are never combined.

## Local UI State

React component/hooks state is sufficient for the current flow; no global store is used. Consequence: incomplete form data is intentionally lost on refresh, reducing persistent PII but requiring users to re-enter it.

## Static SPA Deployment

Vite produces static assets and Vercel rewrites routes to the SPA entry. Consequence: the deployed frontend origin must be present in backend `CORS_ORIGINS`.
