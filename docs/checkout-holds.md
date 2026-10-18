# Customer checkout holds

Implemented against the backend public DTOs and services on 2026-10-18. The
backend repository remains read-only. Target-deployment transaction/proof-storage
verification is separate from frontend fixture tests.

## Four-step flow

1. Stay: select dates and guests; quotes remain advisory.
2. Extras: choose supported extras; keep canonical IDs/quantities.
3. Guest: enter contact details.
4. Review & Pay: review and choose full/downpayment, then explicitly proceed.
   Only that action starts a hold. Once it succeeds, show the frozen required
   amount, official account instructions, countdown and receipt/reference form.

`POST /public/checkout-holds` sends booking/contact data, canonical extras,
payment option and a UUID. The backend revalidates inventory/pricing and returns
the saved snapshot, amount, reference and `expiresAt`. The browser does not derive
money or choose physical units. Active holds suppress advisory quote/catalog
refreshes, which might otherwise report the customer's own held inventory as busy.

The payment form sends only `holdReference`, `amount`, `externalReference`,
`idempotencyKey` and one `file` to `/public/booking-payment-requests`. File limits
remain JPEG/PNG/WebP up to 5 MB. A 201 response can be either `PENDING_REVIEW` or
`REJECTED`; confirmation and print use the actual status and rejection code.

## Expiry and edits

The countdown displays server `expiresAt`; the backend remains authoritative.
Refresh the same hold on resume and immediately before submitting. A failed check
blocks submission until explicit refresh succeeds. Refresh never extends the hold.

Booking details and payment option are fixed during the hold. No public update or
release endpoint exists. Once expired, hide normal receipt inputs, stop showing
transfer instructions, and offer an explicit review/requote/restart with a new UUID.
Never automatically create a replacement hold or reuse a receipt for a new one.
Already-paid customers are directed to resort support before sending more money.

Proofs accepted for staff review retain inventory independently of the temporary
countdown. Approval creates a confirmed reservation and initial payment; rejection
releases inventory. Neither rejection nor expiry creates an automatic refund.

## Recovery and privacy

`useCheckoutHold` owns local hold/recovery state; the existing booking hook owns
form validation and orchestration. `checkout-hold.js` provides snapshot adapters
and session recovery. All network requests use `src/api/client.js`.

Session recovery allows only hold/request references, hold/proof retry UUIDs,
offer slug/type and a timestamp. It expires after 24 hours and is cleared when
confirmation is displayed or the customer explicitly restarts an expired checkout.
No contact fields, transfer references, files or proof URLs are persisted.
Storage failure leaves in-memory checkout usable and warns users to keep the tab open.

On reload, GET the same hold, restore its frozen snapshot, and require receipt,
transfer reference and agreement again. A lost hold-start response retries the same
UUID; after reload the customer must re-enter the original booking details and
payment choice. Backend fingerprint conflicts never silently generate a new intent. A confirmed
missing hold can be discarded explicitly before reviewing a new checkout; uncertain
proof submissions remain on the original recovery path.

Before proof upload, persist its retry UUID. After an uncertain error, use that
same key and original receipt/reference. This explicit recovery retry can run after
conversion or expiry: the backend returns an existing identical result, or records
the late attempt as rejected if it had not been received. A definite validation
failure on the first upload clears its proof key. A failed retry retains the
original key because it cannot establish what happened to the earlier attempt. Duplicate clicks are guarded in memory.

The current hold read response does not contain the linked payment-request
reference. A converted hold with a missing retry key cannot recover that reference
alone; the UI points to request lookup/support. Replaced or unavailable original
receipt/reference data may also prevent idempotent recovery. No automatic second
payment is offered.

## Verification

Run `node --test tests/*.test.mjs` for focused tests. For the browser regression
suite, start Vite on port 5173 and run `npm run test:browser` after installing a
Playwright Chromium browser with `npx playwright install chromium`. Alternatively,
set `CHROME_PATH` to an installed Chrome executable. `CHECKOUT_APP_URL` can select
another running Vite URL. The suite intercepts public API calls, blocks unexpected
mutations, and tests the actual React flow in an isolated browser context per
scenario. Desktop/mobile screenshots are written to the operating-system temp
folder. It does not submit real bookings or proofs.

Focused tests cover public request bodies, exact held money, hold status/expiry,
snapshot restoration, bounded identifier-only storage, blocked storage, payment
input gating and structured rejection messages. Browser fixture checks cover
checkout creation, reload, frozen amounts, failed refresh, duplicate clicks,
lost-start/proof response retries, day tours, full/downpayment and rejection handoff.
Mutations are intercepted; these checks do not create real resort records or
establish backend inventory concurrency, staff approval or media-provider readiness.
