import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function GET(req: NextRequest) {
  const organizationId = req.nextUrl.searchParams.get("organizationId")?.trim();
  if (!organizationId) {
    return NextResponse.json({ error: "organizationId is required" }, { status: 400 });
  }

  const supabase = getSupabase();
  const { data: runData, error: runErr } = await supabase
    .from("factory_operation_runs")
    .select("po_order_qty, stages_json, updated_at")
    .eq("organization_id", organizationId)
    .maybeSingle();

  if (runErr) {
    return NextResponse.json({ error: runErr.message }, { status: 500 });
  }

  const { data: scans, error: scanErr } = await supabase
    .from("factory_barcode_scans")
    .select("scan_time, barcode, stage_name, line_code, operator_code, child_part, telemetry_note")
    .eq("organization_id", organizationId)
    .order("created_at", { ascending: false })
    .limit(25);

  if (scanErr) {
    return NextResponse.json({ error: scanErr.message }, { status: 500 });
  }

  return NextResponse.json({
    poOrderQty: runData?.po_order_qty ?? null,
    stages: runData?.stages_json ?? null,
    scans: scans ?? []
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const organizationId = String(body?.organizationId || "").trim();
  if (!organizationId) {
    return NextResponse.json({ error: "organizationId is required" }, { status: 400 });
  }

  const supabase = getSupabase();

  if (Array.isArray(body?.stages) || typeof body?.poOrderQty === "number") {
    const { error: upsertErr } = await supabase
      .from("factory_operation_runs")
      .upsert(
        {
          organization_id: organizationId,
          po_order_qty: Number(body.poOrderQty) || 1000,
          stages_json: body.stages,
          updated_at: new Date().toISOString()
        },
        { onConflict: "organization_id" }
      );

    if (upsertErr) {
      return NextResponse.json({ error: upsertErr.message }, { status: 500 });
    }
  }

  if (body?.scan) {
    const { error: insertErr } = await supabase.from("factory_barcode_scans").insert({
      organization_id: organizationId,
      scan_time: String(body.scan.time || ""),
      barcode: String(body.scan.code || ""),
      stage_name: String(body.scan.stage || ""),
      line_code: String(body.scan.line || ""),
      operator_code: String(body.scan.operator || ""),
      child_part: String(body.scan.part || ""),
      telemetry_note: String(body.scan.note || "")
    });

    if (insertErr) {
      return NextResponse.json({ error: insertErr.message }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true });
}
