
# Architecture – LLM Cost Optimizer

## 1. Project Overview

LLM Cost Optimizer is a web application that helps users estimate, compare, and optimize the cost of using large language models (LLMs).

Users provide workload information manually or through AI-assisted extraction. The application calculates estimated costs, compares available models, and presents optimization recommendations.

## 2. Technology Stack

- Frontend: Next.js, React, TypeScript
- Styling: Tailwind CSS and reusable UI components
- Backend: Next.js API routes
- Database: Supabase (PostgreSQL)
- AI integration: Google Gemini
- Validation: Zod
- Testing: Vitest
- CI/CD: GitHub Actions

## 3. Application Architecture

### Frontend
- Landing page introduces the product.
- Analyzer accepts workload descriptions and configuration.
- Workload form supports manual input.
- Dashboard displays cost analysis and optimization results.
- Public report page allows users to share analysis results.

### Backend
- `/api/workload/extract`: Extracts structured workload information using Gemini.
- `/api/analyses`: Handles analysis storage and retrieval.
- `/api/leads`: Handles lead submissions.

### Business Logic
- Pricing catalogue stores supported provider and model pricing.
- Cost engine calculates estimated input and output token costs.
- Optimization engine compares model alternatives and recommends lower-cost options.
- Validation layer checks workload input before processing.

## 4. Database Design

Supabase PostgreSQL is used for persistent storage.

Main tables:
- `analyses`: Stores workload analysis and associated results.
- `leads`: Stores submitted lead information linked to analyses.
- `ai_usage_events`: Records AI usage reservations for budget and rate-limit enforcement.

## 5. AI Usage Protection

The AI extraction endpoint uses a server-side usage guard.

- Daily reservation budget: $5.
- Maximum requests: 5 per client per minute.
- Client identifiers are SHA-256 hashed before storage.
- Supabase database functions perform reservation checks.
- Server credentials remain on the backend.

## 6. Testing and CI

Vitest tests cover pricing, cost calculations, and optimization logic.

GitHub Actions automatically runs:
- TypeScript validation.
- Automated tests.
- Production build.

## 7. Security Considerations

- Server-side Supabase service-role credentials are not exposed to the browser.
- Workload input is validated using Zod.
- AI requests are subject to usage limits.
- Public reports use shareable tokens.
- Environment variables are excluded from version control.
