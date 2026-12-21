# Architecture – LLM Cost Optimizer

## 1. Project Overview

LLM Cost Optimizer is a full-stack web application that helps developers, startups and engineering teams estimate, compare and optimize the cost of using Large Language Models (LLMs).

Users can enter workload information manually or describe their workload in natural language. The application extracts structured workload information, calculates estimated costs using a deterministic pricing engine, compares model alternatives and generates optimization recommendations.

The system separates AI-assisted workload extraction from cost calculation to ensure that financial calculations remain predictable and testable.

## 2. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | Next.js, React, TypeScript | User interface and application routing |
| Styling | Tailwind CSS | Responsive interface |
| Backend | Next.js API Routes | Server-side business operations |
| Database | Supabase PostgreSQL | Analysis and lead persistence |
| AI | Google Gemini | Natural-language workload extraction |
| Validation | Zod | Input and output validation |
| Testing | Vitest | Automated unit testing |
| CI/CD | GitHub Actions | Automated validation and builds |
| Hosting | Render | Application deployment |

## 3. System Architecture

```mermaid
flowchart TD
    U[User / Browser]
    UI[Next.js Frontend]
    API[Next.js API Routes]
    VAL[Zod Validation]
    GUARD[AI Usage Guard]
    GEM[Google Gemini API]
    ENGINE[Cost Calculation Engine]
    CATALOG[Model Pricing Catalogue]
    OPT[Optimization Engine]
    DB[(Supabase PostgreSQL)]
    REPORT[Analysis Results / Public Report]

    U --> UI
    UI --> API
    API --> VAL
    VAL --> GUARD
    GUARD --> GEM
    GEM --> ENGINE
    UI --> ENGINE
    CATALOG --> ENGINE
    ENGINE --> OPT
    OPT --> REPORT
    REPORT --> API
    API --> DB
    DB --> UI
```

The diagram represents the main logical components. Manual workload input can bypass Gemini and go directly to the application’s workload-processing logic.

## 4. Application Components

### Frontend

- Landing page introduces the application and its capabilities.
- Analyzer allows users to describe or manually configure a workload.
- Workload configuration captures request volume, input tokens, output tokens, task type and quality requirements.
- Results interface presents cost estimates and optimization recommendations.
- Dashboard displays previously saved analyses.
- Public report page provides access to shared analysis results.

### Backend

The backend uses Next.js API routes for server-side operations.

Main endpoints include:

- `/api/workload/extract`: Accepts a natural-language description and requests structured workload extraction from Gemini.
- `/api/analyses`: Handles analysis persistence and retrieval.
- `/api/leads`: Handles lead submissions.

API requests are validated before being processed. Server-side operations protect database credentials and AI API keys.

### Pricing Catalogue

The pricing catalogue stores model information, including supported providers, model identifiers and input/output token pricing.

It is maintained separately from the calculation engine so pricing information can be updated without rewriting the business logic.

### Cost Engine

The cost engine performs deterministic calculations using workload information and catalogue pricing.

A simplified calculation is:

Monthly Input Cost = (Monthly Requests × Input Tokens per Request ÷ 1,000,000) × Input Price per Million Tokens

Monthly Output Cost = (Monthly Requests × Output Tokens per Request ÷ 1,000,000) × Output Price per Million Tokens

Estimated Monthly Cost = Monthly Input Cost + Monthly Output Cost

Additional pricing adjustments are applied only where supported by the pricing catalogue and implemented optimization logic.

### Optimization Engine

The optimization engine compares the estimated workload cost across available model alternatives.

It evaluates model suitability against the selected task type and quality requirement, then presents potential savings and alternative model recommendations.

AI-generated workload extraction does not directly determine financial calculations.

## 5. Data Flow

### AI-Assisted Workload Analysis

1. The user submits a natural-language workload description.
2. The frontend sends the description to the workload extraction API.
3. The backend validates the request using Zod.
4. The usage guard checks whether the request is permitted.
5. The server sends the workload description to Google Gemini.
6. Gemini returns structured JSON containing workload characteristics.
7. The application validates and normalizes the extracted values.
8. The user reviews the extracted workload information.
9. The deterministic cost engine calculates estimated costs.
10. The optimization engine compares alternative models.
11. Results are displayed and can be saved to Supabase.

### Manual Workload Analysis

1. The user enters workload information directly.
2. The application validates the input.
3. The pricing catalogue supplies the applicable model prices.
4. The cost engine calculates estimated expenses.
5. The optimization engine generates alternatives.
6. The user can save the analysis.

Manual analysis does not require a Gemini API request.

### Persistence

Analysis information is submitted to the backend and stored in Supabase PostgreSQL.

The dashboard retrieves saved analyses, while public report links use shareable tokens to identify reports.

## 6. Database Design

Supabase PostgreSQL provides persistent storage.

### Main Tables

**analyses**
- Stores workload information.
- Stores calculated results and analysis metadata.
- Supports retrieval of previously saved analyses.
- Supports public report sharing.

**leads**
- Stores submitted lead information.
- Maintains relevant analysis references where applicable.

**ai_usage_events**
- Records AI usage reservations.
- Supports daily budget enforcement and per-client rate limiting.

Database permissions and Row Level Security are configured to restrict unauthorized access.

## 7. AI Usage Protection and Cost Control

The Gemini workload extraction endpoint uses a server-side usage guard.

Implemented controls include:

- Daily reserved AI usage budget of $5.
- Maximum of five requests per client per minute.
- SHA-256 hashing of client identifiers before storage.
- Database-side reservation checks using a PostgreSQL function.
- Server-side API credentials.
- Input validation and maximum description length.

The reservation system is designed to limit permitted AI requests. The reserved amount is a budget-control estimate, not a measurement of actual Gemini billing.

The cost calculation engine itself does not depend on an AI-generated monetary estimate.

## 8. Performance and Scalability

The current application is designed as a relatively lightweight full-stack application with server-side API routes and managed PostgreSQL persistence.

To support a hypothetical workload of 10,000 reports per day, the following improvements would be appropriate:

1. **Application scaling:** Run multiple application instances behind a load balancer and configure health checks.
2. **Database optimization:** Add indexes to frequently queried columns, use pagination for dashboard history and optimize report retrieval.
3. **Caching:** Cache frequently accessed pricing catalogue data and other read-heavy information.
4. **Background processing:** Move expensive asynchronous operations to a job queue if report generation becomes resource-intensive.
5. **AI request management:** Apply concurrency limits, request timeouts, retry policies and budget enforcement to external AI calls.
6. **Monitoring:** Track API response times, database query latency, error rates and AI request duration.
7. **Capacity testing:** Conduct load tests to identify application and database bottlenecks before increasing production traffic.

These are proposed scaling improvements, not claims that the current deployment has already been load-tested at 10,000 reports per day.

## 9. Security Considerations

- Gemini API credentials remain server-side.
- Supabase service-role credentials are not exposed to browser code.
- User inputs are validated using Zod.
- AI requests are subject to server-side usage controls.
- Public reports use shareable tokens.
- Environment files are excluded from Git version control.
- Database permissions and access policies restrict unauthorized operations.

## 10. Testing and CI/CD

Vitest is used for automated unit testing of core application logic, including cost calculations and optimization functionality.

GitHub Actions executes the following checks:

1. Dependency installation.
2. TypeScript validation.
3. Automated test execution.
4. Production build.

This helps detect code and integration issues before deployment.

## 11. Current Limitations

- External AI response times can vary.
- Model pricing information requires periodic manual verification and updates.
- The application has not been demonstrated to support 10,000 reports per day through load testing.
- Reserved AI usage costs are not reconciled with actual provider billing.
- Additional end-to-end and performance testing would improve production readiness.

## 12. Conclusion

The application uses a modular architecture that separates user interaction, AI-assisted workload extraction, deterministic cost calculation, optimization logic and persistent storage.

This separation makes the system easier to test, maintain and extend with additional model providers, pricing updates and optimization capabilities.
