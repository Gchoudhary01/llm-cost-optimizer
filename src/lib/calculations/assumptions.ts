import type { TaskType } from "../pricing/types";

/** Every assumption the engine makes. Surfaced to users in the report. */
export const ASSUMPTIONS = {
  /** Share of input tokens that is a reusable prefix, for cache-friendly lines. */
  cachePrefixShare: 0.6,
  /** Share of prefix reads that hit the cache. Misses pay the cache-write price. */
  cacheHitRate: 0.9,
  /** Share of a batch-friendly line that can actually run in batch. */
  batchShare: 1,
  /** Share of requests routed to a small model when routing applies. */
  routingShare: 0.3,
  /** Assumed extra committed-capacity discount, applied last. */
  committedDiscount: 0.2,
} as const;

export const ROUTABLE_TASKS: ReadonlySet<TaskType> = new Set<TaskType>([
  "chat",
  "rag",
  "summarization",
  "agentic",
]);