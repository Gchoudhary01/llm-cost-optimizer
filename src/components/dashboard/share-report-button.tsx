
"use client";

import { Button } from "@/components/ui/button";

export function ShareReportButton({
  shareToken,
}: {
  shareToken: string;
}) {
  async function handleShare() {
    const shareUrl = `${window.location.origin}/report/${shareToken}`;

    try {
      await navigator.clipboard.writeText(shareUrl);
      alert("Public report link copied successfully!");
    } catch {
      alert("Unable to copy the link. Please try again.");
    }
  }

  return (
    <Button type="button" onClick={handleShare}>
      Share Report
    </Button>
  );
}
