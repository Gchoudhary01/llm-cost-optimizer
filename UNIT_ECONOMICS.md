
# Unit Economics

## Overview

This document describes the main cost considerations for operating LLM Cost Optimizer.

## Main Cost Components

### 1. AI Workload Extraction

Google Gemini is used to extract structured workload information from natural-language descriptions.

Actual operating costs depend on:
- Number of extraction requests.
- Input tokens.
- Output tokens.
- Selected Gemini model pricing.

### 2. Database

Supabase PostgreSQL stores analysis records, lead information, and AI usage reservation events.

### 3. Hosting

The application requires a hosting platform capable of running Next.js server-side routes.

### 4. Development and Maintenance

Additional costs may include development time, monitoring, maintenance, and future integrations.

## AI Usage Protection

The current implementation has:
- Daily reservation budget: $5.
- Per-client rate limit: 5 requests per minute.
- Reservation amount: $0.01 per request.

The reservation budget is a protective limit, not a measurement of actual Gemini billing.

## Unit Economics Formula

Estimated monthly operating cost:

Hosting cost + Database cost + Actual AI API cost + Other operational costs.

Estimated gross margin:

(Revenue - Operating Costs) / Revenue × 100

## Future Improvements

- Record actual token usage.
- Reconcile reserved and actual AI costs.
- Track cost per completed analysis.
- Measure customer acquisition cost.
- Introduce subscription and usage-based pricing experiments.

Note: Actual infrastructure prices and operating costs must be added after deployment and billing verification.
