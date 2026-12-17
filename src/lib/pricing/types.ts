export type Provider =
  | "openai" | "anthropic" | "google"
  | "mistral" | "deepseek" | "open-weight";

export type QualityRequirement = "frontier" | "balanced" | "budget";

export type ModelClass = "flagship" | "mid" | "small";

export type TaskType =
  | "chat" | "classification" | "summarization"
  | "code" | "rag" | "agentic";

export interface ModelPricing {
  id: string;
  name: string;
  provider: Provider;
  tier: ModelClass;

  inputPricePerMillion: number;
  outputPricePerMillion: number;

  /** null = provider offers no prompt caching for this model */
  cachedInputPricePerMillion: number | null;
  /** price to write the cache; equals input price when there is no premium */
  cacheWritePricePerMillion: number | null;
  /** fraction off, e.g. 0.5; null = no batch pricing */
  batchDiscount: number | null;

  /** coarse placeholder; per-task quality comes with MODEL_TIERS.md */
  qualityTier: QualityRequirement;

  pricingSource: string;
  lastVerified: string;
  validUntil?: string;
  notes?: string;
}

export interface WorkloadLine {
  id: string;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  monthlyRequests: number;
  inputTokensPerRequest: number;
  outputTokensPerRequest: number;
  cacheEligible: boolean;
  batchEligible: boolean;
}

/** One row of the workload form: a workload line plus the model currently in use. */
export interface WorkloadInput extends WorkloadLine {
  currentModelId: string;
}