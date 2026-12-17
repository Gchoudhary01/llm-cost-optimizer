import { MODEL_CATALOG } from "../pricing/catalog";
import { CLASS_RANK, minimumClass } from "../pricing/tiers";
import type { ModelPricing, WorkloadInput } from "../pricing/types";
import { ASSUMPTIONS, ROUTABLE_TASKS } from "./assumptions";
import { calculateMonthlyCost } from "./cost-engine";

export type LeverName =
  | "downgrade"
  | "caching"
  | "batch"
  | "routing"
  | "committed";

export interface LeverStep {
  lever: LeverName;
  applied: boolean;
  before: number;
  after: number;
  savings: number;
  explanation: string;
}

export interface Alternative {
  modelId: string;
  name: string;
  tier: ModelPricing["tier"];
  monthlyCost: number;
  savingsVsCurrent: number;
  tradeoff: string;
}

export interface LineOptimization {
  lineId: string;
  currentModelId: string;
  recommendedModelId: string;
  baselineCost: number;
  finalCost: number;
  totalSavings: number;
  steps: LeverStep[];
  alternatives: Alternative[];
}

export interface PortfolioResult {
  lines: LineOptimization[];
  baselineTotal: number;
  finalTotal: number;
  monthlySavings: number;
  annualSavings: number;
}

const TRADEOFFS: Record<ModelPricing["tier"], string> = {
  flagship: "Frontier-class quality at the highest price.",
  mid: "Balanced quality and cost; may lag on the hardest tasks.",
  small: "Cheapest and fastest; weaker on complex reasoning.",
};

const pct = (x: number) => `${Math.round(x * 100)}%`;
const usd = (x: number) => `$${x.toFixed(2)}`;

export function findModel(
  id: string,
  catalog: ModelPricing[] = MODEL_CATALOG
): ModelPricing {
  const model = catalog.find((m) => m.id === id);
  if (!model) throw new Error(`Unknown model: ${id}`);
  return model;
}

/** Models whose class is high enough for this task and quality requirement. */
export function allowedModels(
  line: WorkloadInput,
  catalog: ModelPricing[] = MODEL_CATALOG
): ModelPricing[] {
  const min = CLASS_RANK[minimumClass(line.taskType, line.qualityRequirement)];
  return catalog.filter((m) => CLASS_RANK[m.tier] >= min);
}

/** Net monthly saving from prompt caching on this model (never negative). */
export function cachingSavings(
  line: WorkloadInput,
  model: ModelPricing
): number {
  if (
    !line.cacheEligible ||
    model.cachedInputPricePerMillion === null ||
    model.cacheWritePricePerMillion === null
  ) {
    return 0;
  }
  const prefix = line.inputTokensPerRequest * ASSUMPTIONS.cachePrefixShare;
  const reads = prefix * ASSUMPTIONS.cacheHitRate;
  const writes = prefix * (1 - ASSUMPTIONS.cacheHitRate);
  const perRequest =
    (reads * (model.inputPricePerMillion - model.cachedInputPricePerMillion) -
      writes * (model.cacheWritePricePerMillion - model.inputPricePerMillion)) /
    1_000_000;
  return Math.max(0, perRequest * line.monthlyRequests);
}

/** Cost on a model after caching and batch (the levers that precede routing). */
function leveredCost(line: WorkloadInput, model: ModelPricing): number {
  const base = calculateMonthlyCost(line, model);
  const afterCache = base - Math.min(cachingSavings(line, model), base);
  const discount =
    line.batchEligible && model.batchDiscount !== null
      ? model.batchDiscount * ASSUMPTIONS.batchShare
      : 0;
  return afterCache * (1 - discount);
}

function pickDowngrade(
  line: WorkloadInput,
  current: ModelPricing,
  catalog: ModelPricing[]
): { model: ModelPricing; cost: number } {
  let best = current;
  let bestCost = calculateMonthlyCost(line, current);
  for (const m of allowedModels(line, catalog)) {
    const cost = calculateMonthlyCost(line, m);
    if (cost < bestCost - 1e-9) {
      best = m;
      bestCost = cost;
    }
  }
  return { model: best, cost: bestCost };
}

function routingTarget(
  line: WorkloadInput,
  model: ModelPricing,
  catalog: ModelPricing[]
): ModelPricing | null {
  if (line.qualityRequirement === "frontier") return null;
  if (!ROUTABLE_TASKS.has(line.taskType)) return null;
  let best: ModelPricing | null = null;
  let bestCost = leveredCost(line, model);
  for (const m of catalog) {
    if (CLASS_RANK[m.tier] >= CLASS_RANK[model.tier]) continue;
    const cost = leveredCost(line, m);
    if (cost < bestCost - 1e-9) {
      best = m;
      bestCost = cost;
    }
  }
  return best;
}

/** The cheapest models that satisfy the requirement, at standard prices. */
export function rankAlternatives(
  line: WorkloadInput,
  catalog: ModelPricing[] = MODEL_CATALOG,
  limit = 3
): Alternative[] {
  const baseline = calculateMonthlyCost(
    line,
    findModel(line.currentModelId, catalog)
  );
  return allowedModels(line, catalog)
    .map((m) => ({ m, cost: calculateMonthlyCost(line, m) }))
    .sort((a, b) => a.cost - b.cost)
    .slice(0, limit)
    .map(({ m, cost }) => ({
      modelId: m.id,
      name: m.name,
      tier: m.tier,
      monthlyCost: cost,
      savingsVsCurrent: baseline - cost,
      tradeoff: TRADEOFFS[m.tier],
    }));
}

export function optimizeLine(
  line: WorkloadInput,
  catalog: ModelPricing[] = MODEL_CATALOG
): LineOptimization {
  const current = findModel(line.currentModelId, catalog);
  const baseline = calculateMonthlyCost(line, current);
  const steps: LeverStep[] = [];
  let running = baseline;

  // Every lever saves a share of what is LEFT, so savings can never overlap.
  const record = (
    lever: LeverName,
    savings: number,
    appliedText: string,
    skippedText: string
  ) => {
    const s = Math.min(Math.max(savings, 0), running);
    steps.push({
      lever,
      applied: s > 0,
      before: running,
      after: running - s,
      savings: s,
      explanation: s > 0 ? appliedText : skippedText,
    });
    running -= s;
  };

  // 1. Downgrade
  const { model, cost: downgradedCost } = pickDowngrade(line, current, catalog);
  record(
    "downgrade",
    baseline - downgradedCost,
    `Switch from ${current.name} to ${model.name}: the cheapest model that still meets "${line.qualityRequirement}" quality for ${line.taskType} (${usd(baseline)} to ${usd(downgradedCost)}).`,
    `No cheaper model meets the "${line.qualityRequirement}" requirement for ${line.taskType}, so ${current.name} stays.`
  );

  // 2. Caching, priced on the model we are actually recommending
  record(
    "caching",
    cachingSavings(line, model),
    `Cache the repeated prompt prefix on ${model.name}. Assumes ${pct(ASSUMPTIONS.cachePrefixShare)} of input is a reused prefix with a ${pct(ASSUMPTIONS.cacheHitRate)} hit rate, net of cache-write cost.`,
    !line.cacheEligible
      ? "Not marked cache-friendly."
      : model.cachedInputPricePerMillion === null
        ? `${model.name} has no prompt caching.`
        : "Cache-write cost outweighs read savings."
  );

  // 3. Batch, on the cost remaining after caching
  const batchRate =
    line.batchEligible && model.batchDiscount !== null
      ? model.batchDiscount * ASSUMPTIONS.batchShare
      : 0;
  record(
    "batch",
    running * batchRate,
    `Run on ${model.name}'s batch API at ${pct(model.batchDiscount ?? 0)} off.`,
    !line.batchEligible
      ? "Not marked batch-friendly."
      : `${model.name} has no batch discount.`
  );

  // 4. Routing a share of simple requests to a smaller model
  const target = routingTarget(line, model, catalog);
  const routingSavings = target
    ? ASSUMPTIONS.routingShare *
      Math.max(0, leveredCost(line, model) - leveredCost(line, target))
    : 0;
  record(
    "routing",
    routingSavings,
    `Route ${pct(ASSUMPTIONS.routingShare)} of simple requests to ${target?.name ?? ""}.`,
    line.qualityRequirement === "frontier"
      ? "Routing is skipped when the quality requirement is frontier."
      : !ROUTABLE_TASKS.has(line.taskType)
        ? `Routing is not applied to ${line.taskType} workloads.`
        : "No smaller model is cheaper on this workload."
  );

  // 5. Committed-capacity discount, always last
  record(
    "committed",
    running * ASSUMPTIONS.committedDiscount,
    `Apply the assumed ${pct(ASSUMPTIONS.committedDiscount)} committed-capacity discount to the remaining spend.`,
    "Nothing left to discount."
  );

  return {
    lineId: line.id,
    currentModelId: current.id,
    recommendedModelId: model.id,
    baselineCost: baseline,
    finalCost: running,
    totalSavings: baseline - running,
    steps,
    alternatives: rankAlternatives(line, catalog),
  };
}

export function optimizeWorkloads(
  lines: WorkloadInput[],
  catalog: ModelPricing[] = MODEL_CATALOG
): PortfolioResult {
  const results = lines.map((l) => optimizeLine(l, catalog));
  const baselineTotal = results.reduce((s, r) => s + r.baselineCost, 0);
  const finalTotal = results.reduce((s, r) => s + r.finalCost, 0);
  const monthlySavings = baselineTotal - finalTotal;
  return {
    lines: results,
    baselineTotal,
    finalTotal,
    monthlySavings,
    annualSavings: monthlySavings * 12,
  };
}