import type { ModelClass, QualityRequirement, TaskType } from "./types";

export const CLASS_RANK: Record<ModelClass, number> = {
  small: 0,
  mid: 1,
  flagship: 2,
};

/**
 * PLACEHOLDER POLICY: the cheapest model class allowed for each task and
 * quality level. To be justified with benchmarks in MODEL_TIERS.md.
 */
const MIN_CLASS: Record<QualityRequirement, Record<TaskType, ModelClass>> = {
  frontier: {
    chat: "flagship",
    classification: "flagship",
    summarization: "flagship",
    code: "flagship",
    rag: "flagship",
    agentic: "flagship",
  },
  balanced: {
    chat: "mid",
    classification: "small",
    summarization: "mid",
    code: "mid",
    rag: "mid",
    agentic: "mid",
  },
  budget: {
    chat: "small",
    classification: "small",
    summarization: "small",
    code: "mid",
    rag: "small",
    agentic: "mid",
  },
};

export function minimumClass(
  task: TaskType,
  quality: QualityRequirement
): ModelClass {
  return MIN_CLASS[quality][task];
}