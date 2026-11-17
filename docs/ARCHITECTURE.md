# Architecture

## Overview

Single-page React application hosted as static assets. The browser calls the resort backend's unauthenticated customer API; the frontend has no database or server-side session. Vercel rewrites all paths to `index.html` for client routing.

## Modules

- `src/pages/`: route-level composition for landing, packages, booking, confirmation, lookup/management, and content pages.
- `src/components/`: domain UI and local flow logic (`landing`, `packages`, `booking`, `shared`).
- `src/features/`: offer adapters/utilities and shared booking presentation.
- `src/api/`: one fetch client plus public package, reservation, occupant, and payment-proof endpoint wrappers.
- `src/index.css`: Tailwind v4 theme tokens and shared UI primitives.
- `src/data/` and offer static data: marketing/legacy content, not authoritative booking state.

## Customer Data Flow

```text
public package API -> catalogue/details
package + dates + guests + extras -> availability/quote API -> estimated total/full payment/downpayment
contact + selection + payment option -> timed checkout hold -> frozen snapshot/amount/expiry
hold reference + payment proof -> booking payment request -> request reference/review state
request reference -> request lookup -> approved booking reference when available
booking reference -> reservation, occupants, and compatible legacy proof submissions
occupant/balance-proof mutation -> refresh reservation lookup data
```

Form data stays in React memory. A bounded session recovery record stores only checkout/request references, retry UUIDs, the offer slug/type, a timestamp and cancellation progress; no contact details, transfer references, receipts or proof URLs are persisted. The backend owns active packages, capacity, pricing, inventory holds, payment review, and reservation creation. Quote calls do not hold inventory; proceeding to payment creates a server-timed hold that transactionally rechecks price and availability and freezes the booking snapshot. Hold refresh does not extend expiry. Explicit cancellation sends the original creation key as a body-only credential; navigation and unload preserve the hold. Payment instructions and receipt inputs appear together, without a transfer marker. Payment details hide cancellation locally; proof/request keys protect submitted or uncertain payments across refreshes. Legacy transfer markers are ignored. Failed cancellation retains the original key for retry; a converted-hold conflict directs customers to lookup/support. Proof submission references that hold rather than resending booking details. Reservations have only CONFIRMED, CHECKED_IN, CHECKED_OUT and CANCELLED lifecycle states. Payment requests retain PENDING_REVIEW, APPROVED and REJECTED; review holds have no automatic expiry. Only confirmed reservations accept online balance proofs, and public occupant edits close at check-in. Lookup routes are chosen from the source-specific reference, and request versions prevent stale results from replacing a newer lookup.

`src/features/booking/payment.js` selects server-provided full/downpayment amounts and validates proof/reference inputs. Checkout selects full/downpayment before starting the hold, then submits its exact required initial amount. Active holds suppress new quote/catalog reconciliation and lock booking edits. Expiry blocks normal proof input; a deliberate restart requotes and uses a new key. An uncertain previous proof submission can be retried with its saved key, original transfer reference and receipt, including after conversion or expiry, to recover an existing response. First-upload validation failures clear that attempt; validation failures on an uncertain retry retain the original recovery key. See `docs/checkout-holds.md` for recovery limits. Balance uploads use the exact current `paymentSummary.balanceDue`, preserve identical retry keys, refresh after conflicts, and require receipt review when that balance changes. Pending proofs and failed conflict refreshes block another upload until authoritative status is available.

`SavedBookingDetails.jsx` shares snapshot-extra and effective-schedule presentation between request receipts and reservation lookup. Saved names, quantities, unit prices, subtotals, and schedule timestamps come directly from each booking response, never from the current extras catalog or browser arithmetic. Timestamps render in Asia/Manila; older records fall back to saved dates/clocks and tolerate absent extras. Request amounts are historical submissions, not a source for the current reservation balance.

Overnight details use a single range picker. Calendar navigation and partial selections make no API requests; the editor debounces availability for the complete selected range and guest count. Responses are tied to that selection, and errors require explicit retry. The calendar does not infer per-day availability from a failed request or mark unqueried dates as available.

The `/manage-booking/*` route keeps one management component mounted across its
summary and `/manage-booking/change` views. The verified access panel owns amendment
state, and renders the editor into the change page’s workspace. The summary view is
hidden while editing, preserving the in-memory session, draft and idempotency key
without URL credentials or persistent storage. Direct change-page visits return to
lookup when no booking context exists. The change page reuses the booking header,
grid, package overview, configurable step indicator, stay controls and contact fields;
its sidebar presents amendment-specific saved/revised amounts from backend evidence.
`useBookingChangeEstimate` debounces complete financial selections for 600ms through
the existing amendment-preview endpoint, using saved contact details so contact
editing does not repeatedly requote the stay. Results are keyed to the selection
and booking version; stale responses are ignored, and expired/error results require
retry. The old booking total is never an estimate fallback. These pricing-only
previews do not advance steps or supply submission tokens: explicit review always
requests its own fresh preview with the edited contact and refund preference.
Amendments carry forward the reservation’s saved payment option (with its saved
percentage as a legacy fallback), rather than offering a new checkout plan.
`BookingChangePaymentSummary` is shared by the estimate and final review. It shows
backend `availablePayments`, `balanceDue`, `maximumRefund` and `paymentShortfall`;
`preview.requiredPayment` is the deposit/full-payment threshold before existing
payment credit, and is not presented as another customer payment. A positive shortfall is part of the
remaining balance and becomes payable after approval, not an additional charge.

Cancellations retain the native dialog. The shared overnight calendar has an opt-in
check-out adjustment for amendments; its default booking/offer behavior is unchanged.
Moving arrival past departure preserves the current number of nights, with a
one-night fallback. Every change still requires a fresh backend preview.

Booking date limits share `useTodayISODate`, which refreshes at Manila midnight
and tab focus/visibility changes. Date-only arithmetic uses UTC calendar days;
selection and submission guards reject past/malformed dates and non-increasing
overnight ranges. Guest inputs share `GuestCounter` with editable values and
bounded −/+ buttons. Catalogue availability is debounced and keyed to selection
revisions, exposes retry after failed checks and never authorizes booking from
unknown/stale results. Restored catalogue filters replace expired or malformed saved
date ranges with today/next day in Manila (today for day tours), preserving future
ranges and other preferences. Open tabs also refresh expired searches when the Manila
day changes; explicit URL dates retain normal validation. These UX guards do not replace backend validation; the
currently observed server past-date gap is recorded in PROJECT_STATE.

## Identity and Authorization

There are no customer accounts or JWTs. Public restoration requires only the reference. Confirmed-booking management uses a separate email OTP exchange under `/public/booking-management`. Manage Booking keeps the opaque management token only in page component memory, uses it as a Bearer credential to read fee policy, and clears local access at server-returned expiry or HTTP 401, on lookup changes, reload or navigation. Code-request responses remain generic; a local 60-second resend cooldown supplements backend limits. `BookingAmendmentPanel` opens the dedicated change workspace (or a native cancellation dialog) from the verified card and retains its draft, backend preview and uncertain submission payload in component memory, even while OTP credentials expire and are reissued. It uses only protected public preview/request endpoints, checks unresolved requests before editing, and refreshes existing reservation/occupant/payment reads after confirmed submission. Catalogs are public package/extras data; day tours omit end dates and saved selections are never silently discarded. The browser displays decimal preview amounts without deriving fees or balances. Uncertain retries reuse the same preview/reason/acknowledgement/UUID; definite rejections permit a new preview and acknowledgement. The same request modal supports cancellation-only previews and submissions, without directly cancelling reservations. A shared uncertain-intent guard blocks conflicting requests and withdrawal until the original result is recovered. `BookingRequestHistory` reads all protected public request pages, projects only guest-safe fields, offers eligible confirmed withdrawal and refreshes the reservation after mutations or manual refresh. It displays backend settlement decimals per request without deriving totals. Verified loaded history is shared with the printable receipt and cleared on expiry, 401, lookup changes or failed refresh. Closed-booking detailed history is unavailable under existing backend OTP/authorization rules; the UI displays the public paid-refund total and directs guests to the resort. Mutations continue to submit the booking contact email returned by reservation lookup. Staff authentication/routes are outside this repository and must never be called by this application.

## Constraints

- Only `VITE_API_BASE_URL` is public frontend configuration; it must end in `/api/v1`.
- JSON requests use the shared client; proof uploads use browser-generated multipart boundaries and idempotency keys.
- Money remains a backend decimal string until display formatting. Booking dates use `YYYY-MM-DD`; displayed timestamps use `Asia/Manila`.
- Customer email and booking credentials stay out of query strings, persistent storage, logs, and analytics. Email links may carry a validated reference in a URL fragment for prefilling; Manage Booking immediately removes it with history replacement. It stays in component memory, and guests select View status to load details. Fragments are not sent to HTTP servers or Referer headers; forwarded links still reveal the reference to their recipient.
- Proof URLs are private, short-lived, and must not be treated as permanent assets.

## Package accommodation presentation

`getPackageGallery` resolves promotional photos and directly linked accommodation
photos with one cover policy: a package cover/first package photo takes priority,
otherwise use the first linked accommodation's cover/first photo. The offer
adapter, landing cards, catalog, checkout overview, and package details share
this resolution. Repeated image IDs or exact URLs are shown once per gallery;
separately uploaded copies with different identities cannot be reliably detected.

Package details load amenities separately through the existing public
`/public/accommodation-types` endpoint. `IncludedAccommodations` matches only
linked type IDs and groups quantity, capacity, room photos and active amenities
by type. A failed amenity read exposes retry without blocking package pricing or
booking. Editable package inclusions remain separate benefits; amenities are
never copied into them. No backend contracts or historical booking data change.

Booking panel overflow uses `clip` so rounded surfaces do not create an unwanted
scroll container for the mobile sticky navigation. Extras own their bounded
scroll region; input word/reference limits live in `features/booking/input-limits`.

The main Manage Booking screen uses `ManageBookingOverview` for its stay/payment
summary; `ReservationSummary` remains the print receipt's detailed snapshot.
Overview actions reveal and scroll to the existing payment or guest sections.
Native disclosures keep lookup, bank instructions and saved detail out of the
initial overview. Refresh keeps the loaded view mounted to retain form drafts.
