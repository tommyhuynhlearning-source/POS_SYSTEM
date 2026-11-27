# Counterpoint POS — GitHub Copilot context

## Product and architecture

This repository is an on-premises restaurant POS and reservation app. Read [AGENTS.md](../AGENTS.md) for owner requirements, [README.md](../README.md) for setup and operations, and [docs/architecture.md](../docs/architecture.md) for runtime and service boundaries. Current on-prem requirements take precedence over cloud deployment candidates in older planning notes: do not add an AWS runtime dependency or deploy to AWS unless the owner explicitly changes scope.

- Frontend: React 19, TypeScript, Vite; `/dashboard` is the owner portal, `/pos` is staff POS, `/reserve/{slug}` is public reservations.
- Backend: separate Express + TypeScript Catalog and Orders APIs. Catalog owns restaurant/menu data; Orders owns reservations, table sessions, orders, payments, receipts and revenue. Orders calls Catalog over REST; do not access another service's database directly.
- Runtime: Nginx serves the frontend and proxies API requests. Docker Compose runs the web app, APIs and PostgreSQL 17. PostgreSQL has service-owned `pos_catalog` and `pos_orders` databases; `postgres_data` is persistent storage.
- Main code: `apps/web/src/`, `services/catalog/src/`, `services/orders/src/`, `db/init.sql`, and `docker-compose.yml`.

## Product rules that changes must preserve

- Enforce restaurant ownership and tenant scoping in backend routes and data access; never trust a restaurant ID or public slug as authorization.
- Confirm reservations only after the server atomically assigns an available table. Table reservations do not take online payment.
- Cash orders become paid only after staff confirm cash receipt. QR Sandbox orders become paid only after valid server-side IPN verification; a browser redirect is not proof of payment.
- Keep dashboard and POS as distinct workflows. Keep the POS and reservation page usable on phones; for UI changes, exercise desktop, tablet and phone layouts and report which workflows and viewport sizes were checked.
- Revenue is based on paid sales in the restaurant's configured timezone. Do not invent tax, discount, tip, refund or currency rules; ask when a change depends on an undecided accounting rule.
- Dish availability is not ingredient inventory. Draft POS items currently live in browser memory until checkout. Card/Gift payments and offline POS are not configured. Do not claim these capabilities exist.
- Preserve database data and secrets. Never commit `.env` or credentials; do not use `docker compose down -v` unless the owner explicitly asks to delete local data.

## Build and verification

Use Node.js 22 and pnpm 10.12.1 for host development. Install dependencies with `pnpm install --frozen-lockfile` when needed. From the repository root:

- `pnpm build` builds all workspace packages.
- `pnpm --filter @pos/orders test` runs the existing Orders/SePay tests.
- `pnpm dev` starts web and both APIs, but requires PostgreSQL and each API's environment variables to be configured separately.
- For the supported full local stack, configure `.env` from `.env.example`, then use `docker compose up -d --build`; see README before operating on persistent data.

There is no configured lint script or tracked GitHub Actions workflow at present. Run the focused checks relevant to a change; do not report checks that were not run. For frontend layout changes, build and browser-check the affected user flows at desktop, tablet and phone widths when the environment permits.

## Required Agile workflow for new features and changes

For every new feature, bug fix, or technical change, follow `.github/skills/pos-agile/SKILL.md`:

1. **Understand:** identify the user/business outcome and inspect the relevant code and project rules.
2. **Refine:** define short, observable acceptance conditions; identify dependencies and risks. Ask the owner when a material product decision is unresolved.
3. **Prioritize and slice:** deliver the smallest complete, valuable end-to-end increment; avoid unrelated or speculative work.
4. **Implement and verify:** make the change, run the focused tests/build, and browser-check affected UI workflows at desktop, tablet and phone widths when possible.
5. **Review and adapt:** report what changed, what was verified, assumptions and remaining risks; use owner feedback to guide the next increment.

Do not treat Agile as a mandate for Scrum roles, fixed-length sprints, ceremonies, estimates, boards, or issue creation unless the owner asks for them. Follow existing project patterns and keep the change minimal. For app-screen design work, also follow `.agents/skills/design-taste-frontend/SKILL.md` and its `references/app-screens.md`.
