# Booking site: current work and next steps

Updated: 2026-10-24

## Where we are now

The main booking and payment flow is implemented in the frontend, including timed
checkout holds. The next work is letting customers manage an existing booking.

**All five features below already exist in the backend code. Email OTP access and
booking amendments are implemented in the booking site; cancellation, request
history/withdrawal, and reservation-level change/refund information remain next.** They are separate
from the booking lookup, guest registration and balance-payment tools that already
work on the site.

| Feature                        | Backend     | Booking site |
| ------------------------------ | ----------- | ------------ |
| Email OTP access               | Implemented | Implemented  |
| Booking amendments             | Implemented | Implemented  |
| Cancellation requests          | Implemented | Still needed |
| Request history and withdrawal | Implemented | Still needed |
| Change and refund information  | Implemented | Still needed |
| Cancel an active checkout hold | Implemented | Implemented  |

Backend code being present does not guarantee that these features work on a
particular deployment. Booking changes must be enabled with
`BOOKING_CHANGES_ENABLED`, and OTP email delivery through Resend must be configured
and tested.

## What the booking site already does

- Browse packages, select dates and guests, choose extras, and get backend prices.
- Collect guest contact details and offer full payment or the required downpayment.
- Start an inventory hold only when the customer clicks **Proceed to payment**.
- Show the saved amount, payment accounts and server expiry countdown. Refreshing
  restores the same hold without extending it.
- Submit a receipt and transaction reference against that hold for staff review.
  The backend decides whether the submission is accepted or rejected.
- Recover interrupted submissions using the original retry key. Expired checkout
  requires an explicit restart; it never silently starts another payment.
- Show payment-request status, linked confirmed bookings, saved booking details,
  guest registration, payment history and printable records.
- Let eligible confirmed bookings submit proof for their exact remaining balance.
- Block past booking dates and invalid guest counts. Expired saved search dates
  reset to current dates in Manila.

Staff approval creates the confirmed reservation and verified initial payment
together. A downpayment can leave a balance, which must be settled before check-in.
A rejected request or expired hold does not automatically refund a bank transfer.

The temporary checkout countdown ends when proof is accepted for staff review.
Inventory remains held during review; there is no automatic staff-review timeout.
See [Checkout holds](./checkout-holds.md) for the full flow and recovery limits.

## 1. Email OTP access — implemented

This checks that the person requesting a booking change controls the booking's
contact email. It does not require a customer account.

The frontend now supports:

- Use the looked-up booking reference and saved contact email to request a code; show a masked email instead of asking customers to retype it.
- Show a six-digit code field, resend control and clear expiry/error messages.
- Verify the code and keep the returned management token in React memory only.
  Do not put codes or tokens in URLs, browser storage, logs or analytics.
- Ask for verification again when access expires.
- Handle wrong codes, too many attempts, delivery problems, network errors and
  booking changes being disabled.

After looking up a confirmed MUNI booking, customers can verify their contact
email in Manage Booking. The panel reads the protected fee policy after verification,
showing that temporary access works. It clears access on expiry, HTTP 401,
reload, another lookup, or navigation. Late responses from an
old lookup cannot restore access. Request resend has a 60-second local cooldown,
including uncertain delivery; server throttling remains authoritative.

`npm run test:booking-access` runs intercepted desktop/mobile flows for generic
responses, resend, invalid codes, fee-policy authorization/retry, expiry, disabled
service, rate limits, reload privacy and stale verification. Real OTP delivery is
not verified. Cancellation and request-history screens remain next.

The current backend gives codes 10 minutes, requires 60 seconds between sends,
limits sends and failed attempts, and issues a 15-minute management token. Use the
backend's returned expiry and errors as the final authority. The code-request
response is deliberately generic: it does not confirm that a booking exists or
that an email was delivered.

## 2. Booking amendments — implemented

Verified customers can select **Request a booking change** in Manage Booking.
The dialog loads all public package pages and compatible extras, prefills saved
booking/contact details, and allows editing package, dates, guest count, extras,
contact details and special requests. A reason is required. Saved extras remain
visible and selected, including retired extras, until explicitly removed.

The review screen uses only the backend preview for the proposed snapshot,
availability, revised charges, change fee, total including fees, verified payments,
remaining balance and refund estimate. Customers must explicitly acknowledge the
fees before submitting for staff approval. Previewing does not reserve inventory;
submission does not immediately change the booking or take a payment.

Expired or version-mismatched previews block new submissions; editing or refreshing
the preview requires a new acknowledgement. Definitively rejected submissions can
be corrected. Uncertain submissions lock the reviewed payload and preserve the
original retry UUID in component memory, including through token expiry and email
re-verification in the same tab. Retrying an uncertain submission can recover an
existing result after preview expiry. Closing the dialog preserves its in-memory
state; reload/navigation discards it. Opening a new editor checks unresolved
requests and revision holds before allowing another proposal.

Submission results show the returned request status and refresh reservation,
occupant and payment reads. A failed refresh is retried separately without
resubmitting. The original booking remains visible until backend approval changes
it. Full request history and withdrawal remain separate work.

`npm run test:booking-amendments` runs intercepted desktop/mobile scenarios for
all editable fields, exact server amounts, acknowledgement, day-tour payloads,
extras failures, field errors, unavailable inventory, expired/stale previews,
request conflicts, uncertain retries through re-verification, pending-request
blocking and failed refresh recovery. Unit tests cover payload/date/preview
validation. Live backend amendment, staff approval and settlement remain unverified.

## 3. Add cancellation requests

Show the backend's cancellation fee and estimated refund before asking the customer
to acknowledge the fees and submit the request.

Make the distinction clear: **requesting cancellation does not cancel the booking**.
Staff must approve it. Cancellation approval also does not mean a refund has been
paid. The frontend must not calculate its own fees or refund amounts.

## 4. Add request history and withdrawal

Let verified customers see their booking-change and cancellation requests, including
pending, awaiting-contact, approved, rejected, withdrawn and superseded requests.

Show messages intended for customers, rather than internal staff notes. Offer
withdrawal only when the backend allows it. Withdrawing an unresolved proposal
leaves the existing booking in place; it does not cancel the reservation.

Refresh the list and booking details after an action. Respect the backend's rule
that an unresolved request or staff revision hold can prevent another change.

## 5. Show change and refund information

The reservation response already includes `bookingVersion` and `changeStatus`.
Use them to show when a booking has changed, has a request under review, or needs
the customer to contact the resort.

Show the backend's agreed refund, retained fees, amount already refunded and any
amount still due. Use plain labels so customers can distinguish:

- A request being reviewed.
- An approved booking change or cancellation.
- A refund that has been agreed but not yet paid.
- A refund payment that has actually been recorded.

Refresh the saved dates, package, extras, schedule and financial details after an
approved change. Keep booking-change statuses separate from reservation and
payment-review statuses.

## Cancel checkout

Customers can explicitly cancel an unpaid checkout. The site asks for confirmation,
then sends the original hold creation key to the public cancellation endpoint.
Only a successful server response confirms cancellation and releases the hold.

Leaving the page, refreshing, closing a tab or switching to a banking app does not
cancel checkout. Returning resumes the original timer; the server expires unused
holds automatically. A new checkout requires a new key and an availability check.

Customers pay, attach their receipt and transaction reference, then submit directly
for staff review. There is no separate transfer-confirmation step. Payment details
hide cancellation, and saved proof keys keep it blocked after an uncertain submission.
A failed or uncertain cancellation can
be retried with the same original key. A payment already submitted for review cannot
be cancelled through this action. Cancelling checkout does not reverse a transfer
or cancel a confirmed reservation.

## What still needs live verification

The OTP change passes `npm run check` and the desktop/mobile intercepted flows
in `npm run test:booking-access`. Earlier checkout verification records 55 focused
tests and nineteen scenarios in `npm run test:browser`. Browser fixtures do not
create real bookings or establish live backend readiness.

Controlled tests against the target deployment are still needed for:

- OTP delivery, verification and management-token expiry.
- Full/downpayment submission, real proof storage and staff approval/rejection.
- Resulting booking references, remaining balances and balance settlement.
- Simultaneous holds competing for the last room and release of held inventory.
- Booking changes, cancellation fees, request withdrawal and refund information.

Arrange test data and cleanup before running those state-changing checks.

Two separate backend/setup issues also remain recorded:

- Earlier availability and quote calls accepted past dates, and the inspected
  submission path lacked a past-date check. Frontend guards are in place, but the
  backend must enforce this too. No real past-date booking was submitted.
- The seeded Demo GCash QR uses `example.invalid`. It needs a real configured
  asset; the frontend now handles a failed QR image without a broken placeholder.

## API reference for implementation

All routes below are under `/api/v1/public/booking-management`.

| Route                         | Purpose                                               |
| ----------------------------- | ----------------------------------------------------- |
| `POST /otp`                   | Request an email code                                 |
| `POST /otp/verify`            | Verify the code and get temporary access              |
| `GET /fee-policy`             | Read change and cancellation fees                     |
| `POST /preview`               | Preview a change or cancellation and its costs        |
| `POST /requests`              | Submit a proposal with `acknowledgeFees: true`        |
| `GET /requests`               | Read customer-safe history and settlement information |
| `POST /requests/:id/withdraw` | Withdraw an eligible unresolved request               |

After OTP verification, send the management token in the required Bearer
Authorization header to the protected public management routes. Ordinary
reference-only booking lookup remains separate.

The backend source of truth is
`src/booking-management/booking-management.controller.ts`, its DTO and service,
and `src/reservations/dto/reservations.dto.ts`. Check those contracts before
implementation, including preview expiry, booking version and conflict handling.

Keep backend prices, availability, eligibility, fees, payments and refunds
backend-controlled. Use only public customer endpoints. Backend changes, staff
screens, payment-account setup and recording refund payouts are outside this
frontend plan.
