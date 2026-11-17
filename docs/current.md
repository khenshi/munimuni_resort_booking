# Booking-management frontend: current plan

Updated: 2026-11-18

## Reservation guest details (2026-11-18)

Manage Booking requires a date of birth for every guest and sends no category
field. The backend derives `ADULT` or `MINOR` from the birth date on the
reservation `startDate`; any returned label is display-only.

## Scope and current position

`docs/frontend-integration-guide.md` is now the handoff contract for the
booking-management customer flow and the staff/admin review flow. It replaces
the older broad integration notes with the current OTP, preview, request,
payment-gate, refund, error, and acceptance rules.

This repository contains the customer-facing booking SPA. The customer side
now implements OTP access, fee-policy loading, amendment and cancellation
previews, request submission, request history, withdrawal, guest-safe refund
information, and payment-gated amendment proof submission. Local implementation
and runtime/build verification are complete. The remaining work is controlled
verification against the target API and deployment:

| Area                       | Current position                                                                          | Next work                                                                  |
| -------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| OTP and management session | Implemented with a memory-only token                                                      | Verify the protected payment-proof request against the target API.         |
| Fee policy and previews    | Implemented with payment/refund choices and fee quote v2 validation                       | Run live contract verification.                                            |
| Request history            | Implemented with all guide statuses                                                       | Verify server response fields and refresh behavior against the target API. |
| Payment-gated amendment    | Implemented with exact server amounts, deadline checks, Bearer auth, and same-key retries | Verify proof storage and staff review transitions against the target API.  |
| Staff/admin review         | Not part of this customer SPA                                                             | Keep the guide as the handoff contract for the admin frontend.             |

The backend, OpenAPI document, and Zod DTOs remain authoritative. The browser
must not calculate authoritative money, availability, cutoff, payment, or refund
values.

## Guest workflow implemented and to verify

The intended guest journey is:

```text
Booking reference + email
        -> Request OTP
        -> Verify OTP and start a short-lived management session
        -> Load the current fee policy
        -> Choose amendment or cancellation
        -> Build and preview the request
        -> Review exact fees, refund, balance, and payment choices
        -> Acknowledge fees and submit for staff approval
        -> Refresh request status
             |-> APPROVED / REJECTED / EXPIRED
             |-> AWAITING_CONTACT
             |-> AWAITING_PAYMENT -> submit proof -> wait for staff review
```

### 1. Start access

The guest enters a booking reference and contact email, requests a six-digit
OTP, and verifies it. OTP responses must remain generic and must not reveal
whether a booking exists. Store the returned management token only in React
memory. Clear it on expiry, `401`, reload, navigation, or a new lookup, then
restart verification.

### 2. Review policy and choose a request

After verification, load the fee policy with
`Authorization: Bearer <managementToken>`. The guest chooses:

- **Cancellation:** preview `{ kind: "CANCELLATION" }`.
- **Amendment:** load the public package and extras catalogs, edit the proposed
  stay/contact/details, and send the selected `FULL` or `DOWNPAYMENT` option.

For amendments, offer `refundTiming` only when the preview provides choices.
Never derive the downpayment, fee, refund, or accepted payment amount locally.

### 3. Review the server preview

Show the server response, including the proposed snapshot, booking version,
preview expiry, fee quote version 2, maximum refund, balance due, required
payment, payment shortfall, accepted payment amounts, refund timing, and
`submissionEligibility`. Disable submission when `canSubmit` is false. A
preview does not hold inventory; the server rechecks all conditions on submit.

The guest must provide a reason and explicitly acknowledge the displayed fees.
If the preview is stale or expired, discard it and require a fresh preview.

### 4. Submit and track the request

Submit the preview token, acknowledgement, reason, and a UUID idempotency key
with the management Bearer token. On success, show the request reference and
staff-review state; do not claim that the booking has already changed.

Load all request-history pages with the same token. Only guest-origin unresolved
requests that the server says are eligible may be withdrawn. Withdrawal leaves
the booking unchanged and must refresh both history and booking data.

| Status             | Guest-facing behavior                                                        |
| ------------------ | ---------------------------------------------------------------------------- |
| `PENDING`          | Submitted for staff review; show refresh and eligible withdrawal.            |
| `AWAITING_CONTACT` | Staff needs contact or clarification; do not promise approval.               |
| `AWAITING_PAYMENT` | Show the deadline and accepted amounts; the original booking remains active. |
| `APPROVED`         | Show the final result and any refund obligation or due date.                 |
| `REJECTED`         | Show only the guest-safe message; allow a fresh preview when appropriate.    |
| `EXPIRED`          | Explain that the request/payment window expired; require a fresh preview.    |
| `WITHDRAWN`        | Show the request as closed.                                                  |
| `SUPERSEDED`       | Show it as historical and point to the newer request.                        |

### 5. Pay an approved amendment when required

When a staff-approved amendment enters `AWAITING_PAYMENT`, refresh the request
before showing the proof form. Confirm that it is still payable and before
`paymentDueAt`. Submit one image, an amount exactly matching one of the server's
`acceptedPaymentAmounts`, an external reference, and an idempotency key to:

```text
POST /api/v1/public/booking-management/requests/:changeId/payment-submissions
Authorization: Bearer <managementToken>
Content-Type: multipart/form-data
```

Refresh request and payment status after submission. Staff approval finalizes
the amendment. Staff rejection releases the temporary hold and rejects the
amendment. Late, duplicate, or wrong-amount responses must refresh server state
before the guest can retry. The original booking remains active until proof is
approved.

Cancellation approval never issues a refund automatically. A refund obligation
is settled separately by staff through the payment refund flow.

## Implementation plan and status

### Phase 1: Reconcile the customer contract — complete

- Read the backend controller, DTOs, services, OpenAPI schemas, and current
  public API wrappers before changing behavior.
- Add/adjust validation for preview payment choices, refund timing, fee quote v2,
  `submissionEligibility`, accepted amounts, payment deadlines, and all request
  statuses.
- Verify that every protected booking-management call uses the in-memory token
  and that no token, OTP, proof URL, customer PII, or idempotency fingerprint is
  persisted or logged.

### Phase 2: Extend amendment preview and review — complete

- Present explicit `FULL` and `DOWNPAYMENT` choices whenever both are returned.
- Send `refundTiming` only when supported by the preview response.
- Render exact server values and block expired, stale, ineligible, or
  version-mismatched previews.
- Keep the existing field-level validation, acknowledgement, retry-key, and
  uncertain-response behavior.

### Phase 3: Add payment-gated amendments — complete

- Add a wrapper for the change-specific multipart payment-submission endpoint.
- Build a guest proof form with exact accepted amounts, payment deadline,
  external reference, image validation, and clear pending/rejected/expired
  states.
- Reuse the same idempotency key only for an identical uncertain retry. Refresh
  the request before retrying a definite conflict or stale payment.
- Keep the original booking visible and unchanged until staff approves proof.

### Phase 4: Complete history and recovery — complete

- Add `AWAITING_PAYMENT` and `EXPIRED` to labels, history, printable records,
  and refresh behavior.
- Preserve guest-safe messages and settlement amounts; never display internal
  staff reasons or invent missing financial values.
- Map `400`, `401`, `403`, `404`, `409`, `429`, and `503` to recoverable UI
  states. Refresh server state after stale, duplicate, late, or invalid-state
  mutations.

### Phase 5: Verify the handoff — local verification complete

- [x] Add focused API/validation tests for preview choices, exact payment amounts,
      authorization, idempotent retries, status rendering, and stale recovery.
- [x] Add intercepted desktop/mobile browser scenarios for the complete guest flow,
      including an `AWAITING_PAYMENT` amendment and proof rejection/retry.
- [x] Run `npm run check` and the focused booking tests. Record live deployment
      verification separately; fixtures do not prove OTP delivery, inventory
      locking, proof storage, staff approval, or refund settlement.

## Staff/admin boundary

The updated guide also specifies the staff journey: configure policy, review the
guest request queue, approve or reject with guest-safe messaging, review linked
payment proof, approve/reject proof, and record any refund separately. Those
screens and staff-authenticated routes are outside this customer SPA. The
customer implementation must nevertheless preserve the fields and statuses the
admin flow owns, especially `bookingVersion`, `paymentDueAt`, `feeQuote` version
2, settlement information, and guest-safe messages.

## Customer API surface

All paths are under `/api/v1` and protected routes require the management Bearer
token after OTP verification.

| Route                                                                    | Purpose                                     |
| ------------------------------------------------------------------------ | ------------------------------------------- |
| `POST /public/booking-management/otp`                                    | Request a guest email OTP.                  |
| `POST /public/booking-management/otp/verify`                             | Verify OTP and receive a short-lived token. |
| `GET /public/booking-management/fee-policy`                              | Read current change/cancellation policy.    |
| `POST /public/booking-management/preview`                                | Preview an amendment or cancellation.       |
| `POST /public/booking-management/requests`                               | Submit an acknowledged request.             |
| `GET /public/booking-management/requests`                                | Load guest-safe request history.            |
| `POST /public/booking-management/requests/:changeId/withdraw`            | Withdraw an eligible request.               |
| `POST /public/booking-management/requests/:changeId/payment-submissions` | Submit proof for a gated amendment.         |

Use only public customer endpoints from this repository. Never add staff routes,
staff tokens, or secrets to the customer bundle.

## Completion criteria

- [x] The guest workflow above is implemented with server-controlled values.
- [x] All post-OTP calls, including payment proof, send the management token.
- [x] Tokens and OTPs remain memory-only and disappear on access loss.
- [x] Preview choices, fees, refunds, balances, cutoffs, and accepted amounts
      come from the API.
- [x] `AWAITING_PAYMENT` and `EXPIRED` are rendered and recoverable.
- [x] Change-specific proof submission uses exact accepted amounts and safe
      idempotent retries.
- [x] No customer code calls staff/admin endpoints.
- [x] Focused tests, browser scenarios, `npm run check`, and the final diff pass.

## Verification limits and known risks

The focused tests and intercepted browser scenarios pass locally, and
`npm run check` is green. Real OTP delivery, target-deployment configuration,
simultaneous inventory contention, private proof storage, staff review,
payment-gated amendment finalization, and refund payouts still require
controlled live verification with test data and cleanup.

The guide and implementation must be checked against the deployed OpenAPI/DTO
contract before enabling any new payment-gated behavior. If the guide conflicts
with the generated contract, stop and resolve the contract discrepancy rather
than guessing in the browser.
