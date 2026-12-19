import { LeadCaptureForm } from "@/components/dashboard/lead-capture-form";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { notFound } from "next/navigation";

export const instant = false;

type ReportPageProps = {
  params: Promise<{ token: string }>;
};

export default async function PublicReportPage({
  params,
}: ReportPageProps) {
  const { token } = await params;

  const { data: analysis, error } = await supabaseAdmin
    .from("analyses")
    .select("id, workload, results, created_at, expires_at")
    .eq("share_token", token)
    .single();

  if (error || !analysis) {
    notFound();
  }

  if (new Date(analysis.expires_at) < new Date()) {
    notFound();
  }

  const results = analysis.results as {
    baselineTotal: number;
    finalTotal: number;
    monthlySavings: number;
    annualSavings: number;
    lines: Array<{
      lineId: string;
      currentModelId: string;
      recommendedModelId: string;
      totalSavings: number;
      steps: Array<{
        lever: string;
        applied: boolean;
        savings: number;
        explanation: string;
      }>;
    }>;
  };

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(value);

  const savingsPercentage =
    results.baselineTotal > 0
      ? (results.monthlySavings / results.baselineTotal) * 100
      : 0;

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <header>
        <h1 className="text-3xl font-bold">
          Shared LLM Cost Optimization Report
        </h1>
        <p className="text-muted-foreground">
          Public view of an AI workload optimization analysis.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Current Spend</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {formatCurrency(results.baselineTotal)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Optimized Spend</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {formatCurrency(results.finalTotal)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Savings</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold text-green-600">
            {formatCurrency(results.monthlySavings)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Annual Savings</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold text-green-600">
            {formatCurrency(results.annualSavings)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Savings Percentage</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold text-green-600">
            {savingsPercentage.toFixed(2)}%
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Model Recommendations</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {results.lines.map((line) => (
            <div key={line.lineId} className="rounded-lg border p-4 space-y-3">
              <p>
                Current model: <strong>{line.currentModelId}</strong>
              </p>
              <p>
                Recommended model:{" "}
                <strong>{line.recommendedModelId}</strong>
              </p>
              <p>
                Estimated savings:{" "}
                <strong>{formatCurrency(line.totalSavings)}</strong>
              </p>

              {line.steps
                .filter((step) => step.applied)
                .map((step, index) => (
                  <div
                    key={`${step.lever}-${index}`}
                    className="rounded-md bg-muted p-3 text-sm"
                  >
                    <p className="font-medium capitalize">
                      {step.lever}
                    </p>
                    <p className="text-muted-foreground">
                      {step.explanation}
                    </p>
                    <p className="mt-1 font-medium">
                      Savings: {formatCurrency(step.savings)}
                    </p>
                  </div>
                ))}
            </div>
          ))}
        </CardContent>
      </Card>

        <Card>
            <CardHeader>
                <CardTitle>Get Help Optimizing Your AI Costs</CardTitle>
                <p className="text-sm text-muted-foreground">
                Share your contact information if you would like to discuss
                your LLM cost optimization requirements.
                </p>
            </CardHeader>

            <CardContent>
                <LeadCaptureForm analysisId={analysis.id} />
            </CardContent>
        </Card>

      <p className="text-center text-sm text-muted-foreground">
        This report is shared using a private report link.
      </p>
    </main>
  );
}
