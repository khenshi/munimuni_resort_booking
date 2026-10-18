# Customer Frontend Integration Plan

Status: Core checkout and lifecycle alignment implemented; customer booking-change features remain planned

Updated: 2026-10-18

## Objective and scope

Align the customer SPA with the backend's public booking contracts while preserving
backend-authoritative prices, availability, payments, refunds, inventory and status.
The core checkout/lookup work is implemented in the current worktree. This update
records progress and updates FAQ/policy copy; it does not start the remaining OTP,
amendment, cancellation or history implementation.

The backend repository is read-only for this work. Its active plan is
`docs/plans/current.md` (currently no active plan). The frontend
handoff is `docs/frontend-integration-guide.md` and
`docs/frontend-integrations/checkout-holds.md`; where older notes disagree with
current backend DTOs and services, verify the source before implementation. A
source-level contract check does not establish target-deployment readiness.

## Current contract

- Initial checkout sends booking details, canonical extras, full/downpayment choice
  and a retry UUID to `POST /public/checkout-holds`. The returned hold freezes the
  snapshot, total and required amount and reserves inventory until server expiry.
- Proof submission sends only `holdReference`, exact held `amount`, transaction
  reference, proof file and a separate retry UUID. A timely matching submission
  becomes `PENDING_REVIEW`; late/mismatched proofs return `REJECTED` with structured
  rejection codes. No pending reservation is created.
- Eligible `PENDING_REVIEW` requests keep inventory until staff action, with no
  automatic review timeout. The timed pre-payment hold is a separate lifecycle.
- Staff approval of the required full payment or downpayment atomically creates
  a `CONFIRMED` reservation and verified initial payment. No second customer
  booking-confirmation action is required.
- Request review states are `PENDING_REVIEW`, `APPROVED`
  and `REJECTED`. Reservation states are `CONFIRMED`, `CHECKED_IN`, `CHECKED_OUT`
  and `CANCELLED`. Balance-proof `PENDING`/`REJECTED` states remain separate.
- Rejected initial requests release their holds and retain history. They do not
  create reservations or automatically refund money. Explain structured rejection
  codes and direct already-paid customers to resort support before another payment.
- Requests and reservations retain separate references linked after approval.
  Request lookup sends `{ reference }`; reservation, occupant and proof-history
  lookup sends `{ bookingReference }`. All reads are reference-only.
- Balance proofs require a confirmed reservation and the exact current server
  balance. Pending proofs are not verified payments. Full settlement is required
  before check-in and checkout; reservations have no payment-deadline countdown.
  Only temporary checkout holds use a payment-window countdown.
- Public occupant edits are allowed only before check-in. Balance-proof and
  occupant mutations use the contact email recovered from reservation lookup;
  missing email closes those mutation controls.
- `BookingPaymentRequest` has no `method` field in the current backend DTO or
  serializer. Guest proof payloads omit payment methods. Payment accounts and
  staff-classified payment/`PaymentSubmission` methods remain distinct contracts.

Source checks: backend `src/reservations/dto/reservations.dto.ts`,
`src/payments/dto/booking-payment-requests.dto.ts`,
`src/payments/booking-payment-requests.service.ts`,
`src/payments/payment-submissions.service.ts` and
`src/guests/occupants.service.ts`.

## Implemented

- Timed checkout holds, frozen-snapshot payment UI, refresh/resume and bounded
  recovery identifiers, expiry/restart, failed-refresh guards and original-key
  retries after uncertain responses. See `docs/checkout-holds.md` for details and
  backend recovery limitations. Reconciliation status/copy has been removed.

- Four-step checkout with public package/extras data, one overnight range picker,
  authoritative quotes, full/downpayment choices and receipt/reference validation.
- Shared active bank/e-wallet instructions with optional QR, loading, retry and
  empty states. Account-list availability does not block customers who already paid.
- Initial-request acknowledgment, refresh, linked approved-booking navigation,
  reference-only lookup, saved stay/extras/schedules, expiring proof links and print.
- Confirmed-reservation balance proofs, current balance display, rejected-proof
  replacement, pending-proof guards, and retained retry keys.
- Lifecycle cleanup: removed pending/rejected/expired reservation branches and
  deadline UI/timers. Public guest editing closes at check-in, checkout or cancellation.
- Source-specific reference routing, invalid-reference feedback and stale-lookup
  protection. A newer lookup cannot be overwritten by an older response.
- Receipt retention when returning to Review & Pay, file-error clearing on
  replacement, contact validation after server errors, correct special-request
  error routing, Unicode/single-character names and international phone support.
- Guest editor refreshes changed records even when the count is unchanged;
  duplicate guest-save and checkout-submit clicks are guarded.
- FAQ and policies describe manual review, downpayments, balances before check-in,
  resort-assisted changes/cancellations, fee review and refunds as separate payouts.
  They do not advertise change controls that the frontend has not implemented or
  invent free-cancellation windows, fixed fees or refund processing times.

## Verification and remaining release checks

- Calendar audit completed: landing, catalogue, offer details and checkout share
  date validation and refreshing Manila-day limits; guest counts use a shared
  editable −/+ control. Past/malformed dates, invalid overnight ranges and guest
  counts, stale/failed availability, quote retries, midnight rollover and future
  birth dates have regression/browser coverage. Birth dates intentionally allow
  historical values. Search does not silently change the stay type. As of
  2026-10-18, expired or malformed saved catalogue dates reset to today/next day
  in Manila (today for day tours), including when a suspended tab resumes on a
  later day. Valid future dates and guest/sort preferences remain; explicit URL
  dates still receive normal validation.
- Backend enforcement remains a release gap: read-only public availability and
  quote calls accepted `2020-01-01` as available. The initial submission source
  path also lacks a past-date guard. Frontend checks are in place, but a direct
  API caller/device-clock manipulation cannot be prevented by the SPA. Reject
  past Manila dates transactionally on the backend before claiming this invariant
  is enforced universally. No real past-date submission was attempted, and the
  backend remains unchanged.

- `npm run check` passes formatting, lint, typecheck and production build.
- `node --test tests/*.test.mjs` passes all 64 tests. The old method-validator
  fixture failure and integration-guide formatting blocker are resolved.
- Browser fixtures cover full/downpayment amounts, retained/replaced receipts,
  validation recovery, stable retry keys, duplicate submission, structured rejection codes,
  approval/reference handoff, out-of-order lookups, mutation eligibility, same-count
  occupant refresh and duplicate guest saves. Earlier UI checks covered desktop
  and mobile layouts and payment-account loading/error/retry/empty/QR states.
- Availability and quote reads used the running service. State-changing booking,
  proof and guest-save responses were intercepted. No real booking, payment,
  staff approval or database mutation was performed in this verification.
- Stateful target-deployment testing remains: full/downpayment submission and
  proof storage, staff approval/rejection, resulting references and balances,
  balance settlement and inventory release. Source checks and browser fixtures
  do not establish deployed migrations, provider delivery or transaction safety.
- Timed-hold browser fixtures additionally cover reload recovery, frozen amounts,
  failed pre-submit refresh, duplicate clicks, lost-response retry keys, converted
  hold recovery, blocked storage, expired-hold restart and rejected 201 responses.
  Desktop/mobile layouts were inspected; all mutations were intercepted.
- `npm run test:browser` now provides a durable isolated-browser checkout suite
  with intercepted APIs. Stateful deployed-backend E2E coverage is still outstanding;
  extend approval, inventory-concurrency and real proof-storage checks separately.
- Demo GCash's seeded QR points to `example.invalid`; a real asset is a backend
  data/setup task. Do not replace it with an invented payment destination.

## Next 1 — Customer booking-management access

Backend routes are implemented under `/public/booking-management`, but the
frontend has no client, OTP screen or management session yet. Verify deployment
availability first: the service is gated by `BOOKING_CHANGES_ENABLED` and depends
on OTP email delivery.

- Request OTP through `POST /otp` using booking reference and contact email.
  Preserve the generic `202` response; it does not prove eligibility or delivery.
- Verify a six-digit string through `POST /otp/verify`. Keep the returned management
  token in React memory only and use its returned expiry; no persistent storage,
  URL, analytics or logging of OTPs, tokens, references or contact data.
- Provide resend cooldown, expiry and recovery UX. The current backend uses a
  ten-minute OTP, 60-second resend interval, five-send/five-attempt protection and
  a 15-minute management token. The backend remains authoritative for these limits.
- Send the token in the required Authorization header only to the public management
  endpoints. Keep management access separate from reference-only status lookup.
- Handle invalid/expired credentials, throttling, disabled service and network errors.

## Next 2 — Fee-aware changes and cancellations

After OTP access, implement the existing public management endpoints:

| Endpoint suffix               | Customer action                                                   |
| ----------------------------- | ----------------------------------------------------------------- |
| `GET /fee-policy`             | Read configured change/cancellation fees and approval requirement |
| `POST /preview`               | Preview an amendment or cancellation without holding inventory    |
| `POST /requests`              | Submit an acknowledged proposal for staff review                  |
| `GET /requests`               | Read paginated guest-safe change history and settlements          |
| `POST /requests/:id/withdraw` | Withdraw an eligible unresolved request                           |

- Amendment previews include the complete proposed package, dates, guests,
  contact details, special requests and canonical extras. Cancellation previews
  omit amendment details.
- Display the returned proposal, fee quote, revised charges/payable amount,
  balance due, available payments, maximum/net refund, booking version and expiry.
  Never calculate authoritative fees or refunds in the browser.
- Require explicit `acknowledgeFees: true`. Preserve the same payload and UUID
  for uncertain submission retries; request a fresh preview after stale-version,
  expiry, inventory, changed financial details or settlement conflicts.
- Permit changes only before check-in and respect the backend's single unresolved
  request/revision-hold protection. Submission does not approve a change, charge
  a payment, cancel a reservation or pay a refund.

Source: backend `src/booking-management/booking-management.controller.ts`,
`dto/booking-management.dto.ts` and `booking-management.service.ts`.

## Next 3 — Change status and settlement presentation

- Show change-request `PENDING`, `AWAITING_CONTACT`, `APPROVED`, `REJECTED`,
  `WITHDRAWN` and `SUPERSEDED` separately from reservation and proof statuses.
- Consume the public reservation's `bookingVersion` and `changeStatus` instead of
  silently ignoring unresolved changes. Show guest-safe messages and history;
  never expose internal staff reasons or private evidence identifiers.
- Show returned settlement agreed amounts, retained fees, refunded amounts and
  remaining obligations. An agreed refund is not a completed payout.
- Explain unresolved-change/readiness blockers only where the public contract
  exposes them. Do not call staff-only stay-readiness routes from this SPA.
- Refresh authoritative booking and financial state after approved changes and
  submissions. Retain saved package, extras and effective Manila schedules.

## Next 4 — Cross-cutting completion and release

- Preserve the existing uncached SPA data flow. Public catalog responses may be
  server-cached for up to 60 seconds; quote and submission determine actual price,
  availability and eligibility.
- Align future change/cancellation/status copy with backend email events without
  promising delivery. Email delivery is a backend/provider concern, not evidence
  that a booking, payment or refund is complete; no customer inbox is required.
- Keep no-email walk-in lookup readable while unsupported customer mutations remain
  closed. Walk-in creation and on-site corrections belong to staff tools.
- Extend tests for exact public request bodies, returned token expiry, OTP errors,
  fee acknowledgment, preview conflicts, retry identity, request history/withdrawal,
  settlement distinctions, loading/retry states and mobile/keyboard behavior.
- Run full checks and controlled end-to-end verification on the target deployment
  with explicit test-data/cleanup arrangements before claiming live readiness.

## Boundaries

Do not change the backend, database, staff/admin frontend, payment-account setup,
provider worker or approval routes in this customer frontend task. Unified staff
booking lists, unit reassignment, staff payment classification, refunds/payout
recording, revenue, housekeeping and rentals remain staff/backend responsibilities.
Implement future customer work through public endpoints only, without introducing
client authority over availability, eligibility, prices, fees or settlement.
