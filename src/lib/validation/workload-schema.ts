
import { z } from "zod";

export const workloadExtractionSchema = z.object({
  taskType: z.enum([
    "chat",
    "classification",
    "summarization",
    "code",
    "rag",
    "agentic",
  ]),

  qualityRequirement: z.enum([
    "frontier",
    "balanced",
    "budget",
  ]),

  monthlyRequests: z.number()
    .int()
    .min(0)
    .max(1_000_000_000)
    .nullable(),

  inputTokensPerRequest: z.number()
    .int()
    .min(0)
    .max(10_000_000)
    .nullable(),

  outputTokensPerRequest: z.number()
    .int()
    .min(0)
    .max(10_000_000)
    .nullable(),
});

export type ExtractedWorkload = z.infer<
  typeof workloadExtractionSchema
>;
