# Muni-Muni Resort Booking Frontend

Guest-facing web application for **Muni-Muni Beach Resort**, built with React 19, Vite 8, React Router v7, and Tailwind CSS v4. Guests can explore day-tour and overnight packages, check live availability, complete payment-first bookings with server-timed holds, and manage confirmed reservations online.

## Table of Contents

- [Key Features](#key-features)
- [Application Routes](#application-routes)
- [API Integration](#api-integration)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Environment Configuration](#environment-configuration)
  - [Installation & Development](#installation--development)
- [Available Scripts](#available-scripts)
- [Deployment](#deployment)
- [Documentation](#documentation)
- [Related Repositories](#related-repositories)

## Key Features

- **Package Discovery** — Browse active day-tour and overnight packages with galleries, inclusions, and live catalog rates fetched from the backend.
- **Live Availability & Quoting** — Check date availability, select add-on extras, apply voucher codes, and view authoritative server-calculated pricing breakdowns.
- **Server-Timed Checkout Holds & Payment-First Flow** — Reserve inventory during checkout, choose full payment or the configured downpayment, and upload a private payment-proof receipt for staff review without requiring account registration.
- **Manage Booking Portal** — Look up bookings with a booking reference and primary guest email to:
  - Track payment-request review states (`PENDING_REVIEW`, `REQUIRES_RECONCILIATION`, `APPROVED`, `REJECTED`).
  - Submit remaining balance payment proofs online for confirmed reservations.
  - Register or update guest occupant details (with birth-date-derived adult/minor labels).
  - Verify contact email via 6-digit OTP to submit booking amendments, request cancellations, upload amendment payment proofs, and review request/refund history.
- **Print-Ready Confirmation & Receipts** — Dedicated confirmation and printable booking summary views.

## Application Routes

| Route | Purpose |
| --- | --- |
| `/` | Resort landing page and highlights |
| `/packages` | Filterable catalog of day-tour and overnight packages |
| `/packages/offers/:offerType/:offerId` | Detailed package and offer view |
| `/booking` | Multi-step booking wizard, checkout hold, and payment-proof submission |
| `/booking-confirmation` | Post-submission booking confirmation and next steps |
| `/manage-booking/*` | Booking lookup, occupant registration, balance payments, and OTP-verified amendments/cancellations |
| `/policies` | Resort policies and booking agreements |
| `/faq` | Frequently asked questions |

## API Integration

All public customer API calls are encapsulated in `src/api/`:

- **Catalog (`packages.js`, `accommodations.js`, `booking-extras.js`)** — Active packages, details, live availability, accommodations, and add-on extras.
- **Quoting & Holds (`reservations.js`, `checkout-holds.js`)** — Reservation quotes, lookups, and server-timed checkout holds.
- **Payments (`payment-accounts.js`, `booking-payment-requests.js`, `payment-submissions.js`)** — Resort payment accounts, initial payment-proof requests, and remaining-balance proof uploads.
- **Occupants (`occupants.js`)** — Guest list lookup and updates.
- **Booking Management (`booking-management.js`, `booking-management-validation.js`)** — Email OTP verification, fee policy lookup, amendment previews/submissions, cancellation requests, and request history.

## Tech Stack

- **Framework**: [React 19](https://react.dev/)
- **Bundler & Dev Server**: [Vite 8](https://vite.dev/)
- **Routing**: [React Router v7](https://reactrouter.com/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`)
- **Type Checking**: [TypeScript 6](https://www.typescriptlang.org/) (`tsc --noEmit`)
- **Code Quality**: [ESLint 9](https://eslint.org/) & [Prettier 3](https://prettier.io/)
- **Browser Testing**: [Playwright](https://playwright.dev/)

## Project Structure

```text
munimuni_resort_booking/
├── docs/                       # Architecture, decisions, project state, and QA notes
├── public/                     # Static assets
├── src/
│   ├── api/                    # Public customer API client and endpoint modules
│   ├── assets/                 # Resort photography, icons, and branding
│   ├── components/
│   │   ├── booking/            # Booking wizard steps, checkout holds, and receipt upload
│   │   ├── errors/             # Application error boundary
│   │   ├── landing/            # Landing page sections and layout
│   │   ├── packages/           # Catalog filters, package cards, and detail views
│   │   └── shared/             # Shared UI components
│   ├── data/                   # Landing page copy and highlights
│   ├── features/
│   │   ├── booking/            # Reservation summary, amendment panel, and formatting
│   │   └── offers/             # Offer domain adapters and catalog utilities
│   ├── pages/                  # Route pages (landing, packages, booking, content)
│   ├── App.jsx                 # Route declarations
│   ├── index.css               # Global styles and Tailwind v4 theme
│   └── main.jsx                # Application entry point
├── tests/                      # Unit and Playwright browser regression suites
├── .env.example                # Environment variable template
├── .nvmrc                      # Recommended Node.js version
├── vercel.json                 # Vercel SPA rewrite configuration
└── package.json
```

## Getting Started

### Prerequisites

- **Node.js** 20.19+ or 22.12+ (`<25`)
- **npm** 10 or newer
- A running instance of the [Muni-Muni Resort Backend API](https://github.com/khenshi/munimuni_resort_backend)

### Environment Configuration

Copy the example environment file and configure the backend API origin:

```bash
cp .env.example .env
```

| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Browser-visible backend API base URL. | `http://localhost:3100/api/v1` |
| `VITE_DEV_PORT` | Local Vite development server port. | `5173` |

### Installation & Development

```bash
git clone https://github.com/khenshi/munimuni_resort_booking.git
cd munimuni_resort_booking
nvm use        # optional, uses .nvmrc
npm ci
npm run dev
```

Open `http://localhost:5173` in your browser.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server with HMR |
| `npm run build` | Build production assets into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the repository |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run format` | Format files with Prettier |
| `npm run format:check` | Verify Prettier formatting |
| `npm run check` | Run `format:check`, `lint`, `typecheck`, and `build` |
| `npm run test:browser` | Run checkout-holds browser regression tests |
| `npm run test:email-link` | Build and verify email reference link flows |
| `npm run test:booking-access` | Build and verify OTP booking-access browser flows |
| `npm run test:booking-amendments` | Build and verify booking-amendment browser flows |

## Deployment

The repository includes `vercel.json` with SPA fallback rewrites:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/" }]
}
```

Ensure your deployed frontend origin is included in the backend's `CORS_ORIGINS` environment variable so cross-origin API requests succeed.

## Documentation

- [Architecture](./docs/ARCHITECTURE.md)
- [Current Implementation State](./docs/PROJECT_STATE.md)
- [Key Decisions](./docs/DECISIONS.md)
- [Customer Booking Integration Contract](./customer-booking-site-integration.md)

## Related Repositories

- **Backend API**: [khenshi/munimuni_resort_backend](https://github.com/khenshi/munimuni_resort_backend)
- **Admin Dashboard**: [khenshi/munimuni-resort-admin](https://github.com/khenshi/munimuni-resort-admin)
