
import { describe, it, expect } from "vitest";

import { calculateMonthlyCost } from "./cost-engine";

import type {
  ModelPricing,
  WorkloadLine,
} from "../pricing/types";

describe("calculateMonthlyCost", () => {
  const workload: WorkloadLine = {
    id: "test-1",
    taskType: "chat",
    qualityRequirement: "balanced",
    monthlyRequests: 100000,
    inputTokensPerRequest: 1000,
    outputTokensPerRequest: 500,
    cacheEligible: false,
    batchEligible: false,
  };

    const model: ModelPricing = {
    id: "test/model",
    name: "Test Model",
    provider: "openai",
    tier: "mid",
    inputPricePerMillion: 2,
    outputPricePerMillion: 8,
    cachedInputPricePerMillion: null,
    cacheWritePricePerMillion: null,
    batchDiscount: null,
    qualityTier: "balanced",
    pricingSource: "Test fixture",
    lastVerified: "2026-12-17",
  };

  it("calculates monthly input and output costs", () => {
    expect(calculateMonthlyCost(workload, model))
      .toBeCloseTo(600);
  });

  it("returns zero when requests are zero", () => {
    expect(
      calculateMonthlyCost(
        { ...workload, monthlyRequests: 0 },
        model
      )
    ).toBe(0);
  });

  it("rejects negative token counts", () => {
    expect(() =>
      calculateMonthlyCost(
        { ...workload, inputTokensPerRequest: -100 },
        model
      )
    ).toThrow("Invalid cost calculation input");
  });

  it("rejects invalid pricing", () => {
    expect(() =>
      calculateMonthlyCost(workload, {
        ...model,
        inputPricePerMillion: -2,
      })
    ).toThrow("Invalid cost calculation input");
  });
});
