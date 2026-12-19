# Pricing Sources

All prices are USD per 1M tokens, taken from each provider's official pricing page and checked on **2026-12-17**. The source of truth in code is `src/lib/pricing/catalog.ts`; this file documents where each number came from.

## Methodology

- **Tier used:** Standard (synchronous) pricing, short context. Long-context, "fast/priority" and regional-processing surcharges are not modelled.
- **Batch:** modelled as a flat discount on both input and output where the provider documents a batch API.
- **Caching:** modelled using the provider's cached-input (read) price and cache-write price. Cache storage fees (Gemini) are not modelled.
- **Peak pricing:** where a provider has peak and off-peak rates (DeepSeek), the peak (list) rate is used. This is the conservative choice.
- **Promotions:** time-limited prices are flagged with `validUntil` in the catalogue.

## OpenAI
Source: https://developers.openai.com/api/docs/pricing

| Model | Input | Output | Cached input | Cache write (30m) | Batch |
|---|---|---|---|---|---|
| gpt-6.3-astra (flagship) | $8.00 | $40.00 | $0.40 | $10.00 | 50% off |
| gpt-6.2-sol (mid) | $2.00 | $10.00 | $0.10 | $2.50 | 50% off |
| gpt-6-luna (small) | $0.10 | $0.50 | $0.01 | $0.125 | 50% off |

Note: rates above are for requests up to 272K input tokens. Longer requests are billed at higher rates.

## Anthropic
Source: https://platform.claude.com/docs/en/about-claude/pricing

| Model | Input | Output | Cache hit | Cache write (5m) | Batch |
|---|---|---|---|---|---|
| Claude Fable 5.2 (flagship) | $8.00 | $40.00 | $0.20 | $10.00 | 50% off |
| Claude Sonnet 5.5 (mid) | $2.00 | $10.00 | $0.10 | $2.50 | 50% off |
| Claude Haiku 5.5 (small) | $0.10 | $0.50 | $0.01 | $0.125 | 50% off |

Note: Haiku 5.5 prompts over 100K tokens cost $0.50 input / $2.50 output.

## Google Gemini
Source: https://ai.google.dev/gemini-api/docs/pricing

| Model | Input | Output | Cached input | Cache write | Batch |
|---|---|---|---|---|---|
| Gemini 4 Carbon (flagship) | $4.00 | $20.00 | $0.20 | $4.00* | 50% off |
| Gemini 4 Hydrogen (mid) | $1.50 | $7.50 | $0.075 | $1.50* | 50% off |
| Gemini 3.5 Flash-Lite (small) | $0.30 | $2.50 | $0.03 | $0.30 | 50% off |

\* Google schedules cache writes at 1.25x input price from 2027-01-12 (announced 2026-12-11).
Gemini 4 Argon was deprecated on 2026-12-15 and routes to Carbon, so it is not in the catalogue. Flash-Lite cache storage ($1.00 per 1M tokens per hour) is not modelled.

## Mistral
Source: https://docs.mistral.ai/inference/pricing

| Model | Input | Output | Cached input | Batch |
|---|---|---|---|---|
| Mistral Large 4 (flagship) | $0.70 | $2.10 | $0.07 | 50% off |
| Mistral Small 4 (mid) | $0.15 | $0.60 | none | 50% off |
| Ministral 3 (3B) (small) | $0.10 | $0.10 | none | 50% off |

Note: Mistral Medium 3.5 is excluded because it is no longer in the official pricing table.

## DeepSeek
Source: https://api-docs.deepseek.com/quick_start/pricing

| Model | Input (peak) | Output (peak) | Cache hit (peak) | Batch |
|---|---|---|---|---|
| DeepSeek V4 Pro (flagship) | $1.32 | $3.96 | $0.044 | none listed |
| DeepSeek V4.1 Flash (mid) | $0.30 | $1.20 | $0.006 | none listed |

Off-peak rates (all hours except 01:00-04:00 and 06:00-10:00 UTC, Mon-Fri) are exactly 50% of the above. DeepSeek currently lists only two text models, so there is no separate "small" tier.

## Open-weight models (hosted on Together AI)
Source: https://together.ai/pricing (serverless inference)

| Model | Input | Output | Cached input | Batch |
|---|---|---|---|---|
| Kimi K3.1 Pro (flagship) | $2.00 | $10.00 | $0.20 | none assumed |
| Inkling 2 Small (mid) | $0.30 | $1.00 | $0.03 | none assumed |
| MiniMax M3.1 Flash (small) | $0.15 | $0.60 | $0.015 | none assumed |

Qwen3.8 Flash was excluded because Together's pricing page and docs table disagree on its price.

## Verification log

| Check | Status |
|---|---|
| OpenAI, Anthropic, Mistral, DeepSeek, Together prices compared against live pages | Done 2026-12-17 |
| Gemini 4 Carbon and Hydrogen prices compared against live page | Done 2026-12-17 |
| Mistral batch discount (50%) confirmed on live pricing page | Done 2026-12-17 |
| Open-weight licences for Inkling 2 Small and MiniMax M3.1 Flash | Done 2026-12-17 |

## Re-check policy

Provider prices change often (several changed during this project). Each catalogue entry carries a `lastVerified` date, and prices should be re-verified before any production launch.