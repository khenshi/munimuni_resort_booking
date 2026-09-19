# Project State

Last updated: 2026-09-19

## Status

The customer booking SPA is integrated with the public backend API and builds successfully. The configured development API was verified on 2026-08-31: catalogue `200`, four active packages, and CORS allowed `http://localhost:5173`.

## Completed

- Responsive landing, package catalogue/details, live availability, and debounced reservation quotes.
- Guest reservation creation without login and booking-reference confirmation.
- Reference + email booking lookup, occupant replacement, payment-proof upload/review tracking.
- Backend-authoritative pricing, deposits, deadlines, expiration/status handling, and field error mapping.
- Accessible inner-page redesign and cross-device repository documentation/configuration.
- Documented the customer booking visual system in `DESIGN.md` and added a development-only component reference at `/design-system`.

## Current Milestone

Stabilize the integrated customer flow for production deployment and cross-device development.

## Known Issues / Blockers

- `.env` is tracked in Git and appears in repository history. It must be removed from the index before the next push; `.gitignore` now prevents future additions.
- No automated unit or end-to-end test suite; verification currently relies on `npm run check` and manual/API smoke tests.
- Legacy simulated payment components remain in `src/components/payment/`, but `/payment` redirects to `/manage-booking` and they are not part of the active flow.

## Next

1. Stop tracking `.env` and review its history before pushing.
2. Run an end-to-end test with a disposable reservation and payment proof in a non-production environment.
3. Add focused tests for quoting, reservation creation, lookup, proof upload, and occupant replacement.
4. Remove legacy payment/static offer code only after confirming no remaining imports or product need.
