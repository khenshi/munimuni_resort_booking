# Agent Instructions

## Project

Customer-facing Muni-Muni Resort booking SPA. Stack: React 19, Vite 8, React Router 7, Tailwind CSS 4, JavaScript/JSX with TypeScript checking, ESLint, and Prettier.

## Read First

- Treat the repository as the source of truth; do not rely on prior AI chats.
- Before significant work, read `docs/PROJECT_STATE.md`, the relevant parts of `docs/ARCHITECTURE.md`, and `docs/DECISIONS.md`.
- For booking/API changes, also read `customer-booking-site-integration.md` and the affected `src/api/` modules.

## Architecture and Conventions

- Routes live in `src/App.jsx`; route pages compose domain components under `src/components/`.
- All HTTP calls go through `src/api/client.js`; endpoint wrappers stay in `src/api/`.
- Resort packages, availability, quotes, pricing, deposits, deadlines, and reservation status are backend-authoritative.
- Use component/local hooks for state. Do not introduce global state management without a demonstrated need.
- Reuse Tailwind theme tokens and shared `.ui-*` classes from `src/index.css`. Preserve responsive and accessible behavior.
- Landing content may be static; customer booking data must come from the public API.

## Security and Product Rules

- Customer code may call only `/api/v1/public/*`; never add staff routes, auth tokens, or secrets.
- Never commit `.env`, credentials, payment data, customer PII, or proof files. Do not log PII.
- Do not persist lookup email, occupants, proof URLs, or other customer data indefinitely. Proof URLs are short-lived.
- Never calculate authoritative money or availability in the browser. Treat quote responses as estimates; creation revalidates transactionally.
- Do not collect card numbers/CVV. Payment proof is manual and staff-reviewed.
- Preserve decimal money strings until formatting at the UI boundary; submit dates as `YYYY-MM-DD` and render times in `Asia/Manila`.

## Workflow

1. Inspect relevant code/docs and `git status`; preserve unrelated user changes.
2. Make the smallest architecture-consistent change. Do not commit, push, change remotes, or perform destructive Git operations unless explicitly requested.
3. Map backend validation errors to their fields and refresh server data after mutations.
4. Run `npm run check` before handoff. Add focused runtime tests when the change depends on API/browser behavior.
5. Update `docs/PROJECT_STATE.md` when milestone, blockers, or next work changes. Update `docs/ARCHITECTURE.md` or `docs/DECISIONS.md` only for meaningful architecture/decision changes.
