# Unit Economics

## 1. Customer Value

LLM Cost Optimizer helps AI engineers, founders, and engineering teams estimate LLM workload costs before selecting a model. It compares model pricing and identifies potential cost-saving opportunities.

The primary customer value is better cost visibility and faster model-selection decisions. For a team spending $1,000 per month on LLM APIs, even a hypothetical 10% reduction would represent $100 in monthly savings. This is an illustrative example, not a measured result or guaranteed saving.

## 2. Revenue Model and Pricing Assumptions

The proposed business model is a monthly SaaS subscription.

| Plan | Proposed monthly price | Target customer |
|---|---:|---|
| Free | $0 | Individual developers evaluating the tool |
| Starter | $49 | Freelancers and small projects |
| Team | $149 | Startups and small engineering teams |
| Business | $399 | Growing teams with higher usage |

These are proposed prices for future experiments. The current application does not yet have verified paying customers or subscription revenue.

## 3. Operating Costs and Gross Margin

Main operating costs include:

- **AI extraction:** Google Gemini API usage. Actual costs depend on token consumption and model pricing.
- **Database:** Supabase PostgreSQL for analyses, leads, and AI usage events.
- **Hosting:** Render for the Next.js application.
- **Maintenance:** Development, monitoring, support, and future integrations.

The application currently uses a $5 daily AI reservation budget, a five-request-per-minute client limit, and a $0.01 reservation per request. These are protective limits, not actual billing measurements.

For planning purposes, assume a paid customer generates $149 in monthly revenue and $25 in monthly variable service costs. This gives an estimated gross margin of:

($149 - $25) / $149 × 100 = **83.2%**

This is a hypothetical target. Actual margins must be calculated using verified infrastructure, API, and support costs.

## 4. Customer Acquisition Cost (CAC)

The following are initial planning estimates per acquired paying customer. They are not measured campaign results.

| Acquisition channel | Estimated CAC |
|---|---:|
| Developer communities and organic content | $30 |
| LinkedIn and X outreach | $80 |
| Direct founder/engineering-team outreach | $120 |
| GitHub and technical content | $20 |

These estimates include an allowance for acquisition effort and operating expenses. They should be validated through actual campaign tracking.

## 5. Conversion Funnel Assumptions

An initial funnel hypothesis is:

- 100 completed reports generated.
- 15 users request or attend a product discussion.
- 5 users become paying customers.

This represents a 15% report-to-call conversion rate and approximately 33% call-to-paid conversion rate. The overall report-to-paid conversion assumption is 5%.

These figures are targets for experimentation, not observed performance.

## 6. Path to $1 Million ARR in 18 Months

ARR means annual recurring revenue. A possible target is 600 paying customers with an average monthly revenue of approximately $139.

600 customers × $139 × 12 = **$1,000,800 ARR**

Reaching this target would require consistent customer acquisition, retention, and expansion of paid accounts over 18 months. It is an ambitious growth scenario, not a forecast based on current traction.

## 7. Metrics and Future Improvements

The next priorities are to record actual AI token usage, reconcile reserved and actual API costs, measure cost per completed analysis, track report-to-paid conversion, and calculate CAC from real acquisition activity.

Once subscription billing is introduced, revenue, churn, customer lifetime value, and gross margin can be measured using actual customer data rather than assumptions.