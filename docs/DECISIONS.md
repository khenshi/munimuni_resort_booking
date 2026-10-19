# Important Decisions

## Public API Boundary

The customer SPA calls only `/api/v1/public/*`. Staff authentication and operational data remain isolated from the public client. Consequence: customer self-service is limited to backend-supported public operations.

## Backend-Authoritative Booking Rules

Availability, quote pricing, permitted full/downpayment options, required initial payment, inventory holds, and status come from the backend. Quotes improve pre-submit UX but do not hold inventory; checkout-hold creation revalidates and freezes the booking and required amount. The browser uses returned decimal amounts without calculating a percentage. Consequence: the UI must handle changed availability/pricing and `409` responses.

## Availability Request Scope

Check the selected overnight range instead of issuing one availability request per calendar date. The public API exposes range checks; the previous month fan-out triggered HTTP 429 responses. Dates remain selectable during API errors, while booking requires a successful response matching the current dates and guest count.

## Passwordless Booking Access

Customers restore bookings and payment requests with only their reference. Lookup uses POST and remains throttled. Anyone holding the reference can view the public booking details, occupants, and payment-proof history; keep references private and out of persistent storage, logs, and analytics. Mutation endpoints retain contact-email validation.

## Manual Payment Verification

The active flow first creates a timed `CheckoutHold` from booking details and the full/downpayment choice, then submits one external payment proof against that hold as a `BookingPaymentRequest`; it does not collect card credentials or claim upload equals approval. Approval creates the confirmed reservation and verified initial payment together. A downpayment can leave a balance on a confirmed booking. Online balance proofs must cover the entire current outstanding balance, include a transaction reference, and remain separate `PaymentSubmission` records. A rejected balance proof can be replaced without implying that the reservation was released. Initial-request and later-proof status models are never combined. Reservation lifecycle states are CONFIRMED, CHECKED_IN, CHECKED_OUT and CANCELLED; a pending/rejected payment request is never modeled as a reservation. Review holds have no automatic deadline. Balance-proof submission requires a confirmed reservation, and guest occupant mutations are allowed only before check-in with the saved contact email.

## Local UI State

React component/hooks state is sufficient for the current flow; no global store is used. Incomplete form data is intentionally lost on refresh. Once a hold exists, its reference restores the saved snapshot from the public API; receipts and transfer references must be re-entered. A sessionStorage exception permits only hold/request references, retry UUIDs, offer slug/type, a creation timestamp and cancellation progress, bounded to 24 hours and cleared after confirmed checkout cancellation, confirmation or explicit unpaid expired-hold restart. No PII or proof data is stored. Active booking edits remain locked; the public backend has no hold-update endpoint. Unpaid holds can be cancelled explicitly with the original creation key after confirmation. Navigation and unload never cancel. Checkout immediately shows account instructions and receipt/reference inputs. There is no separate transfer confirmation or persistent paid marker. Receipt/reference entry hides cancellation; submitted or uncertain proof keys keep it blocked across refreshes. An expired checkout can be reviewed and restarted with a new key after a fresh server read verifies expiry, released inventory and no saved proof/request key. Customers who already sent money are directed to resort support before paying again. Uncertain submissions retain their keys and never silently become new payments.

## Static SPA Deployment

Vite produces static assets and Vercel rewrites routes to the SPA entry. Consequence: the deployed frontend origin must be present in backend `CORS_ORIGINS`.
