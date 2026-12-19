# Build Log

## Day 1 (2026-12-16): Foundation

**Shipped**
- Initialised a Next.js (App Router) + TypeScript + Tailwind project and installed shadcn/ui (Base UI, Nova preset).
- Created a Supabase project and connected it to Next.js using the publishable key. Verified with a real read query against a test table.
- Installed Vitest and wrote the first cost-engine function, `calculateMonthlyCost`, with 4 unit tests.
- Created the `analyses` and `leads` tables with Row Level Security enabled and direct client access revoked.

**Learned**
- Supabase has two separate permission layers: table `GRANT`s and Row Level Security. A policy alone returned "permission denied" until I also granted `SELECT`.
- Vitest does not type-check, so a test run can pass while `tsc` would fail.

**Blockers**
- `npm install` failed with an ERESOLVE conflict because the latest Vitest expects newer Node types. Fixed by pinning compatible versions instead of using `--force`.
- A hydration warning turned out to come from a browser wallet extension, not the app.
- The Supabase region dropdown only offered broad regions, and I ended up with Sydney instead of Mumbai. Acceptable for this project.

**Tomorrow**
- Pricing catalogue for six providers, source documentation, first Git push, and the optimization levers.

## Day 2 (2026-12-17): Pricing data and Git

**Shipped**
- Researched official pricing for six provider groups and built a typed catalogue (`src/lib/pricing/catalog.ts`) with flagship, mid and small tiers, cached-input and cache-write prices, batch discounts and source URLs.
- Added catalogue integrity tests (8 passing tests total) and fixed a type error that Vitest could not catch, using `tsc --noEmit`.
- Wrote `PRICING_SOURCES.md` and pushed the project to GitHub.

**Learned**
- Provider pricing changes constantly: a model I first catalogued (Gemini 4 Argon) had been deprecated days earlier. A cached copy of a pricing page was stale, so I verified every provider by hand against the live page.
- Caching is not just a discount: providers charge a premium to write the cache, so the savings model must subtract write cost.

**Blockers**
- Gemini pricing changed mid-project (Argon deprecated, Carbon introduced).
- DeepSeek offers only two text models, so it has no separate "small" tier.
- Git push failed first because of a repository URL typo.

**Tomorrow**
- Optimization levers (downgrade, caching, batch, routing, 20% discount) with a no-double-counting rule and tests.
