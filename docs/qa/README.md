# Customer Frontend Manual QA

Status: `Ready for execution`

This directory contains manual, customer-facing QA checklists derived from the
current frontend and public API contract. Writing a checklist is not execution:
no case in this directory is marked Pass or Fail until a tester runs it against
the target environment.

## How to use these checklists

- Run one subsystem document at a time and keep its case IDs unchanged.
- Record the execution status for each case as `Ready for execution`, `Executed:
Pass`, `Executed: Fail`, `Blocked`, or `Not applicable`.
- Use backend fixtures, a test environment, or an approved request interceptor
  for failure and conflict cases. Do not create real customer bookings or upload
  real payment proof while executing the catalog checklist.
- Record the environment, browser/device, API build, date in `Asia/Manila`, and
  fixture identifiers with the results.
- Treat backend availability, pricing, payment amounts, deadlines, and
  reservation status as authoritative. The browser's quote is an estimate and
  does not create a reservation or hold inventory.

## Route and subsystem map

| Route                                  | Customer surface                                                                                       | Current QA document                      |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------- |
| `/`                                    | Resort landing page and date/guest search handoff                                                      | `catalog-and-package-discovery.md`       |
| `/packages`                            | Package catalogue, category tabs, filters, sorting, read-only availability/quote previews              | `catalog-and-package-discovery.md`       |
| `/packages/offers/:offerType/:offerId` | Package detail, gallery, date/guest quote, availability guard, booking handoff                         | `catalog-and-package-discovery.md`       |
| `/booking`                             | Reservation form, guest details, extras, voucher, checkout hold, payment proof submission              | `booking-flow-and-checkout.md`           |
| `/booking-confirmation`                | Payment-request or reservation confirmation                                                            | `booking-confirmation-and-management.md` |
| `/manage-booking`                      | Booking lookup, OTP management, occupants, amendments, cancellation requests, payment/refund follow-up | `booking-confirmation-and-management.md` |
| `/payment`                             | Redirects to `/manage-booking`                                                                         | `booking-confirmation-and-management.md` |
| `/faq` and `/policies`                 | Customer help and policy content                                                                       | `content-and-error-recovery.md`          |
| `*`                                    | Not-found recovery page                                                                                | `content-and-error-recovery.md`          |

## Contract boundaries

- The customer SPA uses only `/api/v1/public/*` endpoints. There is no customer
  account or login for catalog browsing.
- Package lists contain active packages from `GET /public/packages`; package
  details use `GET /public/packages/:slug`.
- The current catalogue and package-detail implementations use debounced
  `POST /public/reservations/quote` calls for selected-date availability and
  pricing. The quote is non-binding and read-only.
- The browser stores catalogue filter preferences in browser storage. It must
  not store customer contact details, payment data, proof files, or booking
  credentials as part of this subsystem.
- Staff routes, staff authentication, payment gateways, reservation lookup,
  cancellation, amendment, refunds, notifications, and staff payment-proof
  review are outside the catalog and booking-flow documents.

## Execution status

The catalog, booking-flow, confirmation/management, and shared
content/error-recovery subsystems are ready below. Any further work should be
execution updates or newly introduced customer routes.

### Local automated evidence

As of 2026-11-03, local automated coverage is available for the implemented
booking flows, but it does not change the manual case statuses below:

| Subsystem                    | Local evidence                                                                                                                                                             | Boundary                                                                                              |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Booking flow and checkout    | `npm run test:browser` passed the checkout regression suite; `node --test tests/*.test.mjs` passed 71 tests.                                                               | Public APIs were intercepted; no live booking, payment, or staff review was used.                     |
| Confirmation and management  | `npm run test:booking-amendments` passed 8 browser scenarios, including request submission, `AWAITING_PAYMENT`, multipart proof submission, retries, and history/recovery. | Public APIs were intercepted; no live OTP, proof storage, amendment approval, or settlement was used. |
| Catalog and content/recovery | No new execution evidence was collected in this pass.                                                                                                                      | Cases remain ready for target-environment execution.                                                  |

Manual cases remain `Ready for execution` until a tester records target
environment, browser/device, API build, date, and fixture evidence.
