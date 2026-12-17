import { describe, it, expect } from "vitest";
import { MODEL_CATALOG } from "./catalog";

describe("MODEL_CATALOG", () => {
  it("has unique model ids", () => {
    const ids = MODEL_CATALOG.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("covers all six provider groups", () => {
    const providers = new Set(MODEL_CATALOG.map((m) => m.provider));
    expect(providers).toEqual(
      new Set(["openai", "anthropic", "google", "mistral", "deepseek", "open-weight"])
    );
  });

  it("has positive prices and consistent cache/batch fields", () => {
    for (const m of MODEL_CATALOG) {
      expect(m.inputPricePerMillion).toBeGreaterThan(0);
      expect(m.outputPricePerMillion).toBeGreaterThan(0);
      if (m.cachedInputPricePerMillion !== null) {
        expect(m.cachedInputPricePerMillion).toBeLessThan(m.inputPricePerMillion);
        expect(m.cacheWritePricePerMillion).not.toBeNull();
        expect(m.cacheWritePricePerMillion!).toBeGreaterThanOrEqual(m.inputPricePerMillion);
      }
      if (m.batchDiscount !== null) {
        expect(m.batchDiscount).toBeGreaterThan(0);
        expect(m.batchDiscount).toBeLessThan(1);
      }
    }
  });

  it("has an https source and ISO verification date on every model", () => {
    for (const m of MODEL_CATALOG) {
      expect(m.pricingSource.startsWith("https://")).toBe(true);
      expect(m.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});