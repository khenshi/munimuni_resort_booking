# Muni-Muni Resort Booking Frontend

React and Vite frontend for designing and testing the resort's guest booking journey. The application is intentionally self-contained and currently uses typed mock data instead of a backend.

## Local development

Requirements: Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

No environment variables or backend services are required.

## Mock data

The offers feature lives in `src/features/offers`. Mock records are kept in `data/offers.js`, informational copy in `data/offer-content.js`, and shared lookups in `utils/offer-catalog.js`. Package-list components consume the mock records through `hooks/useOffers.ts`.

Backend integration will be designed after the API contract is ready. For now, the feature intentionally stays focused on frontend mock data and UI behavior.

## Quality checks

```bash
npm run lint
npm run typecheck
npm run build
npm run check
```

## Current limitations

- Booking, availability, and payment behavior remain frontend simulations.
- Payments are not verified by a provider or backend.
- Browser storage is not a production booking database.
- Server-authoritative pricing, inventory locking, booking lookup, and receipts belong to later milestones.

Do not deploy the current simulated payment flow as a real payment system.
