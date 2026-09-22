# Project State

Last updated: 2026-09-21

## Status

The customer booking SPA now implements the payment-first frontend contract for new bookings. Booking details, full claimed payment, and one private proof image are submitted together for staff review. Historical reservations retain their legacy lookup and proof-management path.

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

Booking extras Phases 1 and 2 are manually verified. Phase 3 adds the optional-extras selector to Summary after customer details, catalog loading/retry/empty states, per-quantity validation, catalog reconciliation, authoritative re-quotes, and quote snapshot pricing/schedule display. Phase 3 awaits manual verification. Historical payment-request and reservation snapshot presentation remains a later phase.

## Known Issues / Blockers

- Local Milestone 17 Swagger still omits `selectedExtras` from multipart checkout, despite the backend DTO accepting it. The audited controller also limits multipart text fields to 14; an overnight request with extras and both optional text fields needs 15. Backend-owner resolution and runtime checkout verification are required before enabling extras checkout.
- Focused discovery, catalog reconciliation, quantity validation, serialization, quote identity, retry-key, and Summary/Payment rendering coverage runs via `node --test tests/booking-extras.test.mjs`; full booking-flow automated coverage remains pending.
- `.env` is tracked in Git and appears in repository history. It must be removed from the index before the next push; `.gitignore` now prevents future additions.
- No automated end-to-end booking suite yet; verification uses `npm run check`, the focused discovery test, and manual/API smoke tests.
- The deployed Swagger contract was rechecked on 2026-09-19. Payment-request submission, lookup fields, status values, conflict codes, and public response fields match the frontend integration.
- Synthetic approval, rejection, and reconciliation records remain in development audit/payment history. The approved reservation was cancelled, and the other requests were rejected; all test inventory holds were released. Cancellation did not create an automatic refund for the synthetic verified payment.
- Legacy simulated payment components remain in `src/components/payment/`, but `/payment` redirects to `/manage-booking` and they are not part of the active flow.

## Next

1. Manually verify Phase 3 selection, quantity, re-quote, empty/error, and responsive states. Resolve backend multipart contract/field-count blockers before live extras checkout verification.
2. Stop tracking `.env` and review its history before pushing.
3. Add automated coverage for combined submission, request statuses, approval transition, legacy proof upload, and occupant replacement.
4. Add focused tests for quoting, combined submission, request lookup/statuses, approved reservation lookup, legacy proof upload, and occupant replacement.
5. Remove legacy payment/static offer code only after confirming no remaining imports or product need.
