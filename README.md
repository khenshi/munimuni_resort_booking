# Muni-Muni Resort Booking Frontend

A modern, responsive web application for exploring accommodation packages, verifying live availability, submitting payment-first booking requests, and managing approved or historical bookings for **Muni-Muni Resort**.

The customer booking frontend connects directly to the resort's public customer API to support a real booking and manual-payment verification workflow.

---

## Table of Contents

- [Overview & Architecture](#overview--architecture)
- [Application Flow & Routes](#application-flow--routes)
- [API Integration](#api-integration)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Environment Configuration](#environment-configuration)
  - [Installation & Development](#installation--development)
- [Available Scripts](#available-scripts)
- [Data Status: Real API vs. Static Content](#data-status-real-api-vs-static-content)
- [Deployment](#deployment)

---

## Overview & Architecture

The application implements a complete manual-payment guest workflow:

1. **Package Exploration**: Browse active day tour and overnight packages fetched dynamically from the backend.
2. **Live Availability**: Query server availability by check-in/out dates and guest count.
3. **Guest and Payment Details**: Collect primary guest details, an external payment method, and one private proof image without requiring customer login.
4. **Payment-first checkout**: Choose full payment or the server-configured downpayment, then submit booking details and proof together for staff review. Confirmed bookings can submit the exact remaining balance online.
5. **Manage Booking Portal**:
   - Lookup existing bookings using `Booking Reference` + `Primary Guest Email`.
   - Register or update the complete occupant list (`ADULT` or `MINOR`).
   - Track a new payment request as `PENDING_REVIEW`, `REQUIRES_RECONCILIATION`, `APPROVED`, or `REJECTED`.
   - Continue to the confirmed reservation and guest list only after approval.
   - Retain legacy proof upload and status tracking for compatible historical reservations.

---

## API Integration

The frontend communicates with the public customer API endpoints defined in `src/api/`:

- **Packages (`src/api/packages.js`)**:
  - `listPackages(type)`: `GET /public/packages?type=...`
  - `getPackage(slug)`: `GET /public/packages/:slug`
  - `checkPackageAvailability(slug, params)`: `GET /public/packages/:slug/availability`
- **Reservations (`src/api/reservations.js`)**:
  - `quoteReservation(payload)`: `POST /public/reservations/quote`
  - `lookupReservation(credentials)`: `POST /public/reservations/lookup`
- **Booking Payment Requests (`src/api/booking-payment-requests.js`)**:
  - `submitBookingPaymentRequest(form)`: `POST /public/booking-payment-requests`
  - `lookupBookingPaymentRequest(credentials)`: `POST /public/booking-payment-requests/lookup`
- **Occupants (`src/api/occupants.js`)**:
  - `lookupOccupants(credentials)`: `POST /public/reservations/occupants/lookup`
  - `replaceOccupants(payload)`: `PUT /public/reservations/occupants`
- **Payment Proofs (`src/api/payment-submissions.js`)**:
  - `lookupPaymentSubmissions(credentials)`: `POST /public/reservations/payment-submissions/lookup`
  - `submitPaymentProof(form)`: `POST /public/reservations/payment-submissions` (multipart form)

---

## Tech Stack

- **Framework**: [React 19](https://react.dev/)
- **Bundler & Dev Server**: [Vite 8](https://vite.dev/)
- **Routing**: [React Router v7](https://reactrouter.com/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`)
- **Language & Type Checking**: [TypeScript 6](https://www.typescriptlang.org/)
- **Linting & Code Formatting**: [ESLint 9](https://eslint.org/) (Flat Config) & [Prettier 3](https://prettier.io/)
- **Hosting Configuration**: [Vercel](https://vercel.com/) SPA rewrite support (`vercel.json`)

---

## Project Structure

```text
munimuni_resort_booking/
├── docs/                       # Current state, architecture, and key decisions
├── public/                     # Static assets and demo payment graphics
├── src/
│   ├── api/                    # Public customer API client and endpoint functions
│   │   ├── booking-payment-requests.js # New booking/proof submission and lookup
│   │   ├── client.js           # Base HTTP client with error handling & timeouts
│   │   ├── occupants.js        # Occupant/guest list lookup & registration
│   │   ├── packages.js         # Package listings, details, & availability
│   │   ├── payment-submissions.js # Payment proof upload & history lookup
│   │   └── reservations.js     # Reservation quote & credentials lookup
│   ├── assets/                 # Resort photography, icons, and branding
│   ├── components/
│   │   ├── booking/            # Booking wizard steps, review, and flow control
│   │   ├── errors/             # AppErrorBoundary component
│   │   ├── landing/            # Landing page modular sections and layout
│   │   ├── packages/           # Catalog filters, package cards, details views
│   │   ├── payment/            # Legacy simulated payment components
│   │   └── shared/             # Shared UI components (InnerPageHeader, etc.)
│   ├── data/                   # Landing page marketing copy and highlight items
│   ├── features/
│   │   ├── booking/            # Shared reservation summary card and formatting
│   │   └── offers/             # Offer domain adapter, hooks, and catalog utils
│   ├── pages/                  # Top-level route pages (Landing, Booking, Manage, etc.)
│   ├── App.jsx                 # Route declarations
│   ├── index.css               # Global styles and Tailwind v4 theme directives
│   └── main.jsx                # React root mount point
├── .env.example                # Example environment template
├── .nvmrc                      # Recommended cross-device Node version
├── AGENTS.md                   # Coding-agent workflow and constraints
├── customer-booking-site-integration.md # Backend contract and integration reference
├── eslint.config.js            # ESLint rules configuration
├── package.json                # Dependencies and npm scripts
├── tsconfig.json               # TypeScript configuration
├── vercel.json                 # Vercel rewrite configuration for client routing
└── vite.config.js              # Vite configuration
```

---

## Getting Started

### Prerequisites

- **Node.js**: `20.19+` or `22.12+`
- **npm**: `10+`

### Environment Configuration

Create a `.env` file in the root directory (or copy `.env.example`):

```bash
cp .env.example .env
```

Configure the backend API URL:

```env
VITE_API_BASE_URL=https://your-backend.example/api/v1
```

### Installation & Development

1. **Use the recommended Node version** (when using `nvm`):

   ```bash
   nvm use
   ```

2. **Install the locked dependencies**:

   ```bash
   npm ci
   ```

3. **Start the local development server**:
   ```bash
   npm run dev
   ```
   Open your browser at `http://localhost:5173`.

---

## Available Scripts

| Command                | Purpose                                                                          |
| :--------------------- | :------------------------------------------------------------------------------- |
| `npm run dev`          | Starts Vite local development server with Hot Module Replacement (HMR)           |
| `npm run build`        | Compiles production assets into `dist/` with type checking                       |
| `npm run preview`      | Locally previews the production build                                            |
| `npm run lint`         | Runs ESLint checks across JavaScript and JSX files                               |
| `npm run typecheck`    | Runs TypeScript type checking (`tsc --noEmit`)                                   |
| `npm run format`       | Automatically formats all files using Prettier                                   |
| `npm run format:check` | Checks if files comply with Prettier formatting                                  |
| `npm run check`        | Runs full verification pipeline: `format:check` + `lint` + `typecheck` + `build` |

---

## Deployment

The repository includes a `vercel.json` configuration for client-side SPA routing:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/" }]
}
```

Ensure the deployed frontend domain is registered in the backend's `CORS_ORIGINS` setting so cross-origin API requests succeed.

## Contributor Context

- Read [`AGENTS.md`](AGENTS.md) before agent-assisted development.
- Current implementation status: [`docs/PROJECT_STATE.md`](docs/PROJECT_STATE.md)
- Stable architecture: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- Significant decisions: [`docs/DECISIONS.md`](docs/DECISIONS.md)
- Public API contract: [`customer-booking-site-integration.md`](customer-booking-site-integration.md)
