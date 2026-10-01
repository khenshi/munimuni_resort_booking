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

Payment integration Part 1 is committed and pushed in the backend as `eb82853`: multipart Swagger documents extras/payment options and accepts all 16 text fields. Part 2 (`bb2c6c1`) implements frontend payment-option selection, required online references, exact remaining-balance uploads, status refresh, conflict recovery, and stable retry keys. Part 3 implements saved extra snapshots/subtotals, effective Manila schedules, separate total/initial-payment amounts, and reservation payment-state details. Both frontend parts are approved for commit; they have not been pushed. The next milestone is deployment/contract verification. Existing quote extras remain backend-authoritative.

## Known Issues / Blockers

- Backend multipart contract defects are fixed locally and pushed. Deployment of `eb82853` and live checkout/balance-settlement verification remain to be confirmed; frontend tests do not prove deployed database/payment behavior.
- `npm run check` passes. All 19 focused extras/payment tests pass via `node --test tests/booking-payments.test.mjs tests/booking-extras.test.mjs`, including saved snapshots, effective schedules, request statuses, and legacy fallbacks. Test suites use separate temporary Vite caches to avoid conflicts with each other or a running dev server.
- Five additional React interaction smoke checks passed for downpayment checkout, stable timeout retries, changed-balance receipt review, failed-refresh blocking, and duplicate-submission protection. Desktop/mobile synthetic payment fixtures were visually checked. No project dependencies were added; deployed approval/settlement flows remain unverified.
- `.env` is tracked in Git and appears in repository history. It must be removed from the index before the next push; `.gitignore` now prevents future additions.
- No automated end-to-end booking suite yet; verification uses `npm run check`, the focused discovery test, and manual/API smoke tests.
- Contract audit found deployed multipart Swagger missing `selectedExtras` and `paymentOption`, although quote and response schemas support both. Recheck deployed Swagger after the backend rollout.
- Synthetic approval, rejection, and reconciliation records remain in development audit/payment history. The approved reservation was cancelled, and the other requests were rejected; all test inventory holds were released. Cancellation did not create an automatic refund for the synthetic verified payment.
- Legacy simulated payment components remain in `src/components/payment/`, but `/payment` redirects to `/manage-booking` and they are not part of the active flow.

## Next

1. Confirm backend deployment with a read-only Swagger check.
2. Obtain approval for a named development environment before live full/downpayment checkout, approval, balance proof review/replacement, and settlement tests that create payment/audit records.
3. Stop tracking `.env` and review its history before pushing.
4. Add full browser/API coverage for approval transitions, occupant replacement, and payment history.
5. Remove legacy payment/static offer code only after confirming no remaining imports or product need.
