# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project overview

A management system for a **home-appliance repair lab** (vacuum cleaners, mixers, irons, blenders, kettles, etc.).

**Users (2):**
- **The lab owner / technician** – receives devices, diagnoses, repairs, uses spare parts.
- **The management & marketing manager** – handles customers, pricing, advertising, and reviews business statistics.

Both users are Hebrew speakers.

**Access & accounts:**
- The system runs **online** (hosted), so both users can use it from a computer **and from their phones**.
- **Every screen must be mobile-friendly (responsive, mobile-first).** Test layouts at phone width (~375px) as well as desktop.
- **Two separate user accounts** (one per user), each with their own login. Record which user performed key actions (e.g. status changes, stock movements). No public sign-up – accounts are created by seed/admin only.
- **Both accounts have identical, full permissions** – both can see and edit everything, including financial dashboards. No role system is needed.

## Language rules (strict)

| What | Language |
|------|----------|
| All UI text (labels, buttons, messages, errors shown to users, dates/currency formatting) | **Hebrew** |
| Code: identifiers, file names, DB tables/columns, comments | **English** |
| Git commit messages, branch names, PR titles/descriptions | **English** |

- The UI is **RTL** (`<html lang="he" dir="rtl">`). Use logical CSS properties (`margin-inline-start`, not `margin-left`) so the layout stays correct in RTL.
- Currency: Israeli Shekel (₪), formatted with `Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS' })`.
- Dates: `he-IL` locale, format `DD/MM/YYYY`.
- Keep all Hebrew UI strings in one place (e.g. `src/i18n/he.ts`) instead of scattering them across components. Code refers to strings by English keys.

## Working method (strict)

1. **Plan before code.** For every feature, first write a short plan (data model changes, screens, components, edge cases) and get the user's approval. Do not write implementation code before the plan is approved.
2. **One feature at a time.** Build features in the order of the roadmap below. Do not start the next feature until the current one is finished, reviewed and committed. Do not "prepare" code for future features.
3. **Small commits.** Each feature gets its own branch (`feature/<short-name>`), merged into `main` when done.
4. **Commit format:** Conventional Commits in English – `feat: add parts inventory list`, `fix: ...`, `docs: ...`, `refactor: ...`, `chore: ...`.
5. When a requirement is unclear, ask the user rather than guessing.

## Tech stack (approved)

- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS (RTL-aware) + a component library that supports RTL (e.g. shadcn/ui)
- **Database:** PostgreSQL via Prisma, hosted on **Supabase**
  - App runtime uses the pooled connection string (`DATABASE_URL`, port 6543) through the `@prisma/adapter-pg` driver adapter (`src/shared/infrastructure/prisma.ts`); migrations use the direct/session connection (`DIRECT_URL`, port 5432), set as the datasource `url` in `prisma.config.ts` (Prisma 7 has no `directUrl`).
  - Prisma 7: the client is generated into `src/shared/infrastructure/generated/prisma` (git-ignored, regenerated on `npm install`).
  - **Every new table must `ENABLE ROW LEVEL SECURITY` in its migration** (no policies). Supabase exposes the `public` schema through its Data API; RLS blocks that, while Prisma (table owner) is unaffected.
  - Integration tests run against a **separate** Supabase test project configured in `.env.test` (`npm run test:int`, which refuses to run against the `.env` database).
  - Supabase Auth is **not** used – authentication is handled by Auth.js.
- **File storage (future):** Supabase Storage for device/part photos – not in scope until a feature needs it.
- **Auth:** Auth.js (NextAuth) with email/username + password, passwords hashed; all pages require login
- **Hosting:** Vercel, Hobby plan, functions in Frankfurt (`vercel.json`) – see ADR 0006 (HTTPS, accessible from phone and computer)
- **Charts:** Recharts (for dashboards)
- **Validation:** Zod (forms, server actions, environment variables)
- **Testing:** Vitest (unit + integration), see "Testing strategy"
- **Architecture enforcement:** ESLint import-boundary rules (e.g. `eslint-plugin-boundaries`)
- **CI:** GitHub Actions – lint, typecheck and tests on every push / pull request

Commands (Next.js 16 – read `node_modules/next/dist/docs/` before using unfamiliar APIs, see `AGENTS.md`):
```
npm run dev            # start dev server
npm run build          # production build
npm run lint           # lint (includes layer-boundary rules)
npm run typecheck      # next typegen && tsc --noEmit
npm test               # unit tests
npm run test:coverage  # unit tests + domain coverage threshold (>= 90%)
npm run test:int       # integration tests against a test database (added with Prisma)
```

## Architecture (strict)

The project follows a **clean, layered architecture**. The UI, business logic and data access layers are **fully decoupled**. This is a core requirement – never trade it for a shortcut.

### Layers and the dependency rule

```
Presentation  ──►  Application  ──►  Domain
                        ▲
Infrastructure ─────────┘ (implements Application ports)
```

| Layer | Responsibility | May import | Must NOT import |
|-------|----------------|-----------|-----------------|
| **Domain** | Pure business rules: entities, value objects (e.g. `Money`), status-transition rules, finance calculations, domain errors | nothing outside Domain (plain TypeScript only) | Next.js, React, Prisma, Zod, Auth.js, any I/O |
| **Application** | Use cases / services, orchestration, transactions, input validation (Zod schemas), **ports** (repository & unit-of-work interfaces) | Domain | Prisma, Next.js, React |
| **Infrastructure** | Data access: Prisma repositories implementing the ports, Unit of Work, Prisma client, external services (Supabase Storage later) | Application (ports), Domain | Presentation |
| **Presentation** | Next.js pages, components, thin server actions, i18n, formatting | Application (use cases, schemas, DTOs) | Prisma, Infrastructure (except the composition root), Domain internals |

- Dependencies point **inward only**. Domain knows nothing about the database or the UI.
- **Prisma is used only inside `infrastructure/`.** A Prisma import anywhere else is a bug.
- **Server actions are thin**: authenticate → call one use case → map the result/error to a Hebrew UI message. No business rules in them.
- React components never contain business rules or calculations (e.g. profit, stock status) – they display what use cases return.
- Use cases return plain DTOs, never Prisma models.
- Wiring happens in one **composition root** (e.g. `src/server/container.ts`) that builds use cases with their concrete repositories.
- Boundaries are enforced by ESLint rules so violations fail `npm run lint` and CI.

### Folder structure (modular by feature, layered inside each module)

```
src/
  app/                       # Presentation: routes, layouts, server actions
  components/                # Presentation: shared UI components
  i18n/he.ts                 # Hebrew strings
  modules/
    <module>/                # e.g. inventory, repairs, advertising, dashboard, auth
      domain/                # entities, value objects, rules, domain errors
      application/           # use cases, Zod schemas, DTOs, ports (interfaces)
      infrastructure/        # Prisma repositories implementing the ports
  shared/
    domain/                  # shared primitives: Money, Result, DomainError, Clock
    application/             # UnitOfWork port, shared types
    infrastructure/          # Prisma client, UnitOfWork implementation, env (Zod-validated)
  server/container.ts        # composition root
```

### Transactions (Unit of Work)

- Any use case that changes **more than one record** runs inside a single DB transaction through a `UnitOfWork` port (implemented with `prisma.$transaction`). Repositories obtained inside the unit of work share the same transaction.
- Required transactional operations include:
  - Using a part in a repair: decrease stock + record stock movement + add part line to the repair.
  - Direct part sale: decrease stock + record movement + record sale.
  - Status change: update repair status + insert status-history row.
- Stock must never go negative: check and decrement atomically inside the transaction (conditional update), and fail with a domain error otherwise.
- Transactions live in the Application layer (via the port), never in UI or server actions.

### Validation (Zod)

- Every external input is validated with Zod at the Application boundary: server-action inputs, URL/search params, environment variables.
- Zod schemas live in `modules/<module>/application/` and are **reused** by the client forms (`react-hook-form` + `zodResolver`) for instant feedback – one schema, two uses.
- Validation error messages are i18n keys resolved to Hebrew in the Presentation layer.
- Domain invariants (e.g. quantity ≥ 0, valid status transition) are **also** enforced in the Domain layer – Zod checks shape, the Domain checks business rules.

### Error handling

- Domain errors are typed classes (e.g. `InsufficientStockError`, `InvalidStatusTransitionError`) with an English code.
- Use cases return a `Result` (success / typed error) or throw only typed errors; server actions map error codes to Hebrew messages. Raw database errors never reach the UI.

### Architecture Decision Records

- Significant decisions are documented as short ADRs in `docs/adr/NNNN-title.md` (context, decision, consequences). Examples: Supabase as DB host, Auth.js instead of Supabase Auth, money stored in agorot, layered architecture, Unit of Work for transactions.

## Testing strategy

- **Domain – unit tests (mandatory):** every business rule has tests – status transitions, diagnosis-fee rule, stock rules, all finance calculations (revenue, gross/net profit, monthly comparison). Target ≥ 90% coverage of `domain/`.
- **Application – unit tests:** use cases tested with in-memory fake repositories and a fake Unit of Work (no database), including failure paths (e.g. insufficient stock rolls back everything).
- **Infrastructure – integration tests:** Prisma repositories and transactions tested against a real, separate **test** PostgreSQL database (never production). Verify rollback on failure.
- **Zod schemas:** tests for valid and invalid inputs.
- Tests are written together with the feature, not afterwards. A feature is not "done" until its tests pass in CI.
- Inject time through a `Clock` port so date-dependent logic (monthly reports, greetings) is testable.

## Roadmap (build in this order)

### Feature 0 – Project skeleton & home page (עמוד ראשי)
- Project setup, RTL layout, Hebrew fonts (e.g. Heebo / Assistant), color theme.
- Architecture foundation: layered folder structure, shared `Result` / `DomainError` / `Clock` / `UnitOfWork`, composition root, Zod-validated env, ESLint boundary rules, Vitest, GitHub Actions CI, first ADRs.
- Login page and the two user accounts; every page is protected.
- Responsive navigation (e.g. bottom bar or menu on mobile).
- Deployment to the hosting platform, so the users can try it on their phones early.
- A **designed, warm and pleasant home page** with navigation to the 4 sections below.
- Home page may show a few quick summary cards (devices waiting for pickup, low-stock parts) – added only after the related features exist.

### Feature 1 – Parts inventory (ניהול מלאי חלקים)
Spare parts for vacuum cleaners, mixers, irons, etc.
- Part fields: name, category / appliance type, compatible models, SKU, quantity in stock, minimum stock level, cost price, sale price, supplier, storage location.
- Add / edit / delete parts, search & filter by appliance type.
- Low-stock alert (quantity ≤ minimum).
- Stock movements: purchase (in), used in repair (out), sold directly to customer (out). Every movement is recorded – stock is never edited silently.

### Feature 2 – Repair tracking (מעקב מכשירים בתיקון)
- Customer fields: name, phone, **neighborhood**, **lead source** (how they heard about us).
- Repair job fields: device type, brand, model, fault description, intake date, diagnosis, price quote, parts used (from inventory), labor price, **diagnosis fee** (optional, default 0 – sometimes charged, sometimes not; see rule below), final price, payment status, notes.
- Statuses (in order):

| # | Code (English) | UI label (Hebrew) |
|---|----------------|-------------------|
| 1 | `RECEIVED` | התקבל לבדיקה |
| 2 | `DIAGNOSED_AWAITING_APPROVAL` | אובחן / ממתין לאישור הצעת מחיר |
| 3 | `WAITING_FOR_PART` | ממתין לחלק חילוף |
| 4 | `IN_REPAIR` | בתיקון פעיל |
| 5 | `READY_FOR_PICKUP` | מוכן לאיסוף לקוח |
| 6 | `DELIVERED_PAID` | נמסר ושולם |
| 7 | `NOT_REPAIRED_OR_CANCELLED` | לא תוקן / בוטל |

- Every status change is saved in a history table (status, timestamp, who changed it).
- `WAITING_FOR_PART` is optional (skip if the part is in stock). Status 7 can be reached from any non-final status.
- "Not repaired" and "cancelled" are intentionally **one** status (`NOT_REPAIRED_OR_CANCELLED`).
- **Diagnosis fee rule:** if the customer approves the quote and the device is repaired, the diagnosis is **free** (fee = 0). The fee applies only to jobs that end in `NOT_REPAIRED_OR_CANCELLED`, and even then it is optional (default 0).
- Using a part in a repair decreases inventory automatically.
- Views: list/board by status, search by customer name or phone.

### Feature 3 – Advertising management (ניהול פרסום)
- Lead-source channels (managed list): newspaper (עיתון), Yad2 / "Prog" website (אתר פרוג), recommendation (המלצה), Facebook, Google, signage, other.
- Campaigns: channel, name, start/end dates, cost, target neighborhoods, notes.
- Advertising cost feeds into net profit and cost-per-customer in the dashboards.

### Feature 4 – Dashboards (דשבורדים)
- Revenue / profit **this month vs. last month**.
- **Gross vs. net** profit.
- Profit split: **repairs** vs. **spare-part sales**.
- Customers by **neighborhood** (where to invest in advertising).
- Customers by **lead source / ad channel** (which advertising works), including cost per customer per channel.
- Additional ideas (to decide with the user): average repair time, repairs per appliance type, quote approval rate, top-selling parts.

## Business definitions (single source of truth)

Implement these as pure, unit-tested functions in the Domain layer (e.g. `src/modules/dashboard/domain/finance.ts`); dashboards must use them, never re-calculate in the UI or in queries.

- **Repair revenue** = labor price + price charged for parts used, for jobs with status `DELIVERED_PAID`; plus the diagnosis fee (if > 0) of jobs with status `NOT_REPAIRED_OR_CANCELLED`. (Repaired jobs never include a diagnosis fee.)
- **Parts sales revenue** = direct sales of parts to customers (not as part of a repair).
- **Gross profit** = total revenue − cost price of parts used/sold.
- **Net profit** = gross profit − advertising costs − other expenses (if an expenses module is added).
- A repair's revenue is counted in the month it was **paid/delivered**, not the month it was received.

> These definitions are a draft – confirm with the user before implementing Feature 4.

## Code conventions

- TypeScript `strict` mode; no `any`.
- Money stored as **integers in agorot** (₪1 = 100) to avoid floating-point errors; format only in the UI.
- Status and channel values are English enums in code/DB; Hebrew labels come from the i18n file.
- Business logic lives only in the Domain and Application layers – see "Architecture".
- Phone numbers stored normalized (digits only), displayed in Israeli format.

## Out of scope (decided)

- **No customer notifications** – the system does not send SMS/WhatsApp/email messages to customers. Do not add messaging features.
