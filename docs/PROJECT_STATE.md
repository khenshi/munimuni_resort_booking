# Project State

Last updated: 2026-10-01

## Status

The customer booking SPA implements combined checkout with full payment or a backend-configured downpayment and one private proof image for staff review. Confirmed customers can submit the exact outstanding balance online or settle at the front desk before check-in. Historical reservations retain their lookup and proof-management path.

## Completed

- Responsive landing, package catalogue/details, live availability, and debounced reservation quotes.
- Guest reservation creation without login and booking-reference confirmation.
- Reference + email booking lookup, occupant replacement, payment-proof upload/review tracking.
- Backend-authoritative pricing, deposits, deadlines, expiration/status handling, and field error mapping.
- Accessible inner-page redesign and cross-device repository documentation/configuration.
- Payment-first checkout, combined multipart submission, request receipt/status presentation, and request-reference lookup.
- Separate presentation for current booking-payment requests and historical reservation payment submissions.
- Deployed-development end-to-end tests passed across quote, combined submission, `PENDING_REVIEW` lookup, signed proof access, identical submission retry, staff approval, `APPROVED` lookup, confirmed/fully-paid reservation lookup, occupant and legacy-proof reads, staff rejection with idempotent retry, public `REJECTED` lookup, `REQUIRES_RECONCILIATION` with `AMOUNT_MISMATCH`, and cleanup of every inventory hold.
- Dedicated Step 2 for Extras: Step 1 remains purely dates & guests; Step 2 is a dedicated page to browse and select add-ons (`['Stay', 'Extras', 'Guest', 'Payment']`), featuring category filter chips, activity image thumbnails, inline steppers, and a guarded "Skip to guest details" action; Step 4 presents the policies agreement and payment submission, while the separate review component remains available but is not currently rendered. Extras catalog/error checks and aggregate quantity validation remain enforced before progression and submission; payment destination details are not shown without an authoritative source.

## Current Milestone

Payment integration Part 1 is committed and pushed in the backend as `eb82853`: multipart Swagger documents extras/payment options and accepts all 16 text fields. Frontend Parts 2 (`bb2c6c1`) and 3 (`4695523`) are committed: authoritative payment-option selection, exact balance proofs, conflict/retry recovery, saved extras, effective Manila schedules, and payment-state details. Release housekeeping includes the updated guide and local-environment untracking. Live payment-flow testing is explicitly deferred by the user. Existing quote extras remain backend-authoritative.

## Known Issues / Blockers

- The deployed Swagger read-only check confirms multipart `selectedExtras` and `FULL`/`DOWNPAYMENT` options are documented. This does not verify runtime multipart limits, database behavior, or live checkout/balance settlement. A subsequent package API request timed out after 45 seconds; no synthetic bookings or proofs were created in this verification attempt.
- `npm run check` passes. All 19 focused extras/payment tests pass via `node --test tests/booking-payments.test.mjs tests/booking-extras.test.mjs`, including saved snapshots, effective schedules, request statuses, and legacy fallbacks. Test suites use separate temporary Vite caches to avoid conflicts with each other or a running dev server.
- Five additional React interaction smoke checks passed for downpayment checkout, stable timeout retries, changed-balance receipt review, failed-refresh blocking, and duplicate-submission protection. Desktop/mobile synthetic payment fixtures were visually checked. No project dependencies were added; deployed approval/settlement flows remain unverified.
- Part 3's synthetic reservation summary was visually checked at 660 px and 390 px with effective Manila schedules, saved extras, and separate payment amounts. Request-summary browser verification remains incomplete because its temporary preview stalled loading; all request statuses are covered by the focused render tests.
<<<<<<< Updated upstream
=======
- Booking checkout UX now labels the final step `Review & pay`, repeats the authoritative booking/contact/total summary before submission, explains that staff approval is required, and displays backend-provided payment instructions when available with a safe fallback otherwise.
- Overnight package details now include a package-specific availability calendar. Each visible date is checked against the public availability API using that package's slug, guest count, and stay length; dates explicitly reported unavailable are greyed out and disabled.
>>>>>>> Stashed changes
- `.env` is no longer tracked; the local file is preserved and ignored. Its four file-history revisions were reviewed: only public API-base-URL configuration was present, with no embedded credentials or query values in those URLs. History was not rewritten.
- No automated end-to-end booking suite yet; verification uses `npm run check`, the focused discovery test, and manual/API smoke tests.
- Synthetic approval, rejection, and reconciliation records remain in development audit/payment history. The approved reservation was cancelled, and the other requests were rejected; all test inventory holds were released. Cancellation did not create an automatic refund for the synthetic verified payment.
- Legacy simulated payment components remain in `src/components/payment/`, but `/payment` redirects to `/manage-booking` and they are not part of the active flow.

## Next

1. Resume live full/downpayment checkout, approval, balance-proof replacement, and settlement verification only when the user requests it and staff-side cleanup is available.
2. Optional follow-up: add durable full browser/API coverage for approval transitions, occupant replacement, and payment history.
3. Optional follow-up: remove legacy payment/static offer code only after confirming no remaining imports or product need.
