# Lab management system

Management system for a home-appliance repair lab. See [CLAUDE.md](CLAUDE.md) for the full plan and conventions,
and [docs/adr](docs/adr) for architecture decisions.

## Requirements
- Node.js 24+

## Commands
```
npm run dev            # start dev server (http://localhost:3000)
npm run build          # production build
npm run lint           # lint (includes layer-boundary rules)
npm run typecheck      # tsc --noEmit
npm test               # unit tests
npm run test:coverage  # unit tests + domain coverage (>= 90%)
```
