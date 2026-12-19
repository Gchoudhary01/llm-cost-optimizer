# Model Tiers and Selection Guide

**Last reviewed:** December 18, 2026  
**Pricing reference:** See [PRICING_SOURCES.md](./PRICING_SOURCES.md) for provider pricing and verification dates.

## 1. Purpose

The LLM Cost Optimizer groups models into three quality tiers to help users select an appropriate model for each workload.

The tiers balance three factors:

- **Quality:** Expected ability to complete the task accurately.
- **Cost:** Input and output token pricing.
- **Task complexity:** The reasoning, coding, or instruction-following requirements.

These tiers are product-level recommendations based on model positioning and available provider documentation. They are not independent benchmark rankings. Actual performance should be validated against representative customer workloads.

## 2. Tier Definitions

| Tier | Description | Recommended workloads |
|---|---|---|
| Frontier | Higher-capability models for complex reasoning and demanding tasks. | Advanced coding, complex RAG, multi-step agents, difficult analysis. |
| Balanced | General-purpose models offering a practical quality-to-cost trade-off. | Chat, summarization, routine coding, standard RAG, structured extraction. |
| Budget | Lower-cost models for simple and high-volume workloads. | Classification, basic extraction, routing, short summaries, simple chat. |

### Frontier

Use this tier when correctness, reasoning depth, or task complexity is more important than minimizing token costs.

Typical workloads:
- Complex software development and debugging.
- Multi-step reasoning and planning.
- Long-context document analysis.
- Complex retrieval-augmented generation (RAG).
- Agentic workflows requiring multiple tool calls.

### Balanced

Use this tier for most everyday production workloads where response quality and operating cost both matter.

Typical workloads:
- Customer support chat.
- General question answering.
- Standard code generation.
- Document summarization.
- RAG over moderately complex documents.
- Structured information extraction.

### Budget

Use this tier for predictable, repetitive workloads where a smaller model can meet the required quality threshold.

Typical workloads:
- Text classification.
- Intent detection and routing.
- Basic entity extraction.
- Short summaries.
- Simple content transformations.
- High-volume repetitive requests.

A budget model should not automatically be selected for every task. If its output quality is insufficient, the cost of retries and human correction can outweigh the token savings.

## 3. Model Classification

The following classification follows the `qualityTier` values in the project's `MODEL_CATALOG`.

### Frontier Models

| Provider | Model | Recommended use |
|---|---|---|
| OpenAI | GPT-6.3 Astra | Complex reasoning, coding and agentic workflows. |
| Anthropic | Claude Fable 5.2 | Demanding reasoning and long-horizon agentic work. |
| Google | Gemini 4 Carbon | Complex reasoning and demanding general-purpose tasks. |
| Mistral | Mistral Large 4 | Advanced reasoning, coding and tool use. |
| DeepSeek | DeepSeek V4 Pro | Intended flagship category; verify current API routing before selection. |
| Together AI | Kimi K3.1 Pro | Complex general-purpose workloads through hosted open-weight inference. |

### Balanced Models

| Provider | Model | Recommended use |
|---|---|---|
| OpenAI | GPT-6.2 Sol | Everyday production tasks and coding. |
| Anthropic | Claude Sonnet 5.5 | Coding, analysis, content generation and agent tasks. |
| Google | Gemini 4 Hydrogen | General-purpose tasks and routine reasoning. |
| Mistral | Mistral Small 4 | Everyday chat, extraction and routine coding. |
| DeepSeek | DeepSeek V4.1 Flash | Cost-conscious general-purpose and agent workloads. |
| Together AI | Inkling 2 Small | General-purpose tasks through hosted inference. |

### Budget Models

| Provider | Model | Recommended use |
|---|---|---|
| OpenAI | GPT-6 Luna | High-volume, cost-sensitive workloads. |
| Anthropic | Claude Haiku 5.5 | Classification, extraction and routing. |
| Google | Gemini 3.5 Flash-Lite | Lightweight and repetitive workloads. |
| Mistral | Ministral 3 (3B) | Simple classification and extraction. |
| Together AI | MiniMax M3.1 Flash | High-volume, lower-cost workloads. |
| DeepSeek | No separate budget-tier model | The current catalogue does not contain a third DeepSeek model. |

**Important DeepSeek note:** The provider currently documents `deepseek-flash` as the API model served by DeepSeek V4.1 Flash. Its documentation also describes the routing of V4 Pro requests to V4.1 Flash. Treat the V4 Pro entry as subject to API verification rather than assuming it is an independently selectable model.

## 4. Recommended Models by Workload

The following table provides initial routing recommendations. These are starting points for evaluation, not guaranteed winners.

| Workload | Starting tier | Alternative tier | Selection criteria |
|---|---|---|---|
| Chat | Balanced | Budget | Response quality, latency and conversation complexity. |
| Classification | Budget | Balanced | Accuracy, consistency and output format compliance. |
| Summarization | Balanced | Budget | Summary accuracy, completeness and document length. |
| Code generation | Frontier | Balanced | Functional correctness, debugging ability and complexity. |
| RAG | Balanced | Frontier | Grounded answers, retrieval relevance and citation accuracy. |
| Agentic workflows | Frontier | Balanced | Tool-use reliability, planning and successful task completion. |

### Routing Strategy

1. Identify the workload type.
2. Determine the minimum acceptable quality requirement.
3. Filter models that satisfy the requirement.
4. Compare estimated input and output costs.
5. Consider caching and batch-processing eligibility.
6. Select the lowest-cost suitable model.
7. Escalate to a higher tier when quality checks fail.

This strategy avoids choosing a cheap model solely because it has the lowest token price.

## 5. Benchmark and Evaluation Framework

Model performance changes across tasks and benchmark versions. The project should use recognized evaluations as references and avoid treating unrelated benchmark scores as directly comparable.

| Benchmark | Evaluation focus | Relevant workloads |
|---|---|---|
| SWE-bench Verified | Resolving real-world software engineering issues. | Code generation, debugging and agentic coding. |
| Terminal-Bench | Completing tasks through terminal-based workflows. | Coding agents and tool use. |
| MMLU-Pro | Broad knowledge and reasoning. | Chat and general reasoning. |
| GPQA | Difficult graduate-level scientific questions. | Advanced reasoning and analysis. |
| HumanEval | Functional correctness of generated code. | Code generation. |

### Evaluation Method

For a fair comparison, evaluate candidate models using:

- The same input prompts and workload samples.
- The same output requirements and evaluation criteria.
- Consistent temperature and generation settings where supported.
- Multiple test cases rather than a single example.
- Actual token consumption and measured response latency.

Recommended project metrics:

| Metric | What it measures |
|---|---|
| Task success rate | Percentage of tasks completed correctly. |
| Output validity | Whether the response follows the required schema. |
| Response latency | Time taken to produce a response. |
| Input token cost | Cost of processing the prompt. |
| Output token cost | Cost of generating the response. |
| Cost per successful task | Total cost divided by successfully completed tasks. |

**Benchmark references:**

- [SWE-bench](https://www.swebench.com/)
- [Terminal-Bench](https://www.tbench.ai/)
- [MMLU-Pro](https://arxiv.org/abs/2406.01574)
- [GPQA](https://arxiv.org/abs/2311.12022)
- [HumanEval](https://github.com/openai/human-eval)

No numerical benchmark scores are claimed in this document. Scores should be added only after checking the benchmark version, evaluation methodology, model version and original results.

## 6. Provider Documentation

Use official documentation to verify model capabilities, availability and changes.

| Provider | Official documentation |
|---|---|
| OpenAI | [Models](https://developers.openai.com/api/docs/models) |
| Anthropic | [Models overview](https://platform.claude.com/docs/en/about-claude/models/overview) |
| Google | [Gemini models](https://ai.google.dev/gemini-api/docs/models) |
| Mistral | [Models](https://docs.mistral.ai/getting-started/models/) |
| DeepSeek | [API documentation](https://api-docs.deepseek.com/) |
| Together AI | [Serverless models](https://docs.together.ai/docs/serverless-models) |

## 7. Limitations and Maintenance

- Model capabilities and pricing can change over time.
- A model's assigned tier does not guarantee equal performance across every task.
- Provider-reported benchmarks may use different prompts, datasets and evaluation methods.
- Hosted open-weight models may have different pricing and capabilities from self-hosted deployments.
- Model availability and API identifiers should be verified before production use.
- Open-weight licensing must be checked separately before commercial deployment.

Review this document whenever the model catalogue changes or a provider announces a major model update.

The model catalogue in `src/lib/pricing/catalog.ts` remains the application's source of model names and tier classifications. This document explains the reasoning behind those classifications and how users should interpret them.