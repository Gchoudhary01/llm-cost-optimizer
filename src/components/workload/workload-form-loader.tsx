"use client";

import dynamic from "next/dynamic";

const WorkloadForm = dynamic(
  () => import("./workload-form").then((m) => m.WorkloadForm),
  {
    ssr: false,
    loading: () => (
      <p className="text-sm text-muted-foreground">Loading your workloads…</p>
    ),
  }
);

export function WorkloadFormLoader() {
  return <WorkloadForm />;
}