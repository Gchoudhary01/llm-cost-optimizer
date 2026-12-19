"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { calculateMonthlyCost } from "@/lib/calculations/cost-engine";
import { optimizeWorkloads } from "@/lib/calculations/optimize";
import { MODEL_CATALOG } from "@/lib/pricing/catalog";
import type { ModelPricing, Provider, WorkloadInput } from "@/lib/pricing/types";
import {
  MAX_LINES,
  STORAGE_KEY,
  createEmptyLine,
  loadStoredLines,
} from "@/lib/validation/workload";

const PROVIDER_ORDER: Provider[] = [
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "open-weight",
];

const PROVIDER_LABELS: Record<Provider, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google Gemini",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  "open-weight": "Open-weight (hosted on Together AI)",
};

const TASK_OPTIONS = [
  { value: "chat", label: "Chat" },
  { value: "classification", label: "Classification / extraction" },
  { value: "summarization", label: "Summarisation" },
  { value: "code", label: "Code generation" },
  { value: "rag", label: "RAG / Q&A" },
  { value: "agentic", label: "Agentic / multi-step" },
] as const;

const QUALITY_OPTIONS = [
  { value: "frontier", label: "Must stay frontier" },
  { value: "balanced", label: "Good enough is fine" },
  { value: "budget", label: "Cheapest that works" },
] as const;

const selectClass =
  "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function toNumber(value: string): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function modelLabel(m: ModelPricing): string {
  return `${m.name} ($${m.inputPricePerMillion} in / $${m.outputPricePerMillion} out per 1M)`;
}

function lineCost(line: WorkloadInput): number | null {
  const model = MODEL_CATALOG.find((m) => m.id === line.currentModelId);
  if (!model) return null;
  try {
    return calculateMonthlyCost(line, model);
  } catch {
    return null;
  }
}

function isComplete(line: WorkloadInput): boolean {
  return (
    line.monthlyRequests > 0 &&
    (line.inputTokensPerRequest > 0 || line.outputTokensPerRequest > 0)
  );
}

export function WorkloadForm() {
  const [lines, setLines] = useState<WorkloadInput[]>(
    () => loadStoredLines() ?? [createEmptyLine()]
  );

  const [description, setDescription] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionError, setExtractionError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  async function handleAiExtraction() {
    if (!description.trim()) {
      setExtractionError("Please describe your AI workload first.");
      return;
    }

    setIsExtracting(true);
    setExtractionError("");

    try {
      const response = await fetch("/api/workload/extract", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ description }),
      });

      const result = await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.error || "AI extraction failed.");
      }

      const data = result.data;

      update(lines[0].id, {
        taskType: data.taskType,
        qualityRequirement: data.qualityRequirement,
        monthlyRequests: data.monthlyRequests ?? 0,
        inputTokensPerRequest: data.inputTokensPerRequest ?? 0,
        outputTokensPerRequest: data.outputTokensPerRequest ?? 0,
      });

    } catch (error) {
      setExtractionError(
        error instanceof Error
          ? error.message
          : "Unable to extract workload."
      );
    } finally {
      setIsExtracting(false);
    }
  }
  
  async function handleSaveAnalysis() {
  if (completeLines.length === 0) {
    setSaveMessage("Please complete at least one workload.");
    return;
  }

  setIsSaving(true);
  setSaveMessage("");

  try {
    const response = await fetch("/api/analyses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        workloads: completeLines,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.error || "Unable to save analysis.");
    }
    window.location.href = `/dashboard?id=${result.data.id}`;
    setSaveMessage("Analysis saved successfully.");

  } catch (error) {
    setSaveMessage(
      error instanceof Error
        ? error.message
        : "Something went wrong."
    );
  } finally {
    setIsSaving(false);
  }
}

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* storage unavailable (private mode or full): the form still works */
    }
  }, [lines]);

  function update(id: string, patch: Partial<WorkloadInput>) {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }

  function addLine() {
    setLines((prev) =>
      prev.length >= MAX_LINES ? prev : [...prev, createEmptyLine()]
    );
  }

  function removeLine(id: string) {
    setLines((prev) =>
      prev.length === 1 ? prev : prev.filter((l) => l.id !== id)
    );
  }

  function reset() {
    setLines([createEmptyLine()]);
  }

  const total = lines.reduce((sum, l) => sum + (lineCost(l) ?? 0), 0);

  const completeLines = lines.filter(isComplete);

  const optimization = completeLines.length > 0
    ? optimizeWorkloads(completeLines)
    : null;

  const leverBreakdown = optimization
  ? (
      ["downgrade", "caching", "batch", "routing", "committed"] as const
    ).map((lever) => ({
      lever,
      savings: optimization.lines.reduce(
        (total, line) =>
          total +
          (line.steps.find((step) => step.lever === lever)?.savings ?? 0),
        0
      ),
    }))
  : [];

  return (
  <div className="space-y-6">
    <Card>
      <CardHeader>
        <CardTitle>Describe your workload with AI</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <textarea
          className="min-h-28 w-full rounded-lg border border-input bg-background p-3 text-sm"
          placeholder="Describe your monthly AI usage..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={8000}
        />

        <Button
          type="button"
          onClick={handleAiExtraction}
          disabled={isExtracting || !description.trim()}
        >
          {isExtracting ? "Analyzing..." : "Extract workload with AI"}
        </Button>

        {extractionError && (
          <p className="text-sm text-destructive" role="alert">
            {extractionError}
          </p>
        )}

        <p className="text-xs text-muted-foreground">
          You can also enter or edit workload details manually below.
        </p>
      </CardContent>
    </Card>
      {lines.map((line, index) => {
        const cost = lineCost(line);
        const complete = isComplete(line);
        const f = (name: string) => `${name}-${line.id}`;

        return (
          <Card key={line.id}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Workload {index + 1}</CardTitle>
              {lines.length > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => removeLine(line.id)}
                  aria-label={`Remove workload ${index + 1}`}
                >
                  Remove
                </Button>
              )}
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor={f("model")}>Model you use today</Label>
                <select
                  id={f("model")}
                  className={selectClass}
                  value={line.currentModelId}
                  onChange={(e) =>
                    update(line.id, { currentModelId: e.target.value })
                  }
                >
                  {PROVIDER_ORDER.map((provider) => (
                    <optgroup key={provider} label={PROVIDER_LABELS[provider]}>
                      {MODEL_CATALOG.filter((m) => m.provider === provider).map(
                        (m) => (
                          <option key={m.id} value={m.id}>
                            {modelLabel(m)}
                          </option>
                        )
                      )}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor={f("requests")}>Requests per month</Label>
                  <Input
                    id={f("requests")}
                    type="number"
                    min={0}
                    inputMode="numeric"
                    placeholder="e.g. 100000"
                    value={line.monthlyRequests === 0 ? "" : line.monthlyRequests}
                    onChange={(e) =>
                      update(line.id, { monthlyRequests: toNumber(e.target.value) })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={f("input")}>Avg input tokens / request</Label>
                  <Input
                    id={f("input")}
                    type="number"
                    min={0}
                    inputMode="numeric"
                    placeholder="e.g. 1000"
                    value={
                      line.inputTokensPerRequest === 0
                        ? ""
                        : line.inputTokensPerRequest
                    }
                    onChange={(e) =>
                      update(line.id, {
                        inputTokensPerRequest: toNumber(e.target.value),
                      })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={f("output")}>Avg output tokens / request</Label>
                  <Input
                    id={f("output")}
                    type="number"
                    min={0}
                    inputMode="numeric"
                    placeholder="e.g. 500"
                    value={
                      line.outputTokensPerRequest === 0
                        ? ""
                        : line.outputTokensPerRequest
                    }
                    onChange={(e) =>
                      update(line.id, {
                        outputTokensPerRequest: toNumber(e.target.value),
                      })
                    }
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor={f("task")}>Task type</Label>
                  <select
                    id={f("task")}
                    className={selectClass}
                    value={line.taskType}
                    onChange={(e) =>
                      update(line.id, {
                        taskType: e.target.value as WorkloadInput["taskType"],
                      })
                    }
                  >
                    {TASK_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={f("quality")}>Quality requirement</Label>
                  <select
                    id={f("quality")}
                    className={selectClass}
                    value={line.qualityRequirement}
                    onChange={(e) =>
                      update(line.id, {
                        qualityRequirement:
                          e.target.value as WorkloadInput["qualityRequirement"],
                      })
                    }
                  >
                    {QUALITY_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={line.cacheEligible}
                    onChange={(e) =>
                      update(line.id, { cacheEligible: e.target.checked })
                    }
                  />
                  Large repeated prompt prefix (cache-friendly)
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={line.batchEligible}
                    onChange={(e) =>
                      update(line.id, { batchEligible: e.target.checked })
                    }
                  />
                  Can wait hours for results (batch-friendly)
                </label>
              </div>

              <p className="text-sm text-muted-foreground" aria-live="polite">
                {complete && cost !== null
                  ? `Estimated current spend: ${money.format(cost)} / month`
                  : "Enter requests and token counts to see this line's monthly cost."}
              </p>
            </CardContent>
          </Card>
        );
      })}

      <div className="flex flex-wrap items-center justify-between gap-3">
  <div className="flex gap-3">
    <Button
      type="button"
      variant="outline"
      onClick={addLine}
      disabled={lines.length >= MAX_LINES}
    >
      Add another workload
    </Button>
    <Button type="button" variant="outline" onClick={reset}>
      Reset
    </Button>
  </div>
  <p className="text-base font-semibold">
    Total current spend: {money.format(total)} / month
  </p>
</div>

{optimization && (
  <Card>
    <CardHeader>
      <CardTitle>Optimization Summary</CardTitle>
    </CardHeader>

    <CardContent className="grid gap-4 sm:grid-cols-2">
      <div>
        <p className="text-sm text-muted-foreground">Current monthly spend</p>
        <p className="text-2xl font-bold">
          {money.format(optimization.baselineTotal)}
        </p>
      </div>

      <div>
        <p className="text-sm text-muted-foreground">Optimized monthly spend</p>
        <p className="text-2xl font-bold">
          {money.format(optimization.finalTotal)}
        </p>
      </div>

      <div>
        <p className="text-sm text-muted-foreground">Monthly savings</p>
        <p className="text-2xl font-bold text-green-600">
          {money.format(optimization.monthlySavings)}
        </p>
      </div>

      <div>
        <p className="text-sm text-muted-foreground">Projected annual savings</p>
        <p className="text-2xl font-bold text-green-600">
          {money.format(optimization.annualSavings)}
        </p>
      </div>
    </CardContent>
    <CardContent className="space-y-4">
      <h3 className="font-semibold">Savings by optimization lever</h3>

      {leverBreakdown.map((item) => (
        <div
          key={item.lever}
          className="flex items-center justify-between gap-4 border-b pb-3"
        >
          <span className="text-sm capitalize">
            {item.lever === "committed"
              ? "Committed-capacity discount"
              : item.lever === "downgrade"
                ? "Model downgrade"
                : item.lever === "caching"
                  ? "Prompt caching"
                  : item.lever === "batch"
                    ? "Batch processing"
                    : "Model routing"}
          </span>

          <span className="font-semibold tabular-nums">
            {money.format(item.savings)}
          </span>
        </div>
      ))}
    </CardContent>
      <div className="space-y-2">
      <Button
        type="button"
        onClick={handleSaveAnalysis}
        disabled={isSaving || !optimization}
      >
        {isSaving ? "Saving..." : "Save Analysis"}
      </Button>

      {saveMessage && (
        <p className="text-sm" role="status">
          {saveMessage}
        </p>
      )}
      </div>
  </Card>
)}
    </div>
  );
}