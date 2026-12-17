import { z } from "zod";
import { MODEL_CATALOG } from "../pricing/catalog";
import type { WorkloadInput } from "../pricing/types";

export const TASK_TYPES = [
  "chat",
  "classification",
  "summarization",
  "code",
  "rag",
  "agentic",
] as const;

export const QUALITY_LEVELS = ["frontier", "balanced", "budget"] as const;

export const STORAGE_KEY = "llm-cost-optimizer:workloads:v1";
export const MAX_LINES = 10;

const knownModelIds = new Set(MODEL_CATALOG.map((m) => m.id));

export const workloadInputSchema = z.object({
  id: z.string().min(1),
  currentModelId: z
    .string()
    .refine((id) => knownModelIds.has(id), "Unknown model"),
  taskType: z.enum(TASK_TYPES),
  qualityRequirement: z.enum(QUALITY_LEVELS),
  monthlyRequests: z.number().finite().min(0).max(10_000_000_000),
  inputTokensPerRequest: z.number().finite().min(0).max(2_000_000),
  outputTokensPerRequest: z.number().finite().min(0).max(1_000_000),
  cacheEligible: z.boolean(),
  batchEligible: z.boolean(),
});

export const workloadListSchema = z
  .array(workloadInputSchema)
  .min(1)
  .max(MAX_LINES);

export function createEmptyLine(): WorkloadInput {
  return {
    id: crypto.randomUUID(),
    currentModelId: "openai/gpt-6.2-sol",
    taskType: "chat",
    qualityRequirement: "balanced",
    monthlyRequests: 0,
    inputTokensPerRequest: 0,
    outputTokensPerRequest: 0,
    cacheEligible: false,
    batchEligible: false,
  };
}

/** Reads saved lines from localStorage. Returns null if missing or invalid. */
export function loadStoredLines(): WorkloadInput[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const result = workloadListSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}