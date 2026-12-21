# LLM Cost Optimizer

An intelligent workload-based cost analysis tool that helps developers and engineering teams estimate, compare, and optimize monthly Large Language Model (LLM) API expenses.

**Live application:** https://llm-cost-optimizer-k5m6.onrender.com  
**GitHub repository:** https://github.com/Gchoudhary01/llm-cost-optimizer

## Features

- **AI workload extraction:** Convert natural-language workload descriptions into structured workload information using Google Gemini.
- **Manual workload input:** Enter workload details without using AI.
- **Multi-provider pricing comparison:** Compare estimated costs across supported LLM models.
- **Optimization recommendations:** Identify potential savings through model selection and other optimization strategies.
- **Cost analysis:** Calculate estimated monthly input and output token costs.
- **Analysis history:** Save and access previous analyses through Supabase.
- **Public reports:** Share analysis results through public report links.
- **Lead capture:** Store potential customer enquiries.
- **AI usage protection:** Server-side usage reservations, daily budget limits and request rate limiting.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Backend | Next.js API Routes |
| Database | Supabase |
| AI integration | Google Gemini |
| Validation | Zod |
| Testing | Vitest |
| CI/CD | GitHub Actions |
| Deployment | Render |

## Screenshots

Add actual screenshots of the application in `docs/screenshots/`.

| Application | Screenshot |
|---|---|
| Landing page | `docs/screenshots/landing-page.png` |
| Workload analyzer | `docs/screenshots/analyzer.png` |
| Cost comparison and recommendations | `docs/screenshots/cost-analysis.png` |
| Dashboard | `docs/screenshots/dashboard.png` |

The demonstration should cover workload entry, extraction or manual input, cost analysis, optimization recommendations and saved reports.

## Local Setup

### Prerequisites

- Node.js 22 or compatible version
- npm
- Supabase project
- Google Gemini API key

### Installation

Clone the repository:

```bash
git clone https://github.com/Gchoudhary01/llm-cost-optimizer.git
cd llm-cost-optimizer
```

Install dependencies:

```bash
npm install
```

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
GEMINI_API_KEY=your_gemini_api_key
```

Never commit actual API keys or service-role credentials.

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000.

### Available Commands

```bash
npm run dev
npm run build
npm start
npm test
npx tsc --noEmit
```

## Deployment

The application is deployed as a Next.js web service on Render.

- **Production URL:** https://llm-cost-optimizer-k5m6.onrender.com
- **Build command:** `npm ci && npm run build`
- **Start command:** `npm start`
- **Runtime:** Node.js 22

Configure the environment variables in the Render dashboard before deployment.

## Engineering Decisions and Trade-offs

1. **Deterministic cost calculations:** AI is used to extract workload information, but cost calculations are handled by application logic. This improves consistency and makes calculations testable.
2. **Manual input alongside AI extraction:** Users can perform analysis without depending on Gemini availability or response time.
3. **Supabase for persistence:** Supabase provides managed PostgreSQL storage and integrates with the Next.js application. The trade-off is dependence on an external database service.
4. **Server-side AI integration:** Gemini credentials and AI requests remain on the server rather than being exposed in browser code. This adds backend complexity but improves credential security.
5. **Render deployment:** Render supports the application's Next.js server and API routes. The free service tier can introduce cold starts and is not intended to guarantee production-grade availability.

## Testing and Quality

The project includes automated unit tests using Vitest.

Previously verified:
- 16 automated tests passed.
- TypeScript compilation passed.
- Production build completed successfully.
- GitHub Actions runs dependency installation, type checking, tests and production build.

See [TESTS.md](TESTS.md) for testing details.

## Project Documentation

- [Architecture](ARCHITECTURE.md)
- [Build Log](BUILD_LOG.md)
- [Retrospective](RETRO.md)
- [Pricing Sources](PRICING_SOURCES.md)
- [Model Tiers](MODEL_TIERS.md)
- [Prompts](PROMPTS.md)
- [Testing](TESTS.md)
- [Go-to-Market Strategy](GTM.md)
- [Unit Economics](UNIT_ECONOMICS.md)
- [Customer Conversations](CUSTOMER_CONVERSATIONS.md)
- [Landing Page Copy](LANDING_COPY.md)
- [Metrics](METRICS.md)

## Project Status

This project was developed as part of a six-day web development internship assignment. It demonstrates full-stack application development, AI integration, cost modelling, database persistence, automated testing and deployment.

