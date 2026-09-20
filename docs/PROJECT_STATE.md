# Project State

Last updated: 2026-09-20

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
- Landing page full aesthetic redesign: floating docked Hero booking form with stay type toggle, responsive auto-fitting Highlights section with resort logo, Featured Offers showcase, simplified Location & Contact section with clean inline chips and wide map, full Bento grid Resort Gallery with modal lightbox, Google Maps rating badge (4.0 ★, 71 reviews) in Hero, and luxury branded LandingFooter with logo and quick links.

## Current Milestone

Verify and stabilize the payment-first flow against the deployed backend before coordinated release.

## Known Issues / Blockers

- `.env` is tracked in Git and appears in repository history. It must be removed from the index before the next push; `.gitignore` now prevents future additions.
- No automated unit or end-to-end test suite; verification currently relies on `npm run check` and manual/API smoke tests.
- The deployed Swagger contract was rechecked on 2026-09-19. Payment-request submission, lookup fields, status values, conflict codes, and public response fields match the frontend integration.
- Synthetic approval, rejection, and reconciliation records remain in development audit/payment history. The approved reservation was cancelled, and the other requests were rejected; all test inventory holds were released. Cancellation did not create an automatic refund for the synthetic verified payment.
- Legacy simulated payment components remain in `src/components/payment/`, but `/payment` redirects to `/manage-booking` and they are not part of the active flow.

## Next

1. Stop tracking `.env` and review its history before pushing.
2. Add automated coverage for combined submission, request statuses, approval transition, legacy proof upload, and occupant replacement.
3. Add focused tests for quoting, combined submission, request lookup/statuses, approved reservation lookup, legacy proof upload, and occupant replacement.
4. Remove legacy payment/static offer code only after confirming no remaining imports or product need.
