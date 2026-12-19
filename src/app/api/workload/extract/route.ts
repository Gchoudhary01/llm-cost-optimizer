
import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { z } from "zod";
import { extractWorkload } from "@/lib/ai/gemini";
import { reserveAiUsage } from "@/lib/ai/usage-guard";

const requestSchema = z.object({
  description: z.string().trim().min(1).max(8000),
});

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();

    const validation = requestSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Please provide a valid workload description." },
        { status: 400 }
      );
    }

    // Get client IP from the hosting platform's request headers.
    const forwardedFor = request.headers.get("x-forwarded-for");
    const clientIp = forwardedFor?.split(",")[0]?.trim();

    if (!clientIp) {
      return NextResponse.json(
        { error: "Unable to identify client." },
        { status: 400 }
      );
    }

    const usage = await reserveAiUsage(clientIp);

    if (!usage.allowed) {
      if (usage.reason === "rate_limit_exceeded") {
        return NextResponse.json(
          { error: "Too many requests. Please wait one minute." },
          { status: 429 }
        );
      }

      return NextResponse.json(
        { error: "Daily AI usage budget has been reached." },
        { status: 429 }
      );
    }

    const workload = await extractWorkload(
      validation.data.description
    );

    return NextResponse.json({
      success: true,
      data: workload,
    });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid JSON request." },
        { status: 400 }
      );
    }

    if (
      error instanceof Error &&
      error.message === "Gemini API key is not configured"
    ) {
      return NextResponse.json(
        { error: "AI service is not configured." },
        { status: 503 }
      );
    }

    console.error("Workload extraction failed:", error);

    return NextResponse.json(
      { error: "Unable to extract workload. Please try again." },
      { status: 502 }
    );
  }
}
