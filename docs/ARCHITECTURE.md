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
package + dates + guests -> availability/quote API -> estimated availability/full payment
contact + selection + payment proof -> booking payment request -> request reference/review state
request reference + email -> request lookup -> approved booking reference when available
booking reference + email -> reservation, occupants, and compatible legacy proof submissions
occupant/legacy-proof mutation -> refresh reservation lookup data
```

Form data stays in React memory until submission. The backend owns active packages, capacity, pricing, inventory holds, payment review, and reservation creation. Quote calls do not hold inventory; the combined booking/payment request rechecks price and availability transactionally. Historical reservations keep their saved deposit and deadline rules.

## Identity and Authorization

There are no customer accounts or JWTs. Public restoration and mutations require booking reference plus contact email. Staff authentication/routes are outside this repository and must never be called by this application.

## Constraints

- Only `VITE_API_BASE_URL` is public frontend configuration; it must end in `/api/v1`.
- JSON requests use the shared client; proof uploads use browser-generated multipart boundaries and idempotency keys.
- Money remains a backend decimal string until display formatting. Booking dates use `YYYY-MM-DD`; displayed timestamps use `Asia/Manila`.
- Customer email and booking credentials stay out of URLs, persistent storage, logs, and analytics.
- Proof URLs are private, short-lived, and must not be treated as permanent assets.
