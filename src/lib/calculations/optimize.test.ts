import { describe, it, expect } from "vitest";
import { MODEL_CATALOG } from "../pricing/catalog";
import type { ModelPricing, WorkloadInput } from "../pricing/types";
import { QUALITY_LEVELS, TASK_TYPES } from "../validation/workload";
import {
  optimizeLine,
  optimizeWorkloads,
  rankAlternatives,
} from "./optimize";

const base: ModelPricing = {
  id: "t/base",
  name: "Base",
  provider: "openai",
  tier: "mid",
  inputPricePerMillion: 1,
  outputPricePerMillion: 4,
  cachedInputPricePerMillion: null,
  cacheWritePricePerMillion: null,
  batchDiscount: null,
  qualityTier: "balanced",
  pricingSource: "https://example.com",
  lastVerified: "2026-12-17",
};
const big: ModelPricing = {
  ...base,
  id: "t/big",
  name: "Big",
  tier: "flagship",
  inputPricePerMillion: 10,
  outputPricePerMillion: 40,
  cachedInputPricePerMillion: 1,
  cacheWritePricePerMillion: 12.5,
  batchDiscount: 0.5,
  qualityTier: "frontier",
};
const mid: ModelPricing = { ...base, id: "t/mid", name: "Mid" };
const small: ModelPricing = {
  ...base,
  id: "t/small",
  name: "Small",
  tier: "small",
  inputPricePerMillion: 0.1,
  outputPricePerMillion: 0.4,
  cachedInputPricePerMillion: 0.01,
  cacheWritePricePerMillion: 0.125,
  batchDiscount: 0.5,
  qualityTier: "budget",
};
const CATALOG = [big, mid, small];

const line: WorkloadInput = {
  id: "l1",
  currentModelId: "t/big",
  taskType: "chat",
  qualityRequirement: "balanced",
  monthlyRequests: 100_000,
  inputTokensPerRequest: 1000,
  outputTokensPerRequest: 500,
  cacheEligible: true,
  batchEligible: true,
};

const stepOf = (r: ReturnType<typeof optimizeLine>, name: string) =>
  r.steps.find((s) => s.lever === name)!;

describe("optimizeLine", () => {
  it("downgrades, then prices caching and batch on the NEW model", () => {
    const r = optimizeLine(line, CATALOG);
    expect(r.baselineCost).toBeCloseTo(3000);
    expect(r.recommendedModelId).toBe("t/mid");
    expect(stepOf(r, "downgrade").savings).toBeCloseTo(2700);
    // The original model supported caching and batch; the replacement does not.
    expect(stepOf(r, "caching").applied).toBe(false);
    expect(stepOf(r, "batch").applied).toBe(false);
    expect(stepOf(r, "routing").savings).toBeCloseTo(86.2065, 3);
    expect(r.finalCost).toBeCloseTo(171.0348, 3);
  });

  it("keeps flagship models for a frontier requirement and stacks levers sequentially", () => {
    const r = optimizeLine({ ...line, qualityRequirement: "frontier" }, CATALOG);
    expect(r.recommendedModelId).toBe("t/big");
    expect(stepOf(r, "downgrade").applied).toBe(false);
    expect(stepOf(r, "caching").savings).toBeCloseTo(471);
    expect(stepOf(r, "batch").savings).toBeCloseTo(1264.5); // 50% of 2529, not of 3000
    expect(stepOf(r, "routing").applied).toBe(false);
    expect(r.finalCost).toBeCloseTo(1011.6, 3);
  });

  it("never upgrades to a more expensive model", () => {
    const r = optimizeLine(
      { ...line, currentModelId: "t/small", qualityRequirement: "frontier" },
      CATALOG
    );
    expect(r.recommendedModelId).toBe("t/small");
    expect(stepOf(r, "downgrade").applied).toBe(false);
  });

  it("skips batch when the line is not batch-friendly", () => {
    const r = optimizeLine(
      { ...line, qualityRequirement: "frontier", batchEligible: false },
      CATALOG
    );
    expect(stepOf(r, "batch").applied).toBe(false);
    expect(stepOf(r, "caching").applied).toBe(true);
  });

  it("throws for a model that is not in the catalogue", () => {
    expect(() =>
      optimizeLine({ ...line, currentModelId: "nope" }, CATALOG)
    ).toThrow("Unknown model");
  });

  it("never double-counts: step savings sum exactly to baseline minus final", () => {
    for (const model of MODEL_CATALOG) {
      for (const taskType of TASK_TYPES) {
        for (const qualityRequirement of QUALITY_LEVELS) {
          for (const cacheEligible of [false, true]) {
            for (const batchEligible of [false, true]) {
              const r = optimizeLine({
                ...line,
                id: "x",
                currentModelId: model.id,
                taskType,
                qualityRequirement,
                cacheEligible,
                batchEligible,
              });
              const sum = r.steps.reduce((a, s) => a + s.savings, 0);
              expect(sum).toBeCloseTo(r.baselineCost - r.finalCost, 6);
              expect(r.finalCost).toBeLessThanOrEqual(r.baselineCost + 1e-9);
              for (const s of r.steps) {
                expect(s.savings).toBeGreaterThanOrEqual(0);
                expect(s.after).toBeLessThanOrEqual(s.before + 1e-9);
              }
            }
          }
        }
      }
    }
  });
});

describe("rankAlternatives", () => {
  it("returns only qualifying models, cheapest first", () => {
    const alts = rankAlternatives(line, CATALOG);
    expect(alts.map((a) => a.modelId)).toEqual(["t/mid", "t/big"]);
    expect(alts[0].savingsVsCurrent).toBeCloseTo(2700);
  });
});

describe("optimizeWorkloads", () => {
  it("totals lines and annualises savings", () => {
    const l2 = { ...line, id: "l2", qualityRequirement: "frontier" as const };
    const p = optimizeWorkloads([line, l2], CATALOG);
    expect(p.baselineTotal).toBeCloseTo(6000);
    expect(p.finalTotal).toBeCloseTo(171.0348 + 1011.6, 3);
    expect(p.annualSavings).toBeCloseTo(p.monthlySavings * 12, 6);
  });
});