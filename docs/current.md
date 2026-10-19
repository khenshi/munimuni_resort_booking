# Booking site: current work and next steps

Updated: 2026-10-18

## Where we are now

The main booking and payment flow is implemented in the frontend, including timed
checkout holds. The next work is letting customers manage an existing booking.

**All five features below already exist in the backend code. Their customer
screens and frontend API connections still need to be built.** They are separate
from the booking lookup, guest registration and balance-payment tools that already
work on the site.

| Feature                        | Backend     | Booking site |
| ------------------------------ | ----------- | ------------ |
| Email OTP access               | Implemented | Still needed |
| Booking amendments             | Implemented | Still needed |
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

## 1. Add email OTP access first

This checks that the person requesting a booking change controls the booking's
contact email. It does not require a customer account.

The frontend needs to:

- Ask for the booking reference and contact email, then request a code.
- Show a six-digit code field, resend control and clear expiry/error messages.
- Verify the code and keep the returned management token in React memory only.
  Do not put codes or tokens in URLs, browser storage, logs or analytics.
- Ask for verification again when access expires.
- Handle wrong codes, too many attempts, delivery problems, network errors and
  booking changes being disabled.

The current backend gives codes 10 minutes, requires 60 seconds between sends,
limits sends and failed attempts, and issues a 15-minute management token. Use the
backend's returned expiry and errors as the final authority. The code-request
response is deliberately generic: it does not confirm that a booking exists or
that an email was delivered.

## 2. Add booking amendments

An amendment is a proposed change to an existing booking before check-in.

Let customers change the package, dates, guest count, extras, contact details and
special requests. Before submitting, show a backend preview of the proposed
booking, availability, fees, revised total and remaining balance or refund estimate.

Customers must acknowledge the fees and submit the proposal for staff approval.
A preview does not hold inventory, and submitting a request does not immediately
change the booking or take a payment.

If the preview expires or the booking, price or availability changes, load a fresh
preview and ask the customer to review it again. Reuse the same request and retry
key when the result of a submission is uncertain.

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

Frontend checks and simulated browser flows pass: `npm run check`, all 55 focused
tests, and nineteen scenarios in `npm run test:browser`. Browser tests intercept API
responses; they do not create real bookings or establish live backend readiness.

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
