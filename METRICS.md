# Product Metrics

## 1. North Star Metric

**Weekly Completed Cost Analyses**

This measures the number of workload analyses successfully completed by users each week.

It is the North Star metric because the primary value of LLM Cost Optimizer is helping users understand and compare their expected LLM expenses. Website visits alone do not demonstrate that users received this value.

Since this is a lead-generation and decision-support tool that users may only need occasionally, daily active users are not an appropriate primary success metric.

## 2. Input Metrics

The following three input metrics help explain changes in the North Star metric.

| Metric | Definition | Why It Matters |
|---|---|---|
| Analysis Start Rate | Analysis starts divided by landing-page visits | Measures whether visitors are interested in using the tool. |
| Analysis Completion Rate | Successfully completed analyses divided by analysis starts | Identifies friction, validation failures, and technical problems. |
| Report Share Rate | Shared reports divided by completed analyses | Indicates whether users find results useful enough to share. |

These metrics should be measured over consistent weekly periods.

## 3. Supporting Product Metrics

| Metric | Definition |
|---|---|
| Website Visits | Number of landing-page visits |
| AI Extraction Requests | Requests sent to the AI extraction endpoint |
| Lead Submissions | Successfully submitted lead records |
| Returning Users | Users who return and complete another analysis |
| Analysis-to-Lead Conversion | Lead submissions divided by completed analyses |

## 4. Technical and Reliability Metrics

| Metric | Definition |
|---|---|
| Test Pass Rate | Percentage of automated tests passing |
| Build Success Rate | Percentage of successful production builds |
| API Error Rate | Failed API requests divided by total API requests |
| AI Rate Limit Events | Requests blocked by per-client rate limits |
| AI Budget Rejections | Requests rejected by the daily AI reservation budget |

### Verified Development Status

- Automated tests: 16 passed.
- Test files: 3 passed.
- TypeScript validation: Passed.
- Production build: Passed.
- GitHub Actions CI: Passed.

These are verified development checks, not user adoption or production performance measurements.

## 5. Instrumentation Plan

Application events should be recorded with timestamps and appropriate identifiers.

Proposed events include:

- `analysis_started`
- `analysis_completed`
- `analysis_failed`
- `ai_extraction_requested`
- `report_shared`
- `lead_submitted`

The application can use database records and server-side event logging to measure completed analyses, lead submissions, and AI usage.

For reliable reporting, events should include relevant metadata such as analysis ID, event timestamp, success status, and error category. Sensitive workload descriptions and API secrets should not be included in analytics events.

A weekly report can calculate the North Star metric and its three input metrics.

## 6. Pivot Threshold

An initial validation threshold is:

**If fewer than 20% of users who start an analysis successfully complete it after the first 100 analysis starts, investigate and improve the onboarding flow, workload validation, and analysis reliability before expanding acquisition efforts.**

This is a proposed decision threshold, not an observed result.

If completion is healthy but report sharing and lead submissions remain low, investigate whether the recommendations and reports provide enough value to encourage further engagement.

## 7. Future Measurement Priorities

Future improvements should include:

- Measuring actual AI token consumption and cost per extraction.
- Tracking weekly completed analyses.
- Measuring returning-user behaviour.
- Tracking report-to-lead and report-to-paid conversion.
- Calculating customer acquisition cost.
- Measuring estimated customer savings against actual usage where data is available.

All business performance figures should be reported only after reliable instrumentation and sufficient real usage data are available.