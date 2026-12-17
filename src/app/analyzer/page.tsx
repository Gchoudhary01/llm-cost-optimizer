import { WorkloadFormLoader } from "@/components/workload/workload-form-loader";

export const metadata = {
  title: "Analyze your LLM spend | LLM Cost Optimizer",
};

export default function AnalyzerPage() {
  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">
          Describe your AI API workloads
        </h1>
        <p className="text-muted-foreground">
          Add one line per use case. Your entries are saved in this browser and
          never leave it until you request a report.
        </p>
      </header>
      <WorkloadFormLoader />
    </main>
  );
}