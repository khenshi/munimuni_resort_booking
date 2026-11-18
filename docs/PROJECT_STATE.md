# Project State

Guest booking request tracking: Manage Booking shows Requests & refunds above
payments. Email verification unlocks request decisions, amendment payment
instructions, and refund amounts, including history for cancelled bookings.

Extras scroll behavior (2026-11-17): removed scroll containment from the extras
list so scrolling can continue onto the page when the cards fit or the list
reaches either end. Longer lists retain their existing height cap and internal
scrolling.

## Booking-change initial estimate (2026-11-17)

- An untouched pricing selection now shows “No price changes yet” with guidance
  instead of “Estimate unavailable”. No automatic preview is requested until
  dates, package, guest count, voucher or extras change. Reverting those edits
  restores the initial state and cancels a pending estimate request.
- Failed requests now say “Couldn’t update estimate”. Estimates and final-review
  banners translate known failures into guest-facing guidance instead of showing
  raw server messages. Accommodation failures suggest trying again or contacting
  the resort; validation and network failures have their own next steps. Unknown
  failures use a general recovery message. Expired estimates offer refresh.
- Lint, typecheck and build pass. A browser fixture verified the initial,
  updating and reverted states, including zero requests for unchanged selections.
  The full check still stops on the existing QA Markdown formatting issue.
- The guest confirmed that overlapping date changes return “No matching units
  are available”, while dates outside the saved stay succeed. The cause remains
  unresolved; the local allocator excludes the original reservation and its 44
  booking-management tests pass, but these do not establish deployed behavior.
  No backend behavior or test files were changed.

Last updated: 2026-11-18

Manage Booking overview (2026-11-17): the main page uses the booking flow's header,
page width, neutral background and card styling. The stay and authoritative package,
net-paid and remaining-balance values lead the page. Package & extras is explicitly
labeled because it excludes separately recorded fees/adjustments; the browser does
not derive an all-in total. Lookup, saved details, payment entry and fee policy use
progressive disclosure. Payment/guest cards share a column beside management tools;
mobile dates and money rows remain compact. Refresh retains mounted guest/payment
forms, verification and draft references. Existing payment eligibility, staff review,
request history and dedicated print receipt are preserved. Fixture browser checks
cover disclosure, draft retention, desktop/mobile OTP and amendment/cancellation flows.

Overview polish (2026-11-17): package photos load by matching the saved package ID
against the public catalog and share the existing cover/accommodation fallback.
Catalog failure or unavailable photos never block lookup; failed image URLs are
skipped. Catalog data supplies imagery only, never saved booking prices or dates.
The Payments card separates receipt upload from payment and highlights its current
server balance. Guest registration shows progress and a secondary Add guest action.

Receipt upload (2026-11-17): checkout, balance payments and amendment payment proof
share an accessible image-upload panel with clear instructions, file selection and
local thumbnail preview. Native file-input validation and submission gates remain;
previews use temporary object URLs that are revoked when replaced or unmounted.
Selecting an image never submits a payment or stores it in browser persistence.

Change-workspace mount fix (2026-11-17): Manage Booking owns the portal target via
a callback ref and passes it to amendment editors. Amendments never fall back to
`document.body`; a management-access remount keeps the editor inside its main page,
above the footer. Expired verification shows a focused recovery card and button,
without stale package/estimate panels. Thirteen browser scenarios now include a
server contact-change refresh that remounts access while the change route is open.

Booking-change editor (2026-11-17): verified guests use the dedicated
`/manage-booking/change` page. It shares the booking flow’s header, two-column layout,
package overview, four-step navigation, stay controls, compact overnight calendar,
and contact fields. The sidebar leads with a live, server-calculated new total,
including the change fee, and keeps the saved total as a smaller comparison.
Financial selections trigger a debounced estimate; loading, incomplete, expired and
failed estimates never fall back to the saved price. Retry is explicit and late
responses cannot replace a newer selection’s price. Estimates do not advance the
form or authorize submission; final review still requests a fresh preview. Mobile summaries collapse to keep the form accessible. The common
management route preserves verification, drafts and uncertain retries in memory
across Back/Forward; a direct visit or refresh returns to secure lookup. No token or
customer draft is put in URLs or persistent browser storage. Check-out adjustment
remains enabled for amendments. Cancellation retains its focused dialog. Payment-proof
confirmation now survives the history refresh that follows a successful submission.

Booking-change payment clarity (2026-11-17): amendments automatically retain the
saved full-payment/deposit arrangement. The guest no longer chooses a new payment
plan when changing a paid booking. Estimate and review share one breakdown of the
updated charge, fee, prior payments, remaining balance/refund and any additional
amount required after approval. The original deposit threshold is never shown as
money owed again. An approved change with one accepted payment amount shows that
amount directly; multiple allowed amounts explain the required top-up versus paying
the whole remaining balance. Backend payment thresholds and credit calculations are
unchanged.
Reservation guest details (2026-11-18): guest birth dates are required when
editing a reservation. The customer no longer submits or edits category; the
backend derives the read-only Adult/Minor label from each birth date and the
reservation start date.

Frontend integration guide update (2026-11-02): the handoff guide now focuses on
the customer and staff booking-management contract, including the guest OTP to
preview to approval journey, payment-gated amendments, all request states, and
staff refund handling. The existing customer SPA covers the original OTP,
amendment, cancellation, history, withdrawal, and refund-information flow, and
now implements the change-specific payment-proof flow plus the guide's
`AWAITING_PAYMENT` and `EXPIRED` handling. Focused unit tests and local
browser/build verification pass; fixture runs do not prove deployment behavior,
so live API verification remains outstanding. `docs/current.md` records the
implementation and verification plan. Staff/admin screens remain outside this
customer repository.

Plan verification completion (2026-11-03): local implementation and verification
are complete. `npm run check`, 71 standalone tests, the eight-scenario booking-
management browser suite, and the checkout browser regression suite pass. The
change-payment panel now has complete hook dependency lint coverage, and the
browser fixtures cover the request-first, `AWAITING_PAYMENT`, multipart proof,
and proof-review handoff without calling real APIs. Target deployment contract
verification, OTP delivery, private proof storage, staff approval/finalization,
inventory concurrency, and refund settlement remain unverified.

Voucher customer booking integration (2026-10-30): public quotes and checkout
holds carry the entered voucher code; amendment previews preserve and revalidate
it. Server pricing evidence and both line-level and historical aggregate
allocations render in quote, hold, amendment, booking-management, payment-request
and receipt views. Public voucher conflicts invalidate stale quote/preview state
without disclosing redemption status. Immediate payment-proof rejection with
`inventoryHeld: false` clears converted checkout credentials while preserving
the form for a fresh server quote; uncertain retries keep the original key.
Focused tests pass. Live backend workflow remains unverified.

## Status

The customer booking SPA implements server-timed checkout holds followed by payment-proof submission with full payment or a backend-configured downpayment and one private proof image for staff review. Confirmed customers can submit the exact outstanding balance online or settle at the front desk before check-in. Reservations use CONFIRMED, CHECKED_IN, CHECKED_OUT and CANCELLED; only confirmed reservations accept online balance proofs, and public occupant edits close at check-in. Payment requests retain their separate review lifecycle without automatic expiry.

## Completed

- Booking form polish (2026-11-04): voucher entry now expands beside special requests below dates/guests and uses the same disclosure on Review & pay. Empty zero-discount cards are hidden; applied voucher codes and savings stay compact with expandable backend pricing evidence. The checkout phone field has a fixed +63 prefix, ignores leading zeros, accepts ten national digits and submits the full international value. Local component browser checks cover desktop/mobile layout, disclosure editing and phone normalization; live API verification is blocked by local-origin CORS.

- Customer amendment form (2026-10-24): reuses the booking flow's package photo/gallery card with the current selection and catalog rate. Stay, Extras and Contact now have expandable summaries; all three start compact so guests can open only the part they want to change. Dates and guests share one desktop row, and saved details remain editable without a separate wizard. Native and server validation reveal the affected section before focus; the existing preview/acknowledgement, pending-request guards and exact-payload retry behavior remain. Images come only from the public package catalog with the shared missing-photo fallback. Cancellation keeps its short reason/review flow. Intercepted desktop/mobile browser checks cover actual photo loading, collapsed contact fields, hidden required-field recovery and the existing amendment payload/retry flows. Backend unchanged.

- Amendment selection prices and layout correction (2026-10-24): the paid Payments card shows the backend booking total even when there are no receipt submissions. Extras display backend catalog unit prices with one-time/per-guest/per-night/each labels; retained extras absent from the catalog explicitly show their saved rate. The selected package shows its current catalog rate when available. No totals are calculated locally; the final preview remains authoritative. Selected extras have clearer emphasis and quantity fields hide native spinners. Paid-booking payments and guests now stack independently of the taller management card, fixing the stretched vertical gap. Browser regression checks cover extra rates and the desktop column gap.

- Manage Booking redesign (2026-10-24): paid bookings use a compact payment/receipt card above guests in the main column, with verification and booking actions alongside. Outstanding balance forms retain full width; closed bookings use a single column. Paid status replaces the redundant zero-balance banner, receipts use plain status labels and compact rows, and refresh/link labels are shorter. Empty guest lists offer Add guest without a meaningless Save action or technical replacement paragraph; clearing an existing list can still be saved. Unverified confirmed bookings no longer render a second empty request/refund card; verified history and nonzero paid refunds remain available. The reference and Confirmed styles remain intact. Full checks, 63 focused tests, OTP/management and balance-layout browser regressions pass with intercepted APIs; no backend changes.

- Cancellation requests, history/withdrawal and change/refund details (2026-10-24): verified confirmed bookings can review backend cancellation fees/refunds and submit for staff approval without directly cancelling. The existing modal/retry guards cover both request kinds; uncertain submissions block conflicting actions. Full guest-safe history loads all server pages, displays ten per page and offers confirmed withdrawal only for unresolved guest requests. History refresh and mutations reload booking data. Summary/print include version and change status; history and verified print records show each agreement's refund, retained fee, paid and outstanding amounts, without browser money arithmetic or invented zeros. Verification data clears on lookup/expiry/401; incomplete/failed history is excluded from print. Seven intercepted management browser scenarios and 63 focused tests pass; no real request, approval or refund was created. Backend source edits were reverted and the backend working tree is clean. See the closed-booking access limitation below.

- Balance-payment layout: payment proof now occupies a full-width card above the guest/management row. On desktop, a compact payment-account selector sits beside the receipt form; on mobile these stack. Only the chosen account's details/QR are shown. Refresh stays in the card header, and proof history uses a two-column desktop grid. Existing amount, expiry, retry and proof-submission behavior is preserved.

- Booking amendments (2026-10-24): OTP-verified customers can open a dialog to edit package, dates, guests, extras, contact and special requests, review an authoritative backend preview and explicitly acknowledge fees before requesting staff approval. Catalogs are public API data; saved extras are preserved and all package pages load. Server previews own availability, schedule, charges, fees, balances and refunds. Expired/version-stale previews and unresolved requests block new submissions. Uncertain submissions retain the exact payload/retry UUID in memory through re-verification; definite conflicts require fresh review. Successful/idempotent results refresh booking data; refresh failures retry independently. Tests cover desktop/mobile edit/preview/submit, field errors, stale conflicts, day-tour omission, catalog retries, pending holds and lost-response recovery. Live delivery/backend approval/settlement remain unverified. Run `npm run test:booking-amendments`.

- Manage Booking layout: a narrower shared content column places the booking overview above guest details and a management sidebar on desktop, stacking on mobile. The booking card header is the expand/collapse control; the compact package, schedule and balance remain visible when expanded, without duplicate stay fields. Print retains the full booking record. Paid bookings no longer show upload instructions for an outstanding balance. Desktop/mobile intercepted browser flows and booking/payment render tests pass; no live records were used.

- Email OTP access (2026-10-24): confirmed reservation lookup now offers contact-email verification, a six-digit code, resend cooldown and generic delivery wording. The card shows a masked contact email from the reservation response and submits that saved email automatically; guests do not retype it. Missing contact email blocks code requests and directs guests to the resort. Public OTP wrappers use the shared API client; management credentials stay only in component memory. Successful verification reads the protected fee policy with a Bearer token. Expiry, 401, another lookup, navigation and reload clear local access; late responses cannot restore a previous booking's access. Disabled/email-unavailable service, invalid codes, throttling and network failures have recovery messages. Amendment, cancellation and request-history tools now use the OTP verification step. `npm run check` and desktop/mobile intercepted OTP browser flows pass; live OTP delivery and target-deployment configuration remain unverified. Rerun with `npm run test:booking-access`. This check result supersedes the earlier formatting/lint blocker notes for the current checkout.

- Manage Booking now matches the Packages page with its resort-image banner, centered display heading, cream background, rounded navigation links and overlapping lookup card. Desktop (1440 px) and mobile (375 px) renders and reference validation were checked; changed-file lint, typecheck and production build pass. The repository check still stops on existing formatting issues in 45 unrelated files.

- Email booking links prefill Manage Booking from a validated `#reference=` fragment, then remove it with history replacement. Guests select View status to load details. Both MUNI and PAYREQ references are supported; malformed/duplicate values are ignored, and existing in-app navigation lookup remains intact. Requires the paired backend email-link change; no API or database changes.

  Verification: 57 frontend tests, typecheck, production build and six local desktop/mobile browser scenarios pass. `npm run test:email-link` reruns the isolated link scenarios with intercepted API reads. Full `npm run check` remains blocked by formatting in 45 untouched files and unrelated lint errors in existing application and local Impeccable skill files; the changed app/test files pass lint and formatting. Live email click-through is unverified.

- Simplified checkout: account instructions and receipt/reference fields appear together as soon as the hold starts. Customers pay, attach their receipt and submit for review directly; the extra “I’ve made the transfer” step and saved transfer marker are removed. Legacy markers are ignored so they cannot trap returning customers. Proof keys still protect pending/uncertain submissions. Expired checkout restart checks server expiry/inventory again before clearing recovery and creating a new key; customers who already sent money are directed to support.

- Test cleanup: removed 12 low-value presentation/duplicate checks (headings, CSS/disclosure structure, inclusions, retired copy and simple prop forwarding). Kept pricing, payload, authorization, expiry, cancellation, recovery, dates and actual bug regressions. Combined full-payment coverage with blocked-storage checkout instead of repeating an entire booking. Current coverage is 55 focused tests and 19 browser scenarios; production behavior is unchanged.

- Checkout audit: late hold responses now preserve newer recovery progress, and late proof responses save the matching request reference without redirecting a customer who already left. A customer who has returned to the same checkout receives its completed result automatically. Extras stop at the backend's 20-selection limit instead of throwing; empty receipts are rejected locally for both initial and balance payment. Navigation reminders clear upon return or confirmation. Regression coverage adds delayed responses, extras overflow/replacement, typed quantity/contact validation, receipt type/size/empty-file checks, first-upload rejection/replacement, inventory conflict recovery and past-date guards. Backend source was inspected read-only; the existing server past-date gap and live inventory/storage/staff-review verification remain outstanding.

- Active-checkout links now show a dismissible, non-blocking reminder on the destination page: the checkout stays reserved until the original timer ends, and the customer can return. It disappears after eight seconds or expiry. Refresh, tab switching and links opened in another tab do not trigger it; navigation makes no cancellation request. Only the expiry is passed to the app-level notice, with no stored credentials or extra API calls.

- Explicit checkout cancellation: Tailwind confirmation dialog calls the public cancel endpoint with the original creation key. Only a confirmed EXPIRED/inventoryHeld:false response clears recovery. Leaving, refresh and banking-app switching preserve the timer; failures retain credentials for retry, and a proof/cancellation conflict routes to lookup/support. Cancellation is hidden while payment details are entered or a proof submission is pending; there is no separate transfer-confirmation step. Restart requires explicit review/requote with a fresh key. Backend files remain unchanged. Verification uses intercepted API fixtures; live transactional inventory release remains to be verified.

- App crash fallback now matches the neutral page styling: no eyebrow, compact body-font heading, 20 px card, resort branding and shared primary/secondary recovery actions. It remains independent of router context. Full checks pass; a synthetic render failure verified the fallback on desktop/mobile, with no horizontal overflow and 44 px or larger recovery buttons.

- Payment UI simplification: a compact neutral amount/countdown panel replaces the larger instruction card. Checkout payment destinations use a native radio selector with one account's details visible at a time, while the receipt section and agreement use shorter copy. QR failures show an account-detail fallback and retry instead of a broken image box. Tailwind styling preserves all hold/recovery/error actions and payment payloads. Browser regression coverage includes account loading/retry, pointer/keyboard switching and QR failure/retry alongside the seven checkout scenarios; desktop/mobile layouts were inspected.

- Timed customer checkout holds (2026-10-18): Review & Pay selects full/downpayment before explicit Proceed to payment. The public hold API freezes booking details/amount and returns expiry; payment instructions and receipt inputs appear afterward. The Tailwind payment window counts down to server expiry, refreshes on tab resume and before proof submission, and blocks expired or failed checks. Active booking edits are locked; unpaid holds now support explicit cancellation, while no public hold-update route exists. Expired checkout can be explicitly restarted with a fresh quote/key. Proof uploads use only the new strict hold-based multipart contract; structured rejection codes replace reconciliation in lookup/print and FAQ/policies.
- Hold recovery keeps only references, retry UUIDs, offer slug/type, a timestamp and cancellation progress in sessionStorage for at most 24 hours. Booking/contact/proof data is fetched fresh or kept in memory; reload requires receipt/reference re-entry. Identical uncertain retries reuse their keys, including conversion/expiry recovery, and never silently start another hold/payment. Confirmation clears recovery state. Blocked storage retains in-memory checkout with a keep-tab-open notice. The backend is unchanged; controlled browser submissions are intercepted.

- Returning-visitor search dates: expired or malformed saved catalogue ranges now reset to today/next day in Manila (one visit date for day tours), while valid future dates, guest counts and sorting remain. Open or suspended catalogue tabs refresh expired selections after the Manila day changes. Explicit URL dates still receive normal validation. This supersedes the earlier decision to leave expired stored dates visible for correction. Full checks and all 58 tests pass; browser checks verified stale-storage restoration and next-day tab-focus refresh, including updated storage and preserved guest/sort preferences.

- Calendar/guest-control audit: shared editable −/+ guest counters now cover landing search, catalogue, offer details and checkout, with one-to-1,000/API capacity limits and invalid typed values kept visible for correction. Booking dates refresh at Manila midnight and tab resume; date-only arithmetic uses UTC, past/malformed/non-increasing stays are blocked, old deep links open the current calendar month, and keyboard selection crosses months. Landing no longer silently converts equal-date overnight stays to day tours, and stored catalogue dates are not silently moved to today. Birth dates retain past-date support but reject invalid/future values before guest-save requests.
- Availability recovery now includes debounced catalogue checks, failure notices/retry, blocking unknown or stale results (including returning to a previous selection), checkout quote retry, default one guest for direct booking, and storage-failure tolerance. All 55 tests and full checks pass. Browser checks covered narrow and desktop layouts, past dates at every entry, invalid guest counts, keyboard/cross-month ranges, Manila-midnight rollover, failed checks/retry, delayed old quotes, extras/pricing/schedule changes, both checkout types, receipt validation/retention, stable retries, duplicate submission, guest birth dates and exact balance proofs. Mutations were intercepted; no real booking/payment/guest records were created.

- FAQ and policies now describe the available customer flow: staff-reviewed full/downpayment checkout, resort-assisted pre-check-in changes/cancellations, confirmed fees and separate refund payouts, with no invented free-cancellation windows or payout times. This records the pre-booking-management rollout state; the current customer implementation and verification limits are recorded at the top of this file and in `docs/current.md`.

- Aligned customer booking with the backend's 2026-10-16 unified-review plan and current DTO/services, inspected read-only. Removed retired pending/rejected/expired reservation handling and deadline timers/copy; retained pending/rejected proof and request statuses. Requests and reservations are looked up through their own public routes, malformed references are blocked locally, stale lookup responses cannot overwrite a newer selection, and missing contact email prevents unsupported mutations. Public guest editing is read-only after check-in/cancellation/checkout; refreshed occupant changes update the editor even when the guest count is unchanged, and saves guard duplicate clicks.
- Booking-flow fixes preserve a selected receipt when returning to Review & Pay, clear server file errors when replacing it, stop payment errors trapping the Guest step, preserve local validation after server errors, route special-request errors to Stay, validate malformed calendar dates, accept backend-supported Unicode/single-character names and international phones, enforce contact limits, and allow the API's 1,000-guest limit. Initial request summaries/printouts no longer show the retired method field or assume inventory holds. Approved requests direct guests to the reservation for current status/balance; rejected/reconciliation copy asks guests to contact the resort before further payments. FAQ payment copy now allows server-configured downpayments.

- Final UI verification (2026-10-16): `npm run check` passes formatting, lint, typecheck and production build; `node --test tests/*.test.mjs` passes all 38 tests. Normalized the integration guide formatting without changing its content, resolving the formatting blocker mentioned in earlier verification notes below. Booking gallery controls use grouped bottom-corner arrows with 44 px targets; browser checks verified next/previous and keyboard navigation. Manage/confirmation/404 shells fill short viewports, and page headings explicitly reset global margins with an 8 px heading/subheading gap.

- Manage Booking now uses the same neutral surfaces, 20 px cards, compact page heading and consistent section spacing as confirmation. Removed self-service/reference eyebrows, separated saved stay and payment information, and aligned guest/proof panels while preserving lookup, errors, payment guards, occupant editing, printing and API calls. Confirmation spacing now uses consistent 20 px divider spacing, 12 px heading/content gaps and paired arrival/departure rows. Existing 38 focused tests, lint, typecheck and build pass; the existing guide-formatting blocker remains.

- Confirmation and 404 pages now share the restrained booking-page styling: no eyebrow labels, neutral surfaces, 20 px cards, clearer headings and responsive actions. Confirmation groups the saved stay and payment details, prioritizes the request reference/review status, and places refresh/print or confirmed-booking navigation in a separate action panel. The shared request summary also improves lookup presentation. Existing server status messages, amounts, saved schedules/extras, proof links, refresh errors, missing-state redirect and printable acknowledgment remain. The 404 page adds the shared header/footer and keeps home/package recovery links. All 38 focused tests, lint, typecheck and production build pass; the repository check remains blocked by existing integration-guide formatting.

- Booking-page styling uses Tailwind utilities and shared Tailwind recipes, without an added booking CSS block. The redesign uses a compact photo/package overview above the original horizontal four-step flow, with a price-first sticky summary, shared 20 px card/10 px field/button corners, and consistently grouped fields. Valid selected dates use a compact edit disclosure; incomplete dates and date errors expose the single range calendar. Special requests are optional expandable fields with errors exposed, and the sidebar shows one total with stay and contact details open by default. Guests and special request share a fixed 20 px gap. Mobile retains the summary, open by default, and sticky actions; fields, extras, server amounts, payment options, proof rules, review agreement, retry keys, and submission/navigation remain. Reconnected the booking page to the shared range-calendar callback so both endpoints reach existing form state. Browser checks covered live overnight/day-tour quotes, incomplete and cross-month ranges, extras quantities/removal, guest validation, full/downpayment displays, proof validation, retained inputs, agreement reset, unavailable/error quote guards, payment-instruction retry, submission failure/retry/double-click blocking, and a synthetic success handoff without submitting a real booking. Desktop/tablet/phone layouts were checked, including a 351 px viewport. All 38 focused tests, lint, typecheck, and production build pass; the full repository check still stops on existing guide formatting.

- Extras use two-column cards on wider screens and one column on mobile, with tighter heading/subheading spacing, a clear title/rate header, full-width descriptions, and aligned selection/quantity controls. Native quantity spinners are hidden with Tailwind utilities; direct typing and −/+ controls retain validation and limits. Review & Pay uses an open, compact two-column booking recap, calmer server-priced payment options, and official payment accounts open by default (including QR and instructions), and a grouped receipt/reference section. The final step follows a clear check booking → choose amount → send payment → confirm payment sequence; the summary uses plain labeled date rows for check-in/check-out (or one visit date for day tours), uniform guest and duration rows, a dominant total, and separate due-now emphasis; the duplicate amount banner and repeated notices were removed. Payment option/proof/reference validation, terms, account error/retry, field errors and submission payloads remain. Browser fixtures verified account retry/QR expansion, invalid quantity/proof guards, downpayment submission amounts and extras, and retained receipt/contact state without sending a real request. Desktop and mobile layouts were checked; all 38 focused tests, lint, typecheck and build pass, with the existing guide-formatting blocker unchanged. The booking summary omits the inclusions dropdown at user request; inclusions remain on the offer page. Regression coverage confirms the summary retains the selected package and server-priced total.

- Details-page cleanup removes repeated calendar/gallery guidance, the extra booking title and reservation disclaimer, and default guest-limit paragraphs. The rate leads the card; capacity stays inline, calendar prompts remain available to screen readers, and validation/error/retry messages remain visible when needed. Live availability for `family-overnight-escape` (2026-11-20 to 2026-11-22, one guest) now returns HTTP 200 and enables booking; the previously recorded HTTP 500 blocker is resolved. No reservation was submitted.

- Overnight date selection uses one range calendar for check-in and exclusive check-out, including cross-month stays and keyboard navigation. Removed the per-day month request fan-out that triggered live HTTP 429 responses. Calendar navigation and incomplete ranges make no availability requests; a complete valid selection sends one debounced check, with explicit retry after errors. Booking is keyed to the current range/guest request so stale responses cannot authorize it. Browser fixtures verified request counts, range selection, retry, and stale-response blocking; ten focused catalogue/details/gallery tests cover retained data and date validation.

- Package details composition now matches the catalogue: compact neutral title/metadata, no eyebrow labels, photography before booking on mobile, a simplified white booking panel with the server-returned package rate, compact inclusions, matching loading/error surfaces, and the shared landing footer. Existing gallery arrows/thumbnails/keyboard/swipe, overnight calendar, guest limits, availability feedback, query prefills, and booking navigation remain. Browser checks at desktop/tablet/mobile widths covered gallery controls; temporary availability fixtures covered calendar selection, capacity blocking, unavailable day tours, and date/guest handoff without creating a reservation. Seven focused catalogue/details/gallery tests, lint, typecheck, and build pass; full checks still stop on existing guide formatting.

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

Customer timed checkout holds and hold-based proof submission are implemented against the 2026-10-18 backend source. Full checks and all 55 focused tests pass. Explicit unpaid-checkout cancellation is implemented with original-key recovery and proof-submission recovery. Controlled browser fixtures verified that browsing starts no hold; double-clicks start only one; reload restores the same frozen hold; exact full/downpayment amounts are submitted; day tours omit checkout dates; failed pre-submit refresh blocks uploads; lost hold/proof responses reuse keys; converted holds recover an uncertain submission after reload; blocked storage warns without breaking in-memory checkout; rejected 201 responses show their actual reason; expiry blocks proof and an explicit restart uses a fresh key. The durable `npm run test:browser` suite covers nineteen isolated scenarios with intercepted APIs, including missing-hold recovery, paid expiry, explicit cancellation, HTTP failure/retry, lost cancellation response and proof/cancellation conflict. Leaving and returning does not call cancellation; confirmed cancellation clears recovery and a new hold uses a new key. Desktop/mobile payment layouts were inspected with no mobile overflow. The cancellation dialog was inspected in the collaborative preview at desktop/mobile sizes, with no mobile overflow and 46 px buttons. All nineteen automated browser scenarios passed against the production preview in isolated headless Chrome; dev-server runs had intermittent navigation timeouts. Read-only package/quote calls used the running service; all booking/payment mutations were intercepted. No real reservation, payment proof, staff approval or database mutation was performed. Backend files remain unchanged.

## Known Issues / Blockers

- Existing management access limitation (frontend-only scope): OTP request/verify accepts only CONFIRMED bookings; protected management authorization rejects CANCELLED reservations. Detailed post-cancellation settlements cannot be fetched, and new OTP access is unavailable after check-in/out. Closed bookings display the public refunds-paid total when present and ask guests to contact the resort for agreement/retained-fee/outstanding details. Backend files and access rules remain unchanged. Live changes require the backend feature flag and configured OTP delivery; runtime staff approval/refund payout remains unverified.

- Backend date-enforcement gap (read-only finding): public availability and quote accepted `2020-01-01` and reported availability. Source review of `ReservationsService.resolveDates` and the initial `preparePaymentRequest` path found no past-date check; no mutating request was used to test bypassing the frontend. UI guards cannot enforce this against direct API clients or a manipulated device clock. A server-side Manila-date rejection is required in availability/quote and transactional initial submission; backend files were not changed.

- Current lifecycle changes still need stateful end-to-end verification against the target deployment with staff approval/cleanup. Browser fixture success does not establish that deployed migrations, proof storage, staff review or concurrent inventory transactions work. Older verification notes below are historical; the current full frontend check and 55-test suite pass.

- The deployed Swagger read-only check confirms multipart `selectedExtras` and `FULL`/`DOWNPAYMENT` options are documented. This does not verify runtime multipart limits, database behavior, or live checkout/balance settlement. A subsequent package API request timed out after 45 seconds; no synthetic bookings or proofs were created in this verification attempt.
- Reference-only lookup: application lint, typecheck, production build, and 20 focused tests pass. The repository-wide check currently fails on formatting and lint issues in local Impeccable skill files and existing formatting elsewhere. Previous verification: all 19 focused extras/payment tests pass via `node --test tests/booking-payments.test.mjs tests/booking-extras.test.mjs`, including saved snapshots, effective schedules, request statuses, and legacy fallbacks. Test suites use separate temporary Vite caches to avoid conflicts with each other or a running dev server.
- Five additional React interaction smoke checks passed for downpayment checkout, stable timeout retries, changed-balance receipt review, failed-refresh blocking, and duplicate-submission protection. Desktop/mobile synthetic payment fixtures were visually checked. No project dependencies were added; deployed approval/settlement flows remain unverified.
- Part 3's synthetic reservation summary was visually checked at 660 px and 390 px with effective Manila schedules, saved extras, and separate payment amounts. Request-summary browser verification remains incomplete because its temporary preview stalled loading; all request statuses are covered by the focused render tests.
- Booking checkout UX now labels the final step `Review & pay`, repeats the authoritative booking/contact/total summary before submission, explains that staff approval is required, and displays backend-provided payment instructions when available with a safe fallback otherwise.
- Overnight package details use a single check-in/check-out range calendar. Valid dates remain selectable; the public API checks only the completed stay and guest count, and booking stays blocked for incomplete, failed, stale, or unavailable checks.
- Booking checkout UX now labels the final step `Review & pay`, repeats the authoritative booking/contact/total summary before submission, explains that staff approval is required, and displays backend-provided payment instructions when available with a safe fallback otherwise.
- `.env` is no longer tracked; the local file is preserved and ignored. Its four file-history revisions were reviewed: only public API-base-URL configuration was present, with no embedded credentials or query values in those URLs. History was not rewritten.
- `npm run test:browser` provides isolated-browser checkout regression scenarios with intercepted public APIs. Real backend/staff approval, proof storage and inventory-concurrency E2E remain separate deployment checks.
- Synthetic approval, rejection, and reconciliation records remain in development audit/payment history. The approved reservation was cancelled, and the other requests were rejected; all test inventory holds were released. Cancellation did not create an automatic refund for the synthetic verified payment.
- Legacy simulated payment components remain in `src/components/payment/`, but `/payment` redirects to `/manage-booking` and they are not part of the active flow.

## Next

- Verify OTP delivery and the implemented management flows against an approved target test booking when requested. Post-cancellation history needs backend read-access support, outside this frontend-only scope. See `docs/current.md`.

1. Resume live full/downpayment checkout, approval, balance-proof replacement, and settlement verification only when the user requests it and staff-side cleanup is available.
2. Optional follow-up: add durable full browser/API coverage for approval transitions, occupant replacement, and payment history.
3. Optional follow-up: remove legacy payment/static offer code only after confirming no remaining imports or product need.

## Seasonal nightly pricing display

Overnight catalog prices are labeled as starting rates that vary by date. Booking summaries use backend PER_NIGHT breakdowns to display the selected nightly rate, or a clearly labeled display-only average for mixed rates. Expandable price details show each charged night and the server package subtotal; extras and payable totals remain backend-authoritative. Pending quotes hide old nightly rates, and legacy quotes without a breakdown show the booking total without claiming a nightly rate.

Catalog rate correction: cards keep price and unit on one line, with a separate “Today’s rate” caption. Read-only public quotes resolve the Manila-today unit price (one overnight night or one day-tour guest); the current seasonal/weekday rule replaces the catalog fallback for display. Manila midnight refreshes the catalog rates. Quote failures retain the base price explicitly labeled “Regular rate”. Per-person prices now use basePrice rather than retired weekday/weekend fields. No inventory holds are created by catalog reads.

Package offer details now request a public reservation quote for selected dates and guest count, instead of updating availability alone. The panel immediately hides its reference rate when dates are entered, shows pending/error states, and blocks booking until the matching quote succeeds. Selected-date nightly or per-guest rates, mixed-night averages, full group/stay total, and dated price breakdowns are displayed before Book now. Responses are keyed to the complete selection and superseded requests cannot replace current pricing. No checkout hold or reservation is created.

Validation: 24 focused pricing, package-details, and date tests pass, along with targeted lint, typecheck and production build. Collaborative-browser fixtures verified seasonal-to-regular calendar changes before booking, mixed-night averages and exact totals, failed-quote price clearing/disabled booking, and retry recovery after changing guest count. Live localhost:5174 API reads remain blocked by deployed CORS; browser checks used isolated read-only quote fixtures. Full npm run check passes formatting but stops at the existing vite.config.js process/no-undef lint error.

Pricing transparency revision: no-date catalog and offer-detail prices now use the regular catalog basePrice with a separate “Varies by date” note; automatic today-rate quotes have been removed. Catalog date filters use matching reservation quotes for both availability and displayed rate/total, preserving dates on details links. Seasonal DATE_RANGE entries show a “Seasonal rate” indicator and their exact charged dates in catalog cards, offer details and checkout summary. Mixed nights remain explicitly labeled as averages. Invalid, loading or failed selections do not display regular prices as selected-date quotes.

Offer panel simplification: removed its expandable price breakdown and estimate disclaimer. The selected rate and total remain visible; seasonal quotes show “[Season name] pricing applied”, falling back to “Seasonal pricing applied” if the backend provides no name. Regular quotes show no seasonal message. Checkout breakdowns are retained.

Rate notice fix: named WEEKDAY rules now display the same compact “[Rule name] pricing applied” notice as DATE_RANGE rules. Confirmed via a read-only deployed quote that Draft Presidential Retreat returns a WEEKDAY rule named “test” at 10000.00 on 2026-10-30; previously the date-range-only filter hid its notice. Noncompact notices distinguish weekday and seasonal rules.

Featured-card typography polish: larger 14px “From” label, 28px price with a quieter separate unit, 24–26px medium serif headings, and more readable descriptions and date notes. Price blocks align at the bottom of each card; buttons use 14px labels with quieter shadows. Card hover no longer lifts the layout, and image/button motion respects reduced motion.

Featured-card typography revision: use one sans-serif family across card content, 20px semibold titles and prices, 14px descriptions/From/unit/button, and a 13px date note. From, amount and unit share one baseline instead of a stacked oversized price block. Removed the added CTA arrow.

Unified pricing-applied notices across offer details, catalog and booking summary. All use the named amber badge with “Seasonal pricing applied” fallback; removed the older noncompact branch that exposed “Weekday rate” and separate applied-date copy.

Booking summary placement: pricing-applied badge now sits inside Stay details directly beneath the nightly rate, rather than floating above View price details in a separate section. It hides while a new quote loads.

Guest-facing pricing badges now replace internal rule names with a display-only percentage off the regular package rate for uniform discounted rates. Percentages use integer cents and round down to avoid overstating savings. Mixed nights, increases or unavailable comparisons show “Seasonal rate”; only the primary package/unit is compared, excluding entrance lines and extras. Catalog, offer panel and booking summary pass the regular package context. Backend amounts and payment payloads are unchanged.

Booking summary hierarchy: keep the prominent booking total, group discounted nightly prices with a struck-through regular price and quiet percentage, hide repetitive breakdowns for single/uniform stays without added charges, and show a simple nights × rate line for uniform multi-night stays. Mixed nights and extra/entrance charges retain details. Schedule times have a separate “Stay schedule” label, and the final Due now/downpayment row always displays the backend payment amount.

## Inherited accommodation content (2026-11-16)

- Package/landing covers and all package galleries now share promotional-first,
  accommodation-cover fallback behavior. Package details deduplicate the same
  image ID or URL instead of concatenating duplicate entries.
- Package details include linked accommodation quantities, per-unit/combined
  capacity, photos, and active amenities. Amenities load from the existing public
  accommodation-type catalog with loading, missing-data and retry states;
  failure does not block the booking controls. Package inclusions remain separate.
- Backend unchanged. An arbitrary accommodation photo cannot be saved as a
  package-specific cover reference with the existing API. Manage the inherited
  cover on its accommodation, or use an optional package promotional cover.
- Booking repository is on main and matched freshly fetched origin/main at
  835064e before implementation. All changes remain uncommitted.

Verification: 13 focused gallery/details tests, lint, typecheck and production
build pass. Collaborative-browser synthetic reads verified inherited cover,
room quantities/capacities, active-only amenities, failed-read retry recovery,
and no horizontal page overflow at the measured narrow viewport (468 px).
No real booking, payment or catalog mutation was performed. Full `npm run check`
stops at an existing formatting issue in
`docs/qa/runs/2026-11-04-customer-frontend.md`; changed files pass formatting.

Customer package detail layout (2026-11-17): replaced accommodation cards with
compact photo-and-details rows, removed combined-capacity repetition and amenity
pill surfaces, and simplified package inclusions to an unboxed list. The main
gallery retains all package/accommodation photos; each room row uses its cover.
Layout validation: 13 focused gallery/details tests, lint, typecheck and production
build pass. Narrow collaborative-browser fixture inspection found no horizontal
overflow. Full repository formatting remains blocked by the existing QA markdown
format issue noted above. Hover/focus interaction was not re-tested in the browser.

Package amenity icon treatment (2026-11-17): enlarged Included accommodations
heading, added matching inline outline SVG icons for amenities and guest capacity,
and replaced inclusion checkmarks with contextual icons on small tinted tiles.
Unknown catalog labels retain their text and use a neutral check. No icon
package or backend change is required; the compact unboxed layout is retained.
Validation: 13 focused tests, lint, typecheck, changed-file formatting and build
pass. The collaborative browser verified a 24 px accommodation heading, three
amenity icons, three contextual inclusion icons, and no narrow-layout overflow.
The browser host disconnected before desktop resize/visual inspection; desktop
and hover/focus browser checks were not verified.

Package icons removed (2026-11-17): per user preference, amenities, capacity and
inclusions now render as plain text. Removed the custom SVG icon component and
keyword matching entirely; larger section headings and compact layout remain.

Universal feature markers (2026-11-17): every amenity uses the same small outline
diamond and every inclusion uses the same checkmark. No label parsing for icon
selection, custom per-feature icons, or icon background tiles are used.

## Booking input and navigation density (2026-11-17)

- Special requests accept up to 100 words and retain the API's 2000-character
  bound, with a visible word counter and paste limiting. Transaction references
  show the existing 150-character API limit; payment validation rejects longer
  restored/programmatic values without altering a financial reference.
- Extras remain selectable in a keyboard-focusable scroll region capped at about
  three desktop rows and 58dvh on smaller screens. Longer cards may reduce the
  number of fully visible rows. Mobile navigation keeps its sticky positioning
  and adds safe-area padding; panel overflow uses clip to avoid intercepting
  viewport sticky positioning.
- Lint, typecheck, build and changed-file formatting pass. Browser fixtures
  verified 100-word paste limiting, all 14 extras retained in a bounded scroll
  region, and visible sticky navigation without horizontal overflow at 390px.
  No tests were added, edited or committed. No live booking/payment mutation was
  performed. Full formatting check retains the pre-existing QA markdown issue.
