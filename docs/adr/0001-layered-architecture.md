# 0001 – Layered (clean) architecture

**Status:** Accepted

## Context
The system will grow feature by feature (inventory, repairs, advertising, dashboards). Business rules such as
status transitions, the diagnosis-fee rule and finance calculations must be correct and testable without a
database or a browser.

## Decision
Each feature module is split into `domain`, `application` and `infrastructure` layers; Next.js code
(`src/app`, `src/components`, `src/i18n`) is the presentation layer. Dependencies point inward only:
presentation → application → domain, and infrastructure implements application ports.
Wiring happens in one composition root (`src/server/container.ts`).
The rules are enforced by `eslint-plugin-boundaries` and `no-restricted-imports`, so violations fail CI.

## Consequences
- Business rules are unit-tested in isolation with fakes.
- Swapping data access (e.g. moving off Prisma) touches only infrastructure.
- Some extra boilerplate (ports, DTOs, mapping) compared with calling Prisma from pages.
