# Architecture

## Overview

Single-page React application hosted as static assets. The browser calls the resort backend's unauthenticated customer API; the frontend has no database or server-side session. Vercel rewrites all paths to `index.html` for client routing.

## Modules

- `src/pages/`: route-level composition for landing, packages, booking, confirmation, lookup/management, and content pages.
- `src/pages/design-system/`: development-only visual and component reference; renders the not-found UI in production.
- `src/components/`: domain UI and local flow logic (`landing`, `packages`, `booking`, `shared`, `ui`).
- `src/features/`: offer adapters/utilities and shared booking presentation.
- `src/api/`: one fetch client plus public package, reservation, occupant, and payment-proof endpoint wrappers.
- `src/index.css`: Tailwind v4 theme tokens and shared UI primitives.
- `DESIGN.md`: durable customer booking design tokens, component conventions, and visual guardrails.
- `src/data/` and offer static data: marketing/legacy content, not authoritative booking state.

## Customer Data Flow

```text
public package API -> catalogue/details
package + dates + guests -> availability/quote API -> estimated availability/pricing
contact + selection -> create reservation -> booking reference + authoritative totals/deadline
reference + email -> lookup -> reservation, occupants, proof submissions
occupant/proof mutation -> refresh lookup data
```

Form data stays in React memory until submission. The backend owns active packages, capacity, pricing, deposit rules, deadlines, status transitions, payment verification, and expiration. Quote calls do not hold inventory; reservation creation rechecks transactionally.

## Identity and Authorization

There are no customer accounts or JWTs. Public restoration and mutations require booking reference plus contact email. Staff authentication/routes are outside this repository and must never be called by this application.

## Constraints

- Only `VITE_API_BASE_URL` is public frontend configuration; it must end in `/api/v1`.
- JSON requests use the shared client; proof uploads use browser-generated multipart boundaries and idempotency keys.
- Money remains a backend decimal string until display formatting. Booking dates use `YYYY-MM-DD`; displayed timestamps use `Asia/Manila`.
- Customer email and booking credentials stay out of URLs, persistent storage, logs, and analytics.
- Proof URLs are private, short-lived, and must not be treated as permanent assets.
