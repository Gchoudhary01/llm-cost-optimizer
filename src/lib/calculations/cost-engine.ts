
import type {
  ModelPricing,
  WorkloadLine,
} from "@/lib/pricing/types";

export function calculateMonthlyCost(
  workload: WorkloadLine,
  model: ModelPricing
): number {
  const values = [
    workload.monthlyRequests,
    workload.inputTokensPerRequest,
    workload.outputTokensPerRequest,
    model.inputPricePerMillion,
    model.outputPricePerMillion,
  ];

  if (
    !values.every(
      (value) => Number.isFinite(value) && value >= 0
    )
  ) {
    throw new Error("Invalid cost calculation input");
  }

  const inputCost =
    (workload.monthlyRequests *
      workload.inputTokensPerRequest *
      model.inputPricePerMillion) /
    1_000_000;

  const outputCost =
    (workload.monthlyRequests *
      workload.outputTokensPerRequest *
      model.outputPricePerMillion) /
    1_000_000;

  return inputCost + outputCost;
}
