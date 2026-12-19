
import "server-only";

import { createHash } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase/admin";

const DAILY_BUDGET_USD = 5;
const MAX_REQUESTS_PER_MINUTE = 5;

// Conservative temporary reservation per Gemini request.
// We will refine this using actual token usage and model pricing.
const RESERVED_COST_USD = 0.01;

export async function reserveAiUsage(clientIdentifier: string) {
  const clientKeyHash = createHash("sha256")
    .update(clientIdentifier)
    .digest("hex");

  const { data, error } = await supabaseAdmin.rpc(
    "reserve_ai_usage",
    {
      p_client_key_hash: clientKeyHash,
      p_reserved_cost_usd: RESERVED_COST_USD,
      p_daily_budget_usd: DAILY_BUDGET_USD,
      p_max_requests_per_minute: MAX_REQUESTS_PER_MINUTE,
    }
  );

  if (error) {
    console.error("AI usage reservation failed:", error);
    throw new Error("Unable to verify AI usage limits");
  }

  return data as {
    allowed: boolean;
    reason?: string;
    daily_spend_before?: number;
  };
}
