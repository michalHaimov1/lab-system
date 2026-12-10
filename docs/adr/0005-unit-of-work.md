# 0005 – Unit of Work for multi-record changes

**Status:** Accepted

## Context
Several operations change more than one record and must be all-or-nothing, e.g. using a part in a repair
(decrease stock, record a movement, add a part line) or changing a repair status (update status, add a history
row). Stock must never go negative.

## Decision
The application layer defines a `UnitOfWork` port (`src/shared/application/unit-of-work.ts`). Infrastructure
implements it with `prisma.$transaction`, and every repository handed to the work function shares that
transaction. Use cases – not UI code or server actions – decide where a transaction starts and ends.

## Consequences
- A failure anywhere in the work rolls back every change.
- Use cases can be tested with an in-memory fake unit of work.
