
# Testing Documentation

## Overview

The project uses Vitest for automated unit testing and TypeScript for static type checking.

## Test Coverage

Three test files currently contain 16 passing tests.

### 1. Cost Engine Tests
File: `src/lib/calculations/cost-engine.test.ts`

Tests cover:
- Monthly input and output token cost calculations.
- Zero-request cost calculations.
- Invalid or negative input handling.

### 2. Optimization Tests
File: `src/lib/calculations/optimize.test.ts`

Tests cover optimization engine behaviour and recommendation calculations.

### 3. Pricing Catalogue Tests
File: `src/lib/pricing/catalog.test.ts`

Tests cover pricing catalogue structure and model information.

## Validation Commands

```bash
npx tsc --noEmit
npm test
npm run build
```

## Latest Verified Results

- Test files: 3 passed.
- Tests: 16 passed.
- TypeScript: Passed.
- Production build: Passed.
- GitHub Actions CI: Passed.

## Continuous Integration

GitHub Actions automatically runs TypeScript validation, automated tests, and the production build on pushes and pull requests targeting main.

## Future Testing Improvements

- Add API route integration tests.
- Test invalid workload submissions.
- Test AI budget exhaustion.
- Test rate-limit behaviour through the API.
- Add database integration tests.
- Add end-to-end browser tests.
