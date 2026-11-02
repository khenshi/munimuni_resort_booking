# Manual QA: Customer Content and Error Recovery

Status: `Ready for execution`

Execution note: this document was written from the current repository on
2026-11-02. No case below has been executed in this drafting pass.

## Scope

This subsystem covers the customer-facing static information and recovery
surfaces:

- `/faq` question groups and keyboard-operable accordions;
- `/policies` booking, cancellation/refund, terms, and privacy content;
- shared inner-page header and footer navigation used by these pages;
- policy and FAQ links opened from the booking and package surfaces;
- the `*` not-found route for unknown paths;
- the application-level crash fallback rendered by `AppErrorBoundary`;
- accessibility, responsive layout, privacy, external-link, refresh, back, and
  deep-link behavior for these surfaces.

These pages are currently static JSX content. They do not load customer data,
pricing, availability, booking status, payment status, or policy values from an
API.

## Exclusions

The following are not completion criteria for this document:

- legal approval of policy wording, resort operational approval, or proving that
  the displayed policies match a separately deployed legal document;
- external Facebook, Instagram, Google Maps, phone, email, or browser print
  provider behavior beyond the link target and safe handoff;
- dynamic CMS content, localization, search, consent management, analytics, or
  authenticated policy variants, because the current implementation has none;
- testing a real booking, payment, refund, cancellation, voucher, or guest
  record from these routes;
- treating a static page render as proof that the linked booking subsystem
  works.

Business scenarios that do not have an implementation on these routes are
listed as `Not applicable` or `Blocked` in the coverage register instead of
being represented as expected static behavior.

## State applicability

| State            | Applicability and execution treatment                                                                                                                                                           |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Loading          | `Not applicable` to the rendered FAQ/policy content because it is bundled static JSX. Test document and JavaScript chunk loading through RESIL-001, RESIL-003, and RESIL-004.                   |
| Empty            | `Not applicable` as a normal state. Missing FAQ groups, questions, policy sections, or recovery actions are defects, not an expected empty state.                                               |
| Unavailable      | `Not applicable` to API/content availability because no API or CMS is used. Browser document, asset, or chunk unavailability is covered by the resilience cases.                                |
| Forbidden        | `Not applicable` because these routes have no customer authorization gate. Any unexpected staff/auth request is a security defect.                                                              |
| Expired          | `Not applicable` to the static pages. Stale booking/payment links are explained in copy and tested in the booking-management subsystem; unknown/deep-link paths are covered here.               |
| Failed           | Covered by the catch-all not-found route, document/deep-link checks, failed chunk checks, and `AppErrorBoundary`. No failed static content should be presented as a successful business result. |
| Field validation | `Not applicable`: FAQ and policy routes contain no customer input fields. Link/accordion keyboard state and error recovery are validated instead.                                               |

## Required execution setup

### Users and guest states

- Anonymous visitor with no booking or account.
- Visitor arriving from the landing page, package list, package detail, and
  booking payment step.
- Visitor opening an unknown route directly, through a stale bookmark, with
  query parameters, and with a hash fragment.
- A controlled development/test build that can throw a render error inside the
  React tree to exercise `AppErrorBoundary`.
- No customer PII, booking reference, payment reference, receipt, token, or
  secret is needed for the static routes.

### Browsers and devices

Use the release support matrix if one exists. If it is not supplied, execute at
least:

- latest supported Chrome or Edge at approximately 1440 px and 1024 px;
- latest supported Firefox at approximately 1440 px;
- iOS Safari around 375 px;
- Android Chrome around 390 px;
- one tablet or intermediate viewport around 768 px, plus 351 px if available.

Record browser version, viewport, reduced-motion setting, JavaScript state,
deployment/build identifier, and the test date.

### Test data and controlled conditions

Prepare:

- the exact current `/faq` and `/policies` content as the review baseline;
- landing, package-list, package-detail, and booking routes that link into FAQ
  or policies;
- unknown paths with and without query/hash values;
- a controlled render exception for the app boundary;
- network inspection and console capture with no customer data entered;
- keyboard-only and screen-reader test paths;
- long viewport/content conditions and reduced-motion enabled/disabled states.

No API fixture is required for normal FAQ, policy, not-found, or crash-fallback
execution. If a server or deployment returns a different document for a deep
link, record that as a hosting/deployment blocker rather than changing the
expected client route silently.

## Routes and navigation paths

| Path or action                                              | Expected destination and handoff                                                                             |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Landing top navigation `FAQ`                                | `/faq`.                                                                                                      |
| Landing footer `FAQ`                                        | `/faq`.                                                                                                      |
| Landing footer `Policies & Rules`                           | `/policies`.                                                                                                 |
| Package information `View FAQ & Policies`                   | Opens `/faq` in a separate tab.                                                                              |
| Package filters help `View FAQ`                             | Opens `/faq` in a separate tab.                                                                              |
| Booking payment agreement `booking and cancellation policy` | Opens `/policies` in a separate tab without changing the booking route.                                      |
| FAQ header `Resort home` or logo                            | `/`.                                                                                                         |
| FAQ header `Book here`                                      | `/packages`.                                                                                                 |
| Policies header `Resort home` or logo                       | `/`.                                                                                                         |
| Policies header `Book here`                                 | `/packages`.                                                                                                 |
| Unknown route `*`                                           | Not-found page with `/`, `/packages`, and `/manage-booking` recovery actions as implemented.                 |
| Crash fallback `Return home`                                | `/` through a full-page anchor.                                                                              |
| Crash fallback `Reload page`                                | Browser reload; current URL is retained by the browser.                                                      |
| Footer Explore links                                        | Home hash links, `/packages`, and the current page's top/footer anchors as implemented.                      |
| Footer contact/social/map links                             | External `tel:`, `mailto:`, Facebook, Instagram, and Google Maps destinations in a new tab where configured. |

## Static content and navigation contract

| Surface              | Source of truth for execution                                     | Expected server-side result                                                          |
| -------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| FAQ groups           | `FAQ_GROUPS` in `src/pages/content/FAQPage.jsx`                   | No API request or customer record is read.                                           |
| Policy groups        | `POLICY_GROUPS` in `src/pages/content/PoliciesAgreementsPage.jsx` | No API request or customer record is read.                                           |
| Not-found page       | `NotFoundPage` and the catch-all route in `src/App.jsx`           | No API request or mutation is created.                                               |
| Crash fallback       | `AppErrorBoundary` around the router in `src/main.jsx`            | Error is caught at the app boundary; reload/home are the only recovery mutations.    |
| Shared header/footer | `InnerPageHeader`, `TopNav`, and `LandingFooter`                  | Client navigation or explicit external navigation only; no booking state is changed. |

## Manual test cases

All cases start as `Ready for execution`. Replace that status only after running
the case. Static content being present is not the same as a live booking test.

### FAQ content and interaction

| ID          | Steps/Scenario                                                                                                                                                                                          | Expected result                                                                                                                                                                                                                                                                                                                                                                                              |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| CONTENT-001 | Open `/faq` directly, from the landing top navigation, from the footer, from package information, and from package-filter help.                                                                         | **Visible:** FAQ page heading, four groups, and the current questions render without blank sections. **URL/navigation:** Every entry reaches `/faq`; links opened in a new tab do not replace the source page. **Server-side:** No API request or customer record is created.                                                                                                                                |
| CONTENT-002 | Compare the FAQ group labels and all current questions with the repository baseline: Bookings, Payments, Cancellations, and Refunds.                                                                    | **Visible:** Each group contains the expected three questions, with no duplicated, missing, reordered-by-error, or truncated question text. **URL/navigation:** Remains on `/faq`. **Server-side:** Content is static; no CMS or API response overrides it.                                                                                                                                                  |
| CONTENT-003 | Activate each FAQ question by pointer and keyboard. Open it, close it, then open another question in the same group.                                                                                    | **Visible:** `aria-expanded` changes, the answer region appears with the correct answer, and the plus/minus indicator matches state; one open question in a group closes when another is opened. **URL/navigation:** Remains on `/faq` and does not add an unexpected route or reload. **Server-side:** No mutation or API request occurs.                                                                   |
| CONTENT-004 | Open a question in each group, then open a question in a different group. Refresh and use Back/Forward.                                                                                                 | **Visible:** Each group maintains its own local accordion state while mounted; refresh returns to the default closed state unless browser behavior restores otherwise; content remains readable. **URL/navigation:** Route and intentional browser history behavior remain stable; no answer is lost due to navigation without a page change. **Server-side:** No server state is saved for accordion state. |
| CONTENT-005 | Use the FAQ header logo, Resort home, Book here, browser Back, and footer links after opening an answer.                                                                                                | **Visible:** Navigation controls remain visible and keyboard reachable; the answer state does not make links inaccessible. **URL/navigation:** Home goes to `/`, Book here goes to `/packages`, and footer links follow their declared targets. **Server-side:** No booking, quote, hold, or management mutation occurs.                                                                                     |
| CONTENT-006 | Open `/faq#bookings`, `/faq#payments`, `/faq#cancellations`, `/faq#refunds`, and an unknown hash directly.                                                                                              | **Visible:** Group IDs and browser scroll behavior are recorded; the fixed header must not permanently hide the group heading. **URL/navigation:** Hash is preserved or removed only by normal browser/router behavior; no invented anchor target is expected for an unknown hash. **Server-side:** No API request occurs.                                                                                   |
| CONTENT-007 | Inspect FAQ answers for business accuracy against the current booking contract: timed hold, payment proof, staff approval, balance before check-in, cancellation request, and refund payout separation. | **Visible:** Copy does not promise immediate booking confirmation, automatic cancellation, guaranteed refund time, automatic refund, or a payment gateway. **URL/navigation:** Remains on `/faq`. **Server-side:** FAQ makes no claim that a read-only page changed a booking or payment.                                                                                                                    |
| CONTENT-008 | Use a screen reader or accessibility tree on each FAQ group and answer.                                                                                                                                 | **Visible:** Group heading labels the section, each button has its question as its name, expanded/collapsed state is exposed, and the answer region is labelled by its trigger. **URL/navigation:** Keyboard and assistive-technology activation match pointer behavior. **Server-side:** No mutation occurs.                                                                                                |

### Policy and agreement content

| ID          | Steps/Scenario                                                                                                                                              | Expected result                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CONTENT-009 | Open `/policies` directly, from the footer, and from the booking payment agreement link.                                                                    | **Visible:** Policies & agreements heading and four sections render: Booking policies, Changes/cancellations/refunds, Terms and conditions, and Privacy policy. **URL/navigation:** Footer navigation replaces the current route; checkout policy opens a separate tab and leaves the booking state intact. **Server-side:** No API request, hold change, or booking mutation occurs.                               |
| CONTENT-010 | Compare every policy bullet with the current repository baseline and the public booking contract.                                                           | **Visible:** Booking hold, payment proof, staff review, check-in settlement, cancellation request, refund separation, terms, and privacy statements are complete and readable; no bullet is clipped or silently omitted. **URL/navigation:** Remains on `/policies`. **Server-side:** Static copy does not override server-authoritative amounts, deadlines, availability, or status.                               |
| CONTENT-011 | Verify the booking-policy text around quote/availability, timed hold, payment transfer, receipt submission, and staff approval.                             | **Visible:** It clearly distinguishes a quote from a hold, a submitted receipt from approval, and an initial payment from any remaining balance. Expiry or mismatched proof directs the customer to contact the resort before paying again. **URL/navigation:** Remains on `/policies`; opening from checkout does not reset its form. **Server-side:** No payment or reservation is created by reading the policy. |
| CONTENT-012 | Verify the cancellation/refund text with scenarios where a customer requests cancellation, staff rejects it, a refund is agreed, or payout is delayed.      | **Visible:** Copy says eligibility, fees, and refund require review; a request does not itself cancel; agreement is separate from payout; no fixed processing time is promised. **URL/navigation:** Remains on `/policies`. **Server-side:** No cancellation or refund mutation is attempted.                                                                                                                       |
| CONTENT-013 | Verify the privacy policy text, especially reference privacy, guest-service record access, expiring proof links, operational sharing, and legal compliance. | **Visible:** Copy is consistent with the current reference-based lookup implementation; no stronger privacy promise is displayed than the actual customer route supports. **URL/navigation:** Remains on `/policies`; no PII is inserted into the URL. **Server-side:** No customer data is loaded by the policy page.                                                                                              |
| CONTENT-014 | Use headings, browser find, text selection, zoom to 200%, and screen-reader navigation across all policy sections.                                          | **Visible:** Heading hierarchy is meaningful, bullets remain associated with their section, text reflows without clipping, and policy text remains selectable/readable. **URL/navigation:** Route remains stable. **Server-side:** No API or persistence is involved.                                                                                                                                               |

### Shared links and external navigation

| ID          | Steps/Scenario                                                                                                              | Expected result                                                                                                                                                                                                                                                                                                |
| ----------- | --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CONTENT-015 | From FAQ, policies, not-found, and the landing footer, activate logo/home/package/FAQ/policy links by pointer and keyboard. | **Visible:** Link names describe their destination; focus is visible; no dead internal links or unexpected full-page errors occur. **URL/navigation:** Internal links reach `/`, `/packages`, `/faq`, or `/policies` as declared. **Server-side:** No booking mutation occurs.                                 |
| CONTENT-016 | Inspect links that use a new tab: booking policy, package FAQ helpers, Facebook, Instagram, and Google Maps.                | **Visible:** New-tab links have an explicit destination and safe `rel` attributes where applicable; source page remains usable. **URL/navigation:** New tab opens the declared URL; source route and form state are unchanged. **Server-side:** No customer data is appended to external URLs.                 |
| CONTENT-017 | Activate footer phone, email, social, and map links in desktop and mobile browsers, then cancel the OS/browser handoff.     | **Visible:** Link labels and accessible names match the destination; cancelling the handoff leaves the page usable. **URL/navigation:** `tel:`, `mailto:`, and external destinations are not rewritten to an internal route. **Server-side:** No API request or customer record is created.                    |
| CONTENT-018 | Inspect all static pages with network and console capture while navigating and opening/closing FAQ answers.                 | **Visible:** No unexpected API, tracking, staff, payment, or authentication request is made by the static content. **URL/navigation:** Only declared internal or external navigation occurs. **Server-side:** No server mutation occurs; any unexpected request is a defect or documented deployment behavior. |

### Not-found and application crash recovery

| ID           | Steps/Scenario                                                                                                              | Expected result                                                                                                                                                                                                                                                                                                                                                      |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NOTFOUND-001 | Open an unknown path such as `/does-not-exist` directly and through an internal link typo fixture.                          | **Visible:** Page not found heading, explanatory copy, resort branding, Find your booking, Return home, and Browse packages actions appear. **URL/navigation:** Browser remains on the unknown path until a recovery action is selected. **Server-side:** No API lookup, booking mutation, or reference exposure occurs.                                             |
| NOTFOUND-002 | Open an unknown path with query parameters, a hash, encoded text, a trailing slash, and a case variation.                   | **Visible:** The not-found page remains safe and does not render the path as executable or misleading content. **URL/navigation:** Query/hash preservation or normalization is recorded; recovery links target only known internal routes. **Server-side:** No request is inferred from unknown path data.                                                           |
| NOTFOUND-003 | Activate Return home, Browse packages, Find your booking, logo, footer links, Back, and Forward from the not-found page.    | **Visible:** Each recovery control is keyboard and pointer usable; focus remains visible after navigation. **URL/navigation:** Actions reach `/`, `/packages`, or `/manage-booking`; browser history behaves normally. **Server-side:** Recovery navigation does not create a booking or lookup.                                                                     |
| NOTFOUND-004 | Reload a known deep link and an unknown deep link in the deployed target environment.                                       | **Visible:** Known routes render their intended page and unknown routes render the not-found page rather than a server error document. **URL/navigation:** The original path is retained until the user chooses recovery. **Server-side:** Hosting must provide SPA fallback; if it does not, mark `Blocked` as a deployment issue rather than a frontend pass/fail. |
| NOTFOUND-005 | Test not-found at 351-390 px, 768 px, and desktop widths with browser text zoom and reduced motion.                         | **Visible:** Card, buttons, fixed header, footer, and copy fit without horizontal overflow or clipped controls; large tap targets remain usable. **URL/navigation:** Recovery destinations are unchanged. **Server-side:** No API call occurs.                                                                                                                       |
| ERROR-001    | In a controlled test build, throw a render error beneath `AppErrorBoundary` on each major route.                            | **Visible:** Full-page fallback shows MuniMuni Resort branding, alert semantics, We could not display this page, explanatory recovery copy, Reload page, and Return home. **URL/navigation:** Current URL remains until an action is selected. **Server-side:** No customer or booking mutation is created by the fallback.                                          |
| ERROR-002    | Select Reload page from the crash fallback, then reproduce the error and select Return home.                                | **Visible:** Reload requests the current document; Return home exits the failed tree and reaches the landing route. **URL/navigation:** Reload retains the current browser URL; Return home reaches `/`. **Server-side:** No retry loop, booking mutation, or token restoration is created.                                                                          |
| ERROR-003    | Trigger a crash while synthetic customer data is present and inspect console/error handling, DOM, URL, and browser storage. | **Visible:** Fallback does not display PII, tokens, payment references, proof URLs, or stack traces; record the actual console logging policy separately. **URL/navigation:** No sensitive data is moved into the fallback URL. **Server-side:** No API or staff route is called by error rendering.                                                                 |

### Accessibility, responsive, privacy, and resilience

| ID        | Steps/Scenario                                                                                                                                                                       | Expected result                                                                                                                                                                                                                                                                                                                                                              |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A11Y-001  | Use keyboard only through all FAQ triggers, inner-page header links, footer links, not-found actions, and crash-fallback controls.                                                   | **Visible:** Focus order is logical, focus indicators are visible, buttons and links have names, accordion states are announced, and no keyboard trap occurs. **URL/navigation:** Keyboard activation matches pointer navigation. **Server-side:** No mutation occurs.                                                                                                       |
| A11Y-002  | Test screen-reader landmarks, headings, section labels, `aria-expanded`, `aria-controls`, answer regions, not-found alert labels, and crash-fallback alert semantics.                | **Visible:** Main/header/footer landmarks and heading hierarchy are discoverable; FAQ answer regions are associated with triggers; error content is announced without decorative SVG noise. **URL/navigation:** Route behavior is unchanged. **Server-side:** No API request occurs.                                                                                         |
| A11Y-003  | Test reduced motion, browser zoom to 200%, high contrast/forced colors where available, and text-only rendering.                                                                     | **Visible:** Content remains understandable and controls retain visible boundaries and focus; decorative animation or color is not the only state signal. **URL/navigation:** All declared routes remain usable. **Server-side:** No server state changes.                                                                                                                   |
| RESP-001  | Run FAQ, policies, not-found, and crash fallback at desktop, tablet, and 351-390 px mobile widths, including long policy text, open answers, long URL paths, and external-link rows. | **Visible:** No horizontal overflow; grids stack appropriately; headings, answers, buttons, footer columns, dialogs/fallback cards, and tap targets remain usable. **URL/navigation:** Links and route behavior are unchanged by viewport. **Server-side:** No viewport-specific request or mutation occurs.                                                                 |
| SEC-001   | Inspect URL, DOM, console, localStorage, sessionStorage, network, and analytics while browsing static pages and error states.                                                        | **Visible:** No booking reference, contact data, OTP, bearer token, payment data, proof URL, or secret is created or persisted by these pages. **URL/navigation:** Only intentional path/query/hash values are visible; unknown path text is not reflected unsafely into HTML. **Server-side:** Static pages call no `/api/v1/public/*` endpoint.                            |
| SEC-002   | Inspect external links and new-tab behavior for referrer leakage, unsafe opener access, unexpected query parameters, and source-page state loss.                                     | **Visible:** Links use the declared safe handoff attributes and do not append customer data; cancelling the handoff leaves the source page intact. **URL/navigation:** External destinations are explicit and internal route state is not leaked. **Server-side:** No customer record or payment operation is triggered.                                                     |
| RESIL-001 | Go offline after the static page loads, then navigate between FAQ, policies, not-found, and crash recovery controls.                                                                 | **Visible:** Already-loaded static content remains usable; failed document loads show the browser/deployment failure or app fallback actually provided, without claiming content was fetched successfully. **URL/navigation:** Record whether client-side routes work offline and whether direct reload requires the server shell. **Server-side:** No API call is expected. |
| RESIL-002 | Refresh, use Back/Forward, open a page in a new tab, close the tab, and return after opening/closing accordions.                                                                     | **Visible:** Static content and default accordion state recover without stale customer data; source page remains unaffected by new-tab links. **URL/navigation:** Browser history and declared targets remain stable. **Server-side:** No saved server state exists for accordion/content navigation.                                                                        |
| RESIL-003 | Simulate a failed JavaScript chunk or controlled render exception on FAQ, policies, not-found, and an inner route.                                                                   | **Visible:** App crash fallback appears consistently, provides reload/home recovery, and does not show a partially interactive page as healthy. **URL/navigation:** Current route is retained until recovery. **Server-side:** No customer mutation or hidden retry occurs.                                                                                                  |
| RESIL-004 | Attempt direct navigation to every known route and an unknown route after a hard refresh in the target deployment.                                                                   | **Visible:** Known routes and catch-all route render consistently; a server 404 or asset error is recorded as a deployment blocker. **URL/navigation:** Paths remain shareable and recovery links work. **Server-side:** No API behavior is assumed from static route delivery.                                                                                              |

## Business scenario coverage register

| ID          | Business scenario                                                           | Coverage and status                                                                                                                                                                                                                                             |
| ----------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CONTENT-B01 | Checkout hold expires before payment proof is submitted.                    | The policy and FAQ copy explain the timed hold and that refreshing does not extend it. Execution of actual expiry belongs to `booking-flow-and-checkout.md`; this document is `Not applicable` for the mutation itself.                                         |
| CONTENT-B02 | Payment succeeds but confirmation is delayed, rejected, or submitted twice. | FAQ/policy wording must not promise immediate approval or automatic refund and must direct the customer to payment-request lookup/contact guidance. Actual payment behavior is covered by booking and management checklists; static pages are `Not applicable`. |
| CONTENT-B03 | Voucher is expired, inactive, invalid, redeemed, or at its usage limit.     | No FAQ or policy control validates vouchers and no voucher taxonomy is stated here. Mark voucher execution `Not applicable` for this subsystem.                                                                                                                 |
| CONTENT-B04 | Price or availability changes during checkout or amendment.                 | Policies say prices and availability are rechecked at hold/preview boundaries, but these pages do not perform a check. Verify copy only; mutation is `Not applicable` here.                                                                                     |
| CONTENT-B05 | Booking cancellation or amendment is no longer allowed.                     | FAQ/policy copy says eligibility, availability, fees, and staff approval apply; the actual cutoff/conflict UI is covered by booking management. Static pages are `Not applicable` for decision enforcement.                                                     |
| CONTENT-B06 | Refund is pending, rejected, delayed, or partially completed.               | FAQ/policies correctly avoid a guaranteed payout time and distinguish agreement from payout. Actual settlement state is not implemented here; mark it `Not applicable` or `Blocked` with deployment evidence.                                                   |
| CONTENT-B07 | Guest receives a stale link or tries to access another guest's booking.     | Privacy policy says references must remain private and that a reference can expose a guest-service record. Verify that this wording matches the deployed lookup boundary; authorization testing belongs to booking management.                                  |
| CONTENT-B08 | Network interruption, temporary outage, or failed page load occurs.         | Covered by RESIL-001, RESIL-003, and RESIL-004. Static content has no API retry state; document-shell/chunk failure must show a safe browser or app fallback.                                                                                                   |
| CONTENT-B09 | Duplicate clicks or browser retries occur.                                  | Static pages have no business mutation; verify repeated navigation and accordion clicks do not create API calls or duplicate records. Mark payment/request duplication `Not applicable` here.                                                                   |

## Open questions and blockers

- Policy and FAQ text requires product/legal approval as the authoritative
  customer wording. This checklist verifies implementation against the current
  repository contract, not legal correctness.
- The social links currently point to generic Facebook and Instagram domains;
  confirm the intended resort profiles before production execution.
- Confirm the deployed hosting configuration serves the SPA shell for direct
  `/faq`, `/policies`, `/manage-booking`, and unknown-path requests.
- The static pages have no API-backed loading, empty, forbidden, expired, or
  service-unavailable states. Those states are `Not applicable` here unless a
  future CMS or personalized policy implementation is introduced.
- `AppErrorBoundary` logs the caught error through `console.error`; confirm the
  production logging destination does not include customer PII, tokens, or
  payment data.
- Direct hash behavior for FAQ group IDs should be verified in the target
  browser; only the current group IDs are implemented and no policy section
  anchor IDs are declared.
