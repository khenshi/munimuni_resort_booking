# Payment-First Booking and Payment Flow Plan

Last updated: 2026-09-20

Implementation status: implemented and verified. Static validation and production build pass, and the deployed Swagger contract matches the integration. Deployed-development end-to-end tests verified quote, combined submission, request lookup, signed proof access, identical submission retry, staff approval and approved-reservation transition, confirmed fully-paid reservation lookup, occupant and legacy-proof reads, staff rejection and its idempotent retry, public rejected-state presentation data, and amount-mismatch reconciliation with no inventory hold. All test holds were released after verification.

## Goal

Move all new customer bookings to the backend's payment-first lifecycle. A customer must submit the booking details, the exact quoted full payment, and one proof image together. The initial success response is a **payment review request**, not a reservation or confirmed booking. A reservation and verified payment exist only after staff approval.

Keep the existing reservation lookup, occupant management, and legacy payment-proof flow available for historical or otherwise compatible reservations.

## Source of truth and current gap

The new contract is defined by `docs/BACKEND_INTEGRATION.md` and current Swagger. `customer-booking-site-integration.md` describes the older deposit-first flow and must not drive new-booking implementation.

The current SPA still:

- calls retired `POST /public/reservations`, which now returns `410 Gone`;
- creates an unpaid `PENDING` reservation before collecting proof;
- presents a 50% deposit and payment deadline;
- sends customers to `/manage-booking` to upload proof after reservation creation; and
- labels the first success screen as "Reservation created."

These behaviors must be replaced for new bookings, while remaining readable where the API returns them for historical reservations.

## Target customer journey

```text
Package and dates
  -> live non-binding quote
  -> customer contact details
  -> full-payment details and one proof image
  -> final review and consent
  -> submit one multipart booking-payment request
  -> request receipt/status screen
       -> PENDING_REVIEW: inventory held, waiting for staff
       -> REQUIRES_RECONCILIATION: no hold, resort follow-up required
       -> REJECTED: no booking, start a fresh attempt if desired
       -> APPROVED: booking created and confirmed; continue with booking reference
  -> approved reservation lookup and guest registration
```

There is no deposit choice, unpaid-reservation step, or payment countdown for a new booking. Availability and the quote remain advisory until the combined submission succeeds.

## Booking-page changes

### 1. Quote and selection

- Continue debounced `POST /public/reservations/quote` calls when package, dates, or guest count changes.
- Read `payment.fullPaymentRequired` and `payment.requiredAmount`; the required amount must equal `pricing.totalAmount`.
- Replace all deposit labels with "Full payment required" and display the backend-provided `payment.requiredAmount` as a decimal string formatted only at the UI boundary.
- Remove deposit percentages, deposit deadlines, and language suggesting that a reservation is created before payment.
- Keep the notice that price and availability will be checked again during final submission and that the quote holds no inventory.

### 2. Payment and proof step

Add payment collection to the booking flow before final submission. The page should collect:

- payment method, limited to the externally supported customer methods (initially the currently exposed e-wallet and bank-transfer choices unless product configuration says otherwise);
- optional external/transaction reference; and
- exactly one JPEG, PNG, or WebP proof image, with client validation matching the Swagger size limit.

The UI must never collect a card number or CVV. If `CARD` is later exposed, describe it as an already completed external card payment.

Show a privacy note explaining that the image is collected for manual payment verification. Display the selected filename and allow replacement before submission.

### 3. Review and consent

The last review must show stay details, primary contact, exact quoted total, claimed payment amount, method, transaction reference when present, and selected proof filename. State clearly:

- the customer is submitting a request for staff review;
- payment proof upload does not confirm the booking;
- the full amount is required; and
- availability and price are revalidated by the server.

Change the primary action from "Create reservation" to "Submit booking and payment for review." The loading label should avoid confirmation language, for example "Submitting for review…".

### 4. Combined submission

Add a dedicated API module for:

- `POST /public/booking-payment-requests` using `multipart/form-data`; and
- `POST /public/booking-payment-requests/lookup` using JSON.

Submit only documented fields: package and stay selection, contact details, optional special requests, `quotedTotalAmount`, full claimed `amount`, method, optional external reference, UUID idempotency key, and exactly one proof file. Do not manually set the multipart `Content-Type` header.

Generate one idempotency key when a submission attempt begins. Preserve it for an identical retry after timeout, lost response, or proof-provider/signing failure. Clear it and generate a new key whenever any booking, price, amount, method, external reference, or file value changes. Never fall back to the retired reservation-creation endpoint.

Map server validation paths to their booking or payment inputs. On `409`, refresh quote/availability, move the customer to the changed fields and require review before making a changed submission with a new key. On an ambiguous timeout or provider error, first offer lookup/retry with the same key and do not claim the request disappeared without a fresh lookup. Treat `410` as a release/configuration error rather than invoking an old route.

## Request receipt, lookup, and confirmations

Replace the current immediate reservation-confirmation page with a payment-request receipt/status page. Its primary identifier is the returned **payment-request reference** until approval. Tell the customer to save or screenshot it because automated email/SMS delivery is not available.

The receipt must show the saved booking summary, submitted full amount and method, request status, whether inventory is held, and the next expected action. It must never display "Reservation created," "Booking confirmed," a booking reference, or verified/paid wording before `APPROVED`.

Use a neutral "Find a booking or payment request" entry point with reference plus matching email. Keep email out of URLs and analytics. Prefer short-lived navigation state/session state only for a just-submitted request; do not store lookup email, proof URLs, occupants, or other PII indefinitely in `localStorage`. The customer must be able to restore the request from another device using the request reference and email.

After lookup or refresh:

- while the result is a payment request, render the payment-request status experience;
- when it is `APPROVED`, use its returned `bookingReference` to transition to the existing reservation detail/occupant experience;
- for a historical booking reference, continue the reservation lookup and legacy proof flow; and
- keep the two lookup response shapes and status namespaces separate in state and components.

Private proof links expire after five minutes. Do not persist them. If the customer chooses to view proof after expiry, refresh request details/lookup to obtain a current signed link.

## Client-facing payment-request statuses

| API status                | Client label           | What to tell the customer                                                                                                                                                      | Actions and confirmation rules                                                                                                                                                                                       |
| ------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PENDING_REVIEW`          | Payment under review   | The resort received the booking details and proof. Inventory is currently held while staff verifies the full payment. There is no review countdown or automatic review expiry. | Allow refresh/status lookup and proof viewing when a current signed link is available. Do not allow duplicate upload from this request, promise approval, or call it a confirmed booking.                            |
| `REQUIRES_RECONCILIATION` | Resort review required | The request could not hold inventory because availability, quoted price, or claimed amount conflicted. The resort must reconcile the request; no booking is secured.           | Show `inventoryHeld: false` prominently. Do not promise a date substitution, automatic refund, or later confirmation. Provide resort contact guidance and a way to start a fresh quote only when appropriate.        |
| `APPROVED`                | Booking confirmed      | Staff approved the full payment and the confirmed reservation and verified payment were created together.                                                                      | This is the first state that may show success/confirmed styling and the returned `bookingReference`. Show the official total as fully paid, no payment deadline, and link to reservation details/guest registration. |
| `REJECTED`                | Request not approved   | Staff did not approve the request. Its hold has been released and no booking was created. Show the backend rejection reason when the public response provides one.             | Do not offer an in-place retry using the old request. Start again with fresh quote/availability, a new proof as needed, and a new idempotency key. Do not promise an automatic refund.                               |

Status badges should use friendly labels as the prominent text and retain the exact backend value only as secondary/debug-safe UI if useful. Use an informational treatment for `PENDING_REVIEW`, a warning treatment for `REQUIRES_RECONCILIATION`, a success treatment only for `APPROVED`, and a non-alarming but clear error treatment for `REJECTED`. Status changes should be announced through an accessible live region after manual or automatic refresh.

## Legacy payment and reservation statuses

Do not combine these with `BookingPaymentRequestStatus`.

Legacy `PaymentSubmissionStatus` applies only to a proof attached to an already-created reservation:

| API status | Client presentation                                                                                                          |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `PENDING`  | "Proof under review." It is neither approved nor verified money yet.                                                         |
| `APPROVED` | "Proof approved." Refresh reservation details to show the updated payment summary and reservation status.                    |
| `REJECTED` | "Proof not approved." Show the rejection reason when present and follow the legacy reservation rules for another submission. |

Historical reservation statuses and saved deposit/deadline data must remain readable without being rewritten as the new lifecycle. Existing `PENDING`, `CONFIRMED`, `REJECTED`, `CANCELLED`, and `EXPIRED` messages continue to apply to those reservations. Extend reservation presentation for backend-returned `CHECKED_IN` and `CHECKED_OUT`. For newly approved payment-first reservations, expect `CONFIRMED`, a 100% payment snapshot, a zero balance, and `deposit.paymentDeadline: null`; never render a fake deadline or "50% deposit" label for them.

Legacy proof upload remains available only when the looked-up reservation is eligible under the historical/compatible flow. It must not be reachable as the creation path for a new booking.

## Component and route work

1. Add `src/api/booking-payment-requests.js` and stop importing `createReservation` in new-booking logic. Retain reservation lookup/quote functions and legacy payment-submission APIs.
2. Extend booking form state and validation with method, external reference, proof file, and idempotency-key lifecycle. Keep money strings intact.
3. Add a payment/proof step or expand the current final step; update the step indicator, review, sidebar price summary, submit button, and conflict navigation consistently.
4. Replace `BookingConfirmationPage` semantics with a payment-request receipt/status view, or introduce a clearly named request-status route and redirect the old route safely.
5. Split `ManageBookingPage` into a small lookup coordinator plus distinct payment-request, reservation, legacy-proof, and occupant panels so status fields cannot be accidentally mixed.
6. Make `ReservationSummary` null-safe for new fully paid reservations and aware of `CONFIRMED`, `CHECKED_IN`, and `CHECKED_OUT`; render legacy deposit/deadline fields only when actually returned and meaningful.
7. Remove new-flow deposit/countdown copy and logic. Keep it only inside explicitly legacy reservation rendering.
8. Update FAQ, policy/payment copy, README, `docs/PROJECT_STATE.md`, `docs/ARCHITECTURE.md`, and `docs/DECISIONS.md` when implementation lands so they no longer describe deposit-first creation as the active flow.
9. Remove the unused simulated card/payment components only after confirming no active imports or product need; they must never be reconnected to this manual-proof flow.

## Error and recovery behavior

- `400`: map validation errors to the exact booking/payment/file fields and preserve entered values and selected file where the browser permits.
- `404`: use one generic reference/email mismatch message so the UI does not reveal which credential was wrong.
- `409`: refresh server state and quote, explain that price or availability changed, and require explicit customer review before resubmission.
- `410`: show that the booking flow is temporarily unavailable and surface the integration mismatch for monitoring; do not call retired endpoints.
- `429`: stop automatic retry and ask the customer to wait.
- `502`, `503`, offline, or timeout: keep the form intact. For an identical ambiguous submission, reuse its idempotency key; provide lookup/status recovery before concluding that nothing was created.

Disable repeated submit while a request is in flight. After every successful mutation or status-changing response, refresh the relevant request or reservation rather than patching authoritative status locally.

## Delivery sequence

### Phase 1: API and state foundation

- Implement booking-payment request submit/lookup wrappers and response-shape guards.
- Centralize multipart field-error mapping and identical-retry idempotency behavior.
- Add fixtures or mocked responses for all four request statuses plus legacy proof statuses.

### Phase 2: Booking checkout

- Update quote presentation to full payment.
- Add payment/proof inputs and the final review content.
- Switch final submission to the combined endpoint and remove new-flow deposit/deadline logic.

### Phase 3: Receipt and self-service

- Build request receipt/status rendering and reference recovery.
- Route approved requests into reservation details and occupant registration.
- Refactor manage-booking so request and legacy reservation flows coexist without status collisions.

### Phase 4: Compatibility, copy, and cleanup

- Make historical reservation/deposit/proof screens explicit and null-safe.
- Update customer-facing FAQ/policy language and repository documentation.
- Remove or isolate obsolete simulated payment UI and dead creation code.

### Phase 5: Verification and coordinated release

- Run `npm run check` and focused component/API tests.
- Test the payment-first flow against a nonproduction backend through submission, lookup, staff approval/rejection, and approved reservation lookup.
- Coordinate frontend deployment before or with the backend cutover because the old creation endpoint returns `410`.

## Acceptance criteria

- No new-booking path calls `POST /public/reservations` or creates an unpaid reservation first.
- The exact quoted total, full claimed amount, proof, and booking/contact fields are sent in one multipart request.
- Changing any submission input causes the next attempt to use a new idempotency key; an identical ambiguous retry reuses the original key.
- No screen calls a request a booking or confirmed payment before `APPROVED`.
- Each of the four payment-request statuses has distinct, accurate customer copy, hold messaging, and allowed actions.
- `REQUIRES_RECONCILIATION` and `REJECTED` never imply inventory is secured or refund/date substitution is automatic.
- `APPROVED` exposes the backend booking reference and transitions to the confirmed reservation/guest flow.
- Historical reservation lookup, occupant management, and legacy `PENDING`/`APPROVED`/`REJECTED` proof history still work.
- New fully paid reservations render without a deposit countdown or a non-null deadline assumption.
- Proof URLs and customer credentials are absent from URLs, logs, analytics, and long-lived browser storage.
- Mobile layouts, keyboard use, field errors, live status announcements, expired proof URLs, conflicts, rate limits, offline/timeouts, and duplicate-submit prevention are verified.

## Verified contract details

The deployed Swagger contract was checked on 2026-09-19 and confirms:

- submission is multipart with the documented booking fields, exact decimal `quotedTotalAmount` and `amount`, `method`, UUID `idempotencyKey`, and one `file`;
- lookup accepts exactly `reference` and `email`;
- the public response exposes `reference`, status, nullable `conflict`, `inventoryHeld`, quote/current/paid amounts, method, saved `booking` snapshot, review timestamps, rejection reason, nullable `bookingReference`, and a five-minute signed proof link;
- reconciliation conflict values are `PRICE_CHANGED`, `INVENTORY_UNAVAILABLE`, and `AMOUNT_MISMATCH`;
- proof constraints are JPEG, PNG, or WebP up to 5 MB; and
- an approved request supplies `bookingReference`, after which reservation lookup is used for the normal booking and occupant experience.
