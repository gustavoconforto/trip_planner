@AGENTS.md

# Trip Planner

Personal travel app plus a trip agent. It records everything for a trip abroad (flights, hotels, schedule, things to do) and answers questions about it. Web first in Next.js, used mainly on a phone.

## Product scope

### Entities

Schema source of truth: `src/lib/schema.ts`. Everything belongs to one trip and is deleted with it.

| Entity | Fields | Notes |
|---|---|---|
| **Trip** | name, start and end date (`YYYY-MM-DD`), main currency, notes | All money rolls up into the main currency. |
| **Destination** | city, country (ISO alpha-2), position | Ordered itinerary; a trip has one or more (app-enforced). |
| **Flight** | airline, flight number (optional), origin and destination (IATA), departure and arrival instant each with its own zone, terminal, gate, seat, confirmation code, total + currency, notes | One row per leg. A row means it is booked. |
| **Lodging** | name, address, check-in and check-out instant, one zone, confirmation code, booking source, contact, total + currency, notes | A row means it is booked. |
| **Activity** | title, category, optional destination, status (idea, planned, booked, done), address, link, optional start/end instant + zone, total + currency, notes | Undated activities are the "things to do" wishlist. Deleting its destination unlinks it. |
| **Payment** | amount + currency, main-currency amount, FX source (auto, manual), paid instant + zone, method, category, description, notes | Linked to at most one flight, lodging or activity, or standalone (restaurant, taxi) with a description. |
| **Document** *(later)* | title, file, linked flight/lodging/activity | Boarding passes, vouchers, insurance. |

### Money

- Bookings carry an agreed total in any currency. Payments record each amount actually paid (a deposit, then the balance).
- Payment status is derived, never stored: paid = sum of linked payments; remaining = total − paid; `unpaid` / `partial` / `paid`.
- Each payment stores its main-currency amount when recorded: `auto` from that day's rate, or `manual` from the card statement. It never changes afterwards.
- Remaining balances convert to the main currency at today's rate when displayed, labelled as an estimate.
- Trip totals: spent (exact, sum of main-currency amounts) + still to pay (estimate) = total cost.
- Conversion is app code, never the AI agent. The agent reads the converted figures.
- A linked payment's currency must equal its booking's, and its trip must match (app-enforced; the database can't check across tables).

### Screens (MVP)

1. **Trips list** — upcoming first, then past.
2. **Trip timeline** — every dated item (flights, check-in/out, activities) in one chronological day-by-day list, each shown in the local time of where it happens.
3. **Add/edit forms** — one per entity.
4. **Things to do** — undated activities, filterable by category and destination.
5. **Trip agent** — chat about the trip (see below).

### Trip agent

- Answers questions from the trip's own data: "when do I leave for the airport?", "where am I sleeping on the 14th?", "what's free on Tuesday afternoon?".
- Suggests things to do for a city and adds them as `idea` activities after the user confirms.
- Creates or updates records from pasted text (a booking confirmation email) after showing the user what it will save.
- Never writes data without explicit user confirmation in the UI.
- Never books, buys or pays for anything.

### Non-goals (for now)

- Native mobile app (revisit after the web MVP).
- Multi-user sharing of trips.
- Live flight status, booking APIs, payments.
- Automatic email import.

## Domain rules

- **Time zones are the hard rule.** Store every timestamp as a UTC instant plus the IANA zone of the place it happens (`America/Sao_Paulo`, `Europe/Lisbon`). Never store naive date-times. Display each item in its own place's local time and label the zone when it differs from the previous item.
- A flight's departure and arrival each carry their own zone; arrival may be on a different calendar day than departure.
- Money is an integer in minor units plus an ISO 4217 currency code. Never a float. Never assume an amount is in the trip's main currency.
- Airports are IATA codes; countries are ISO 3166-1 alpha-2.
- Validate every input at the server boundary (forms, agent tool calls) before it reaches storage.
- SQLite has no timestamp or money types: store instants as integer epoch milliseconds (UTC) beside an IANA zone text column, and money as integer minor units beside an ISO 4217 text column.
- `src/lib/db.ts` is server-only. Never import it from a Client Component.

## Mobile-first

- Design for a ~375px viewport first; desktop is a wider layout of the same screens.
- Touch targets ≥ 44px, forms usable with one hand, native inputs (`type="date"`, `type="time"`, `inputmode`) where they fit.
- Trip data must be readable offline (roaming without data). Planned via PWA; see Open decisions.

## Stack

### Installed

| Tool | Version | Notes |
|---|---|---|
| Next.js | 16.5.1 | App Router, `src/` dir, `@/*` → `src/*`. `cacheComponents`, `partialPrefetching` and `reactCompiler` are on in `next.config.ts`. |
| React | 19.3.1 | |
| TypeScript | 5, `strict` | |
| Tailwind CSS | 4.3.3 | Loaded through `@tailwindcss/turbopack`. |
| ESLint | 10 | `eslint-config-next` core-web-vitals + typescript. |
| Vitest | 5 | jsdom + React Testing Library. Config in `vitest.config.mts`. |
| shadcn/ui | `base-nova` style (Base UI), neutral, CSS variables, lucide icons | Config in `components.json`. Components in `src/components/ui`, `cn()` in `src/lib/utils.ts`. |
| Drizzle ORM | 0.45 (`drizzle-kit` 0.31 for migrations) | Client in `src/lib/db.ts`. Tables in `src/lib/schema.ts`, config in `drizzle.config.ts`, migrations in `drizzle/`. |
| Database | Turso (libSQL / SQLite) via `@libsql/client` 0.18 | Dev uses a local file (`TURSO_DATABASE_URL=file:local.db`); production uses a Turso URL plus `TURSO_AUTH_TOKEN`. See `.env.example`. |
| Package manager | npm | Node 24. |

### Proposed, pending approval

Nothing below is installed. Each needs approval before it is added.

| Concern | Proposal | Why |
|---|---|---|
| Validation | Zod | One schema for forms, server actions and agent tool inputs. |
| Auth | Single-user sign-in (Auth.js or Neon Auth) | Trip data is personal (confirmation codes, addresses). |
| Agent | Claude API via the Anthropic TS SDK with tool use over trip data | Model and SDK details checked against current docs at implementation time. |
| E2E tests | Playwright for the main flows | |
| Offline | PWA service worker caching trip pages | Roaming without data. |

## Project layout

```
src/
  app/          routes, layouts, server actions
  components/   shared UI
  lib/          domain logic (time zones, money, validation), data access
```

Grow this only when a real second use appears.

## Testing

- All tests use Vitest. No other test runner.
- Tests sit next to the code they cover: `foo.ts` → `foo.test.ts`, under `src/`.
- Every behavior change ships with its test in the same commit.
- A Claude Code hook (`.claude/settings.json`) runs `vitest related` after every edit to a file in `src/` and reports failures back. Fix a failing test before moving on.
- `async` Server Components can't be unit-tested in Vitest; cover them with E2E tests.

## UI components

- Build UI from shadcn/ui. Add a component with `npx shadcn@latest add <name>` before writing a custom one.
- Files in `src/components/ui` are generated; change them only to fix a real defect, never for one-off styling. Compose them in `src/components` instead.

## Commands

```bash
npm run dev        # dev server
npm run build      # production build
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
npm test           # Vitest in watch mode
npm run test:run   # Vitest once
npm run db:generate  # create a migration from schema changes
npm run db:migrate   # apply migrations to TURSO_DATABASE_URL
```

Before calling work done: `npm run lint && npm run typecheck && npm run test:run && npm run build`.

## Open decisions

1. **Auth:** trip data lives in a hosted database, so it needs sign-in before deploy.
2. **Flight number:** kept as an optional field. Confirm whether it should be dropped entirely.
3. **Exchange rates:** Frankfurter (ECB daily rates, no key) proposed for `auto` conversion; verify coverage before building.
4. **Agent provider and budget:** Claude API proposed; confirm, and set a monthly spend cap.
5. **Offline support:** PWA in the MVP, or after.
6. **UI language:** English, Portuguese, or both.
7. **Native app path:** later port to React Native/Expo, or stay a PWA.

<!-- claude-reflect: learned rules (saved from the band; edit freely) -->
## Learned rules
- Write all tests with Vitest and run the test suite after every change.
<!-- end claude-reflect -->
