# Important Decisions

## Public API Boundary

The customer SPA calls only `/api/v1/public/*`. Staff authentication and operational data remain isolated from the public client. Consequence: customer self-service is limited to backend-supported public operations.

## Backend-Authoritative Booking Rules

Availability, quote pricing, permitted full/downpayment options, required initial payment, inventory holds, and status come from the backend. Quotes improve pre-submit UX but do not hold inventory; combined booking/payment submission revalidates. The browser uses returned decimal amounts without calculating a percentage. Consequence: the UI must handle changed availability/pricing and `409` responses.

## Availability Request Scope

Check the selected overnight range instead of issuing one availability request per calendar date. The public API exposes range checks; the previous month fan-out triggered HTTP 429 responses. Dates remain selectable during API errors, while booking requires a successful response matching the current dates and guest count.

## Passwordless Booking Access

Customers restore bookings and payment requests with only their reference. Lookup uses POST and remains throttled. Anyone holding the reference can view the public booking details, occupants, and payment-proof history; keep references private and out of persistent storage, logs, and analytics. Mutation endpoints retain contact-email validation.

## Manual Payment Verification

The active flow submits new booking details and one external full-payment or downpayment proof together as a `BookingPaymentRequest`; it does not collect card credentials or claim upload equals approval. Approval creates the confirmed reservation and verified initial payment together. A downpayment can leave a balance on a confirmed booking. Online balance proofs must cover the entire current outstanding balance, include a transaction reference, and remain separate `PaymentSubmission` records. A rejected balance proof can be replaced without implying that the reservation was released. Initial-request and later-proof status models are never combined. Reservation lifecycle states are CONFIRMED, CHECKED_IN, CHECKED_OUT and CANCELLED; a pending/rejected payment request is never modeled as a reservation. Review holds have no automatic deadline. Balance-proof submission requires a confirmed reservation, and guest occupant mutations are allowed only before check-in with the saved contact email.

## Local UI State

React component/hooks state is sufficient for the current flow; no global store is used. Consequence: incomplete form data is intentionally lost on refresh, reducing persistent PII but requiring users to re-enter it.

## Static SPA Deployment

Vite produces static assets and Vercel rewrites routes to the SPA entry. Consequence: the deployed frontend origin must be present in backend `CORS_ORIGINS`.
