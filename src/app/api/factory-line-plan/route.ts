import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function GET(req: NextRequest) {
  const sb = getSupabase();
  if (!sb) return NextResponse.json({ error: "Missing Supabase env credentials" }, { status: 500 });

  const { searchParams } = new URL(req.url);
  const organizationId = searchParams.get("organizationId") || "";

  let qMachines = sb.from("factory_machine_registry").select("*").order("created_at", { ascending: false }).limit(50);
  let qPlans = sb.from("factory_line_plans").select("*").order("created_at", { ascending: false }).limit(50);
  if (organizationId) {
    qMachines = qMachines.eq("organization_id", organizationId);
    qPlans = qPlans.eq("organization_id", organizationId);
  }

  const [machinesRes, plansRes] = await Promise.all([qMachines, qPlans]);
  if (machinesRes.error) return NextResponse.json({ error: machinesRes.error.message }, { status: 400 });
  if (plansRes.error) return NextResponse.json({ error: plansRes.error.message }, { status: 400 });

  return NextResponse.json({ machines: machinesRes.data || [], plans: plansRes.data || [] });
}

export async function POST(req: NextRequest) {
  const sb = getSupabase();
  if (!sb) return NextResponse.json({ error: "Missing Supabase env credentials" }, { status: 500 });

  const body = await req.json();
  const action = String(body?.action || "SAVE_LINE_PLAN");

  if (action === "REGISTER_MACHINE") {
    const { data, error } = await sb
      .from("factory_machine_registry")
      .insert({
        organization_id: body.organizationId,
        machine_code: body.machineCode || "MCH-01",
        machine_type: body.machineType || "SINGLE_NEEDLE_LOCKSTITCH",
        line_code: body.lineCode || "LINE-01",
        operator_name: body.operatorName || "Operator A",
        status: body.status || "ACTIVE"
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ machine: data });
  }

  const { data, error } = await sb
    .from("factory_line_plans")
    .insert({
      organization_id: body.organizationId,
      line_code: body.lineCode || "LINE-01",
      fg_code: body.fgCode || "FG-LW-2026-01",
      machine_count: Math.max(20, Number(body.machineCount) || 24),
      target_daily_pcs: Number(body.targetDailyPcs) || 600,
      sam_minutes: Number(body.samMinutes) || 12.5,
      line_efficiency_pct: Number(body.lineEfficiencyPct) || 72
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ plan: data });
}
