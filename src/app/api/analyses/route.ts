
import { NextResponse } from "next/server";
import { optimizeWorkloads } from "@/lib/calculations/optimize";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { workloadListSchema } from "@/lib/validation/workload";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const validation = workloadListSchema.safeParse(body.workloads);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid workload data.",
          details: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const workloads = validation.data;

    const results = optimizeWorkloads(workloads);

    const shareToken = crypto.randomUUID();

    const expiresAt = new Date(
      Date.now() + 30 * 24 * 60 * 60 * 1000
    ).toISOString();

    const { data, error } = await supabaseAdmin
      .from("analyses")
      .insert({
        share_token: shareToken,
        workload: workloads,
        results,
        pricing_version: "catalog-v1",
        expires_at: expiresAt,
      })
      .select("id, share_token, created_at, expires_at")
      .single();

    if (error) {
      console.error("Analysis save error:", error);

      return NextResponse.json(
        {
          success: false,
          error: "Unable to save analysis.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Analysis API error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "An unexpected error occurred.",
      },
      { status: 500 }
    );
  }
}
