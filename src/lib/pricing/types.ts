
export type Provider =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "open-weight";

export type QualityRequirement =
  | "frontier"
  | "balanced"
  | "budget";

export type TaskType =
  | "chat"
  | "classification"
  | "summarization"
  | "code"
  | "rag"
  | "agentic";

export interface ModelPricing {
  id: string;
  name: string;
  provider: Provider;

  inputPricePerMillion: number;
  outputPricePerMillion: number;

  qualityTier: QualityRequirement;

  supportsCaching: boolean;
  supportsBatch: boolean;

  pricingSource: string;
  lastVerified: string;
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
