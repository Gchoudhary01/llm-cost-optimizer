
import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/admin";

const leadSchema = z.object({
  email: z.string().email(),
  company: z.string().trim().min(1).max(200),
  role: z.string().trim().min(1).max(100),
  monthlySpendBand: z.string().trim().min(1).max(100),
  consent: z.literal(true),
  analysisId: z.string().uuid(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const validation = leadSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Please provide valid lead information and consent.",
        },
        { status: 400 }
      );
    }

    const lead = validation.data;

    const { data, error } = await supabaseAdmin
      .from("leads")
      .insert({
        email: lead.email,
        company: lead.company,
        role: lead.role,
        monthly_spend_band: lead.monthlySpendBand,
        consent: lead.consent,
        analysis_id: lead.analysisId,
      })
      .select("id, created_at")
      .single();

    if (error) {
      console.error("Lead save error:", error);

      return NextResponse.json(
        {
          success: false,
          error: "Unable to save lead information.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Lead API error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "An unexpected error occurred.",
      },
      { status: 500 }
    );
  }
}
