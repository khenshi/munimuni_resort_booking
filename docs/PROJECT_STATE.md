# Project State

Last updated: 2026-10-16

## Status

The customer booking SPA implements combined checkout with full payment or a backend-configured downpayment and one private proof image for staff review. Confirmed customers can submit the exact outstanding balance online or settle at the front desk before check-in. Historical reservations retain their lookup and proof-management path.

## Completed

- Reference-inspired packages catalogue: panoramic resort hero with a black overlay, overlapping date/guest/sort controls styled like the landing hero booking card, compact categories, and responsive cards with larger photos, central details, and an anchored price/booking column on desktop; mobile uses a photo-first stack with a compact price/booking row. The optional selection/sidebar flow was removed at user request. Direct booking, details, filter chips/reset, reminders, availability notices/guards, galleries with hover expansion and keyboard navigation, loading/error/empty states, and the shared footer remain. Catalog rates are displayed unchanged; checkout remains authoritative. Four focused catalogue/gallery tests, lint, typecheck, and build pass; desktop/mobile browser checks confirm the overlay, hero-style fields, sorting, reset, and direct booking guard. A shared footer email-width fix prevents tablet overflow. The full repository check still stops on existing formatting in `docs/frontend-integration-guide.md`.

- Expandable package photo galleries: the left grid reallocates image width from 260px to 360px on wide desktops (240px to 280px on narrower desktops) over 250ms, while the right price/actions column stays anchored. Photo hover and keyboard focus expand; pointer departure collapses. Galleries use the cover first, package images, and directly required accommodation-type images from the existing public response, deduplicated by URL with preserved/fallback alt text. Physical units have no separate image relation in the current schema. Arrows, keyboard navigation, counters, 200ms photo fades, failed-image recovery, static full-width mobile layouts, and reduced motion are supported. Browser fixtures verified expansion and unchanged action geometry, photo navigation without collapse, and pointer departure; gallery isolation has focused regression coverage. No API, database, or booking-flow changes.

- Resort Packages visual refinement: one responsive photo-led card layout with 260px desktop / 240px tablet images, full-width mobile covers, branded missing/failed-image fallback, matching loading cards, compact search controls, and reduced-motion-aware 200ms transitions. Existing API, availability, filtering, sorting, and booking guards remain in place. Impeccable audit/polish guidance and desktop/tablet/mobile browser fixtures verified layout, category/date behavior, availability guards, sorting, reset, and booking date links. Application lint, typecheck, and production build pass; repository-wide checks still have baseline format/skill-script lint failures. Live package retrieval failed during review, so this does not establish live booking readiness. Image loading uses reserved dimensions, async decoding, eager first cover, and lazy later covers; the public API supplies a single original image URL, so server-side image resizing/compression remains dependent on uploaded assets.

- Guest self-service lookup results include Print or save: payment requests reuse their acknowledgment; reservations print a booking record with live lookup summary, contact, registered occupants, and proof history. Printing is disabled while loading or after a refresh error.

- Payment-request acknowledgment print layout: A4-friendly resort branding, references/review, contact, saved package and stay, inclusions/accommodation requirements, extras, full price breakdown, initial payment and proof-link expiry. Browser print/Save as PDF hides site navigation/footer/buttons and preserves truthful review wording. The public API does not expose the staff-only transaction reference.

- Responsive landing, package catalogue/details, live availability, and debounced reservation quotes.
- Guest reservation creation without login and booking-reference confirmation.
- Reference-only booking lookup, occupant replacement, payment-proof upload/review tracking.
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
- Reference-only lookup: application lint, typecheck, production build, and 20 focused tests pass. The repository-wide check currently fails on formatting and lint issues in local Impeccable skill files and existing formatting elsewhere. Previous verification: all 19 focused extras/payment tests pass via `node --test tests/booking-payments.test.mjs tests/booking-extras.test.mjs`, including saved snapshots, effective schedules, request statuses, and legacy fallbacks. Test suites use separate temporary Vite caches to avoid conflicts with each other or a running dev server.
- Five additional React interaction smoke checks passed for downpayment checkout, stable timeout retries, changed-balance receipt review, failed-refresh blocking, and duplicate-submission protection. Desktop/mobile synthetic payment fixtures were visually checked. No project dependencies were added; deployed approval/settlement flows remain unverified.
- Part 3's synthetic reservation summary was visually checked at 660 px and 390 px with effective Manila schedules, saved extras, and separate payment amounts. Request-summary browser verification remains incomplete because its temporary preview stalled loading; all request statuses are covered by the focused render tests.
- Booking checkout UX now labels the final step `Review & pay`, repeats the authoritative booking/contact/total summary before submission, explains that staff approval is required, and displays backend-provided payment instructions when available with a safe fallback otherwise.
- Overnight package details now include a package-specific availability calendar. Each visible date is checked against the public availability API using that package's slug, guest count, and stay length; dates explicitly reported unavailable are greyed out and disabled.
- Booking checkout UX now labels the final step `Review & pay`, repeats the authoritative booking/contact/total summary before submission, explains that staff approval is required, and displays backend-provided payment instructions when available with a safe fallback otherwise.
- `.env` is no longer tracked; the local file is preserved and ignored. Its four file-history revisions were reviewed: only public API-base-URL configuration was present, with no embedded credentials or query values in those URLs. History was not rewritten.
- No automated end-to-end booking suite yet; verification uses `npm run check`, the focused discovery test, and manual/API smoke tests.
- Synthetic approval, rejection, and reconciliation records remain in development audit/payment history. The approved reservation was cancelled, and the other requests were rejected; all test inventory holds were released. Cancellation did not create an automatic refund for the synthetic verified payment.
- Legacy simulated payment components remain in `src/components/payment/`, but `/payment` redirects to `/manage-booking` and they are not part of the active flow.

## Next

1. Resume live full/downpayment checkout, approval, balance-proof replacement, and settlement verification only when the user requests it and staff-side cleanup is available.
2. Optional follow-up: add durable full browser/API coverage for approval transitions, occupant replacement, and payment history.
3. Optional follow-up: remove legacy payment/static offer code only after confirming no remaining imports or product need.
