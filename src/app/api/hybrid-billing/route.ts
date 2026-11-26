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

  let qPlans = sb.from("saas_tenant_seat_plans").select("*").order("created_at", { ascending: false }).limit(50);
  let qLedger = sb.from("saas_gpu_token_ledger").select("*").order("created_at", { ascending: false }).limit(50);
  if (organizationId) {
    qPlans = qPlans.eq("organization_id", organizationId);
    qLedger = qLedger.eq("organization_id", organizationId);
  }

  const [plansRes, ledgerRes] = await Promise.all([qPlans, qLedger]);
  if (plansRes.error) return NextResponse.json({ error: plansRes.error.message }, { status: 400 });
  if (ledgerRes.error) return NextResponse.json({ error: ledgerRes.error.message }, { status: 400 });

  return NextResponse.json({ plans: plansRes.data || [], ledger: ledgerRes.data || [] });
}

export async function POST(req: NextRequest) {
  const sb = getSupabase();
  if (!sb) return NextResponse.json({ error: "Missing Supabase env credentials" }, { status: 500 });

  const body = await req.json();
  const action = String(body?.action || "METER_GPU_TOKENS");

  if (action === "SAVE_SEAT_PLAN") {
    const { data, error } = await sb
      .from("saas_tenant_seat_plans")
      .insert({
        organization_id: body.organizationId,
        tenant_brand_name: body.tenantBrandName || "Algowear House Label",
        plan_tier: body.planTier || "ENTERPRISE_HYBRID",
        active_seats: Number(body.activeSeats) || 10,
        seat_rate_inr: Number(body.seatRateInr) || 4999,
        included_gpu_tokens: Number(body.includedGpuTokens) || 50000,
        billing_cycle: "MONTHLY"
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ plan: data });
  }

  const tokensUsed = Math.max(0, Number(body.tokensUsed) || 1250);
  const unitRateInr = Number(body.unitRateInr) || 0.12;
  const chargeInr = Number((tokensUsed * unitRateInr).toFixed(2));

  const { data, error } = await sb
    .from("saas_gpu_token_ledger")
    .insert({
      organization_id: body.organizationId,
      tenant_brand_name: body.tenantBrandName || "Algowear House Label",
      workload_type: body.workloadType || "CAD_TECHPACK_4_OPT",
      tokens_used: tokensUsed,
      unit_rate_inr: unitRateInr,
      charge_inr: chargeInr,
      billing_status: "BILLED"
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ entry: data });
}
