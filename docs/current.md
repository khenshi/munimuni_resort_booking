# Customer Frontend Integration Plan

Status: Proposed for review; audit and planning only

Updated: 2026-10-16

## Objective

Bring the customer booking SPA into parity with every customer-facing contract
described in `docs/frontend-integration-guide.md`: catalog and quote freshness,
payment accounts and proof flows, reference-only lookup, booking amendments and
cancellations, fee-aware previews and settlements, customer status history, and
transactional email expectations. Preserve backend-authoritative pricing,
payment amounts, balances, inventory, idempotent retries, and customer privacy.
This plan does not authorize frontend implementation yet.

## Evidence and confirmed contract

- `docs/frontend-integration-guide.md` is the contract handoff. Its payment
  account and reference-only lookup sections were corrected during this audit.
- The deployed `/api/v1/docs-json` confirms `GET /public/payment-accounts`,
  `externalReference` as a required field on both customer proof submissions,
  and no guest-supplied payment method. It currently still documents
  `BookingPaymentRequest.method: null`; the removal slice below intentionally
  removes that field from the target contract. `PaymentSubmission.method`
  remains a separate nullable field until staff classification.
- The same deployed document confirms reference-only reads:
  `{ reference }` for payment-request lookup and `{ bookingReference }` for
  reservation, occupant, and payment-submission lookups.
- Customer mutations still require email: initial checkout collects it,
  occupant replacement sends it, and initial/balance proof submissions send it.
  For restored reservations, use the email returned in `reservation.contact`.
- The focused booking tests currently pass 18 of 19 tests. The remaining
  failure is a stale test call that still supplies a payment method to the
  method-independent reference validator.
- The guide states that customer booking-management frontend work is separate
  from the backend milestone. No customer OTP, fee-policy, preview, amendment,
  cancellation, withdrawal, or request-history UI is present in the current
  worktree.

## Existing worktree coverage to preserve

The current uncommitted work already contains the payment-account API client,
shared account-instruction UI, removal of active customer payment-method
selectors, omission of `method` from initial and balance proof payloads, and
required transaction-reference validation. Treat those changes as existing
work; do not recreate or revert them.

## Guide-derived customer feature inventory

The implementation must account for all of these customer-public surfaces. The
staff-only portions of the guide remain outside this plan unless they change a
customer response or workflow.

- Public catalog browsing must tolerate package, accommodation-type, and
  booking-extra responses being cached for up to 60 seconds. Do not add a
  frontend cache layer; continue to obtain authoritative price, eligibility,
  schedule, extras, and availability from quote and submission responses.
- Initial booking checkout keeps the existing payment-first flow: active
  extras, authoritative quote lines and schedule, full/downpayment choices,
  proof upload, `PENDING_REVIEW`/`REQUIRES_RECONCILIATION`/approval/rejection
  status handling, private proof expiry, and saved booking snapshots.
- Customer payment instructions come from active public payment accounts,
  including bank/e-wallet method labels, account names/numbers, instructions,
  optional QR media, loading/retry/empty states, and no customer account
  selection. Do not cache the no-store account response; preserve QR dimensions
  and avoid cropping or lossy resizing. Payment-account availability must not
  block proof submission.
- Customer proof contracts omit guest-supplied payment method, require a
  nonblank `externalReference`, and keep identical retry payloads under the
  same idempotency key. Initial booking-payment request payloads and responses
  have no method field. Later `PaymentSubmission` responses may retain a
  nullable method until staff classification; that is a separate contract.
- Public reads are reference-only. Payment-request lookup uses `reference`;
  reservation, occupant, and payment-submission lookup use
  `bookingReference`. Email is retained only for checkout and mutations that
  require it, sourced from the returned reservation contact when appropriate.
- Booking management uses email OTP verification followed by an in-memory,
  short-lived management token. Customers can read fee policy, preview
  amendments/cancellations, explicitly acknowledge server-calculated outcomes,
  submit and retry requests, withdraw pending requests, and view safe request
  history.
- Amendment details cover package, dates, guest count, contact details, special
  requests, and selected extras. The UI must show proposal, booking version,
  expiry, revised charges/payable amount, balance due, maximum/net refund,
  available payments, and fee metadata without browser-side authoritative
  calculations.
- Customer history must distinguish `PENDING`, `AWAITING_CONTACT`, `APPROVED`,
  `REJECTED`, `WITHDRAWN`, and `SUPERSEDED`; show guest-safe messages and
  settlement amounts; surface stale-version, open-case, inventory, and
  settlement conflicts; and never expose internal reasons or private evidence.
- Pending requests and revision holds can block check-in without changing the
  reservation lifecycle. More expensive approved amendments can create a
  balance due; cancellation/amendment refunds are obligations until staff
  records an external payout. The frontend must not promise an automatic
  refund, charge, payment, or settlement.
- Customer-facing transactional email is part of the contract: request,
  reconciliation, approval, rejection, supersession, direct change,
  cancellation, refund/correction, confirmation/status, check-in, checkout,
  payment, rental issuance/extension/added-rental-charge, and
  contact-email-change events use the booking contact email.
  Initial proof submission must not be presented as confirmation. The SPA has
  no customer account inbox; provider delivery remains a backend concern.
- Shared payment evidence remains private and short-lived. Render proof status,
  rejection/replacement history, and expiring links without persisting storage
  identifiers or treating signed URLs as permanent assets.

## Implementation sequence

### Part 0 — Remove `BookingPaymentRequest.method` from the contract

Complete this backend/database and contract-cleanup slice before finalizing the
public customer frontend. The development database is disposable, so do not
add compatibility reads, writes, transforms, aliases, or fallback handling for
the removed field.

- Remove `method` completely from the Prisma model and database state for
  `BookingPaymentRequest`. Recreate or reset the disposable development
  database as needed; do not preserve an old column or an old-input API window.
- Remove the field from booking-payment request input DTOs, output DTOs,
  serializers, OpenAPI schemas/examples, controller/service mappings, response
  fixtures, request fingerprints, idempotency comparisons, seed scripts, reset
  scripts, and all related tests.
- Ensure `POST /public/booking-payment-requests` neither accepts nor returns a
  payment method. Its response must not contain `method: null` or any other
  booking-request method field.
- Keep payment methods where they remain authoritative: `Payment.method`,
  `PaymentSubmission.method`, refund records, payment-account classification,
  and immutable receiving-account snapshots. Do not remove or collapse those
  contracts into the booking-request change.
- Update frontend integration notes and examples to remove every reference to
  `BookingPaymentRequest.method`. Keep `PaymentSubmission.method` documentation
  separate and explicitly nullable where staff classification has not happened.
- Regenerate and inspect the backend OpenAPI document and frontend response
  fixtures after removal. Prove that initial booking-request payloads and
  responses contain no method field while retained payment records still do.

### Part 1 — Normalize the public lookup boundary

Update the API wrappers and `ManageBookingPage` so read requests send only the
reference fields accepted by the backend:

- Payment-request status refresh uses `{ reference }`.
- Reservation, occupant, and payment-history reads use `{ bookingReference }`.
- The manage form asks for only the booking or payment-request reference.
- After a reservation read succeeds, retain the returned contact email in
  React memory only for the occupant-replacement and balance-proof mutation
  payloads. If the contact email is absent, show a safe unavailable state and
  do not submit a mutation that the backend will reject.
- Keep the reference private: do not add it to URLs, storage, analytics, or
  logs. Preserve generic not-found and throttling messages.

Likely files: `src/api/booking-payment-requests.js`, `src/api/reservations.js`,
`src/api/occupants.js`, `src/api/payment-submissions.js`,
`src/pages/booking/ManageBookingPage.jsx`, and
`src/pages/booking/BookingConfirmationPage.jsx`.

### Part 2 — Preserve the payment-account and proof flow

Verify the existing customer changes against the deployed contract without
expanding scope:

- Keep the shared payment-instruction component on initial checkout and
  remaining-balance proof submission.
- Render loading, retryable error, empty-account, account-detail, instruction,
  and QR states. Treat account availability as informational; it must not block
  customers who already have a valid proof submission path.
- Keep payment option and amount sourced from the quote, retain exact decimal
  strings, require the full current balance for balance proofs, and preserve
  identical retry keys.
- Keep `method` out of initial booking-payment multipart requests and
  `BookingPaymentRequest` response rendering entirely. Continue to tolerate
  nullable `PaymentSubmission.method` in later balance-proof history. Do not
  add customer account selection or staff approval behavior to this repository.

Likely files: the existing changes in `src/api/payment-accounts.js`,
`src/components/booking/PaymentAccountInstructions.jsx`,
`src/components/booking/sections/BookingStepPayment.jsx`,
`src/features/booking/payment.js`, and the payment panel in
`src/pages/booking/ManageBookingPage.jsx`.

### Part 3 — Align focused regression coverage

Update tests and fixtures for the new boundary:

- Remove obsolete `paymentMethod` fixture fields and method-dependent validator
  calls from `tests/booking-payments.test.mjs` and `tests/booking-extras.test.mjs`.
- Assert the initial and balance multipart bodies contain
  `externalReference` and do not contain `method` or `paymentMethod`.
- Assert booking-payment request responses and examples contain no `method`,
  while balance `PaymentSubmission` responses may contain nullable `method`.
- Add mocked client coverage for the payment-account endpoint and the shared
  loading/error/empty/account/QR rendering states where the existing test setup
  can exercise them.
- Add exact request-body coverage for reference-only payment-request,
  reservation, occupant, and payment-history lookups, plus mutation coverage
  proving the recovered reservation email is used only where required.
- Keep regression coverage for changed quote totals, `409` refresh/review
  blocking, pending/rejected proof states, and duplicate-submission protection.

### Part 4 — Browser and contract verification

After implementation, run the focused tests and `npm run check`, inspect the
final diff, and perform browser checks at desktop and narrow mobile widths for:

- initial checkout payment instructions and QR rendering;
- payment-request confirmation refresh using only its reference;
- reference-only manage-booking lookup;
- confirmed reservation balance proof and occupant replacement using the
  recovered contact email;
- account endpoint loading, retry, empty, and unavailable states;
- proof URLs remaining short-lived and no customer credentials entering URLs or
  persistent storage.

Use the deployed OpenAPI document for request-shape proof. Do not execute
approval, account-management, QR-upload, or other mutating staff routes during
this customer audit unless separately authorized with disposable data.

### Part 5 — Add customer booking-management access

Add the public booking-management client and customer route/surface described by
the guide:

- Request an OTP with `{ bookingReference, email }` and show only the generic
  `202` confirmation, without revealing whether a booking or delivery exists.
- Verify a six-digit string OTP and retain only the returned management token in
  React memory. Enforce the ten-minute OTP expiry, 60-second resend cooldown,
  five-send/five-attempt limits, token expiry, logout/expiry reset, and generic
  `400`, `401`, `429`, and `503` recovery states.
- Send the token only in the required `Authorization` header. Never put the
  token, OTP, email, or booking reference in storage, URLs, analytics, or logs.
- Separate OTP credentials from the existing reference-only reservation and
  payment lookup credentials; do not merge the two flows.

Likely additions include a booking-management API module, a dedicated access
and OTP UI, in-memory management state, and route-level error/retry handling.

### Part 6 — Implement fee-aware amendment and cancellation requests

Build the authenticated customer flow after OTP verification:

- Read `fee-policy` before offering an action and display the fixed change and
  cancellation fees, currency, and approval requirement.
- Create cancellation previews without details. Create amendment previews
  with the complete proposed package, dates, guest count, contact fields,
  special requests, and canonical selected extras.
- Render the server's proposal, `feeQuote`, `balanceDue`, `maximumRefund`,
  booking version, available payments, and preview expiry. Require a deliberate
  `acknowledgeFees: true`; never infer acknowledgement or calculate fee,
  refund, revised payable, or balance values in the browser.
- Submit requests with a fresh UUID per intended submission and preserve the
  same payload/key for uncertain retries. Support pending-request withdrawal and
  paginated request history.
- Allow only one unresolved request or revision hold per booking, and allow
  these requests only before check-in. Do not let a new request overwrite a
  pending or held case.
- Handle expired previews, changed payment obligations/details, stale booking
  versions, unavailable inventory, open unresolved cases, and settlement
  conflicts with a fresh-preview/retry path. Do not silently edit a stale
  proposal.
- Do not assess a fee or initiate an automatic payment/refund at submission;
  approval and external settlement remain backend/staff decisions.

Likely files include a booking-management API client, fee-policy/preview/request
components, an amendment form that reuses package/extras data, and shared
server-money/status/error presentation utilities.

### Part 7 — Present customer booking-change status and settlement history

Extend restored-booking and request-history views to show the guide's safe
customer contract:

- Present `PENDING`, `AWAITING_CONTACT`, `APPROVED`, `REJECTED`, `WITHDRAWN`,
  and `SUPERSEDED` states with guest-safe copy and no internal staff reasons.
- Read `changeStatus` and readiness-related blocking states so customers know
  when an unresolved request or revision hold prevents check-in.
- Show approved proposal effects, saved package/extras/schedule snapshots,
  revised charges, balance due, maximum/net refund, settlement agreed amount,
  retained fee, refunded amount, and remaining obligation when returned.
- Surface server readiness blockers such as `REFUND_PAYOUT_DUE` when returned;
  never imply that a promised refund has already been paid.
- Keep initial booking payment requests, balance proofs, booking-change
  requests, and historical settlements as separate concepts. Do not treat a
  proof upload, approved request, or refund promise as money settled unless the
  backend says so.
- Provide replacement/retry affordances for rejected proofs and requests while
  preserving private evidence links and idempotency rules.

### Part 8 — Integrate catalog freshness and customer notification expectations

Finish the cross-cutting customer behavior from the guide:

- Do not cache public package, accommodation, or extra data in the SPA. Show a
  recoverable stale/refresh path and always re-quote before submission.
- Keep customer email/contact changes synchronized with the backend contract;
  never claim that email delivery or provider acceptance means a booking,
  payment, refund, or amendment is complete.
- Align confirmation, request-status, lookup, amendment, cancellation, payment,
  check-in, checkout, and refund UI copy with the corresponding transactional
  email events. Do not build the staff inbox or provider worker in this repo.
- Keep a clear no-email path for walk-ins while preserving normal customer
  booking contact-email requirements.

## Acceptance criteria

- Every customer read request matches the deployed reference-only DTO exactly.
- Only checkout and customer mutations carry email; lookup UI no longer asks for
  email solely to read a record.
- Customer multipart requests contain no guest payment method and always include
  a nonblank transaction reference.
- `BookingPaymentRequest.method` is absent from the Prisma/database contract,
  DTOs, API responses, examples, services, fingerprints, seeds, reset scripts,
  fixtures, and tests, with no compatibility handling. Retained payment-method
  fields remain covered by their own contracts.
- Account instructions are shared by initial and balance-proof flows and fail
  safely without blocking valid proof submission.
- Backend-returned amounts, schedules, extras, statuses, nullable
  `PaymentSubmission.method` values, and short-lived proof URLs remain
  authoritative and correctly presented; initial booking-request responses
  contain no method field.
- Customers can complete OTP access, fee-aware preview/acknowledgement,
  amendment/cancellation request, withdrawal, history, and settlement-status
  flows without exposing staff-only data or persistent credentials.
- Customer-facing notification expectations and catalog freshness behavior are
  represented without adding a customer account inbox or client-side authority.
- Focused tests pass, `npm run check` passes, and browser verification covers
  the flows above without changing unrelated worktree files.

## Out of scope and stop condition

Do not modify the backend contract, staff/admin frontend, staff inbox,
payment-account management, approval routes, provider worker, or add
dependencies. Walk-in creation, staff password recovery, revenue reports,
housekeeping, and internal settlement approval remain staff/backend concerns;
only their customer-visible status or email contract is represented here. Stop
after Part 8 for review before further payment or booking-management changes.
