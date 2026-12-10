# 0004 – Money stored as integer agorot

**Status:** Accepted

## Context
Prices, costs and profit calculations are central to the dashboards. Floating-point arithmetic produces
rounding errors (e.g. `0.1 + 0.2 !== 0.3`).

## Decision
Store and calculate all money as integers in agorot (₪1 = 100). Convert to shekels only when formatting in the
UI with `Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS' })`.

## Consequences
- Exact sums and comparisons in the domain and in the database.
- Forms must convert user input in shekels to agorot at the boundary.
