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

  let qGates = sb.from("sales_otb_cost_gates").select("*").order("created_at", { ascending: false }).limit(50);
  let qBrands = sb.from("sales_brand_onboarding").select("*").order("created_at", { ascending: false }).limit(50);
  if (organizationId) {
    qGates = qGates.eq("organization_id", organizationId);
    qBrands = qBrands.eq("organization_id", organizationId);
  }

  const [gatesRes, brandsRes] = await Promise.all([qGates, qBrands]);
  if (gatesRes.error) return NextResponse.json({ error: gatesRes.error.message }, { status: 400 });
  if (brandsRes.error) return NextResponse.json({ error: brandsRes.error.message }, { status: 400 });

  return NextResponse.json({ gates: gatesRes.data || [], brands: brandsRes.data || [] });
}

export async function POST(req: NextRequest) {
  const sb = getSupabase();
  if (!sb) return NextResponse.json({ error: "Missing Supabase env credentials" }, { status: 500 });

  const body = await req.json();
  const action = String(body?.action || "CREATE_GATE");

  if (action === "ONBOARD_BRAND") {
    const { data, error } = await sb
      .from("sales_brand_onboarding")
      .insert({
        organization_id: body.organizationId,
        brand_name: body.brandName,
        sales_channels: body.salesChannels || "Myntra, Flipkart, D2C",
        primary_category: body.primaryCategory || "Loungewear & Sleepwear",
        dynamic_moq_units: Number(body.dynamicMoqUnits) || 50
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ brand: data });
  }

  const { data, error } = await sb
    .from("sales_otb_cost_gates")
    .insert({
      organization_id: body.organizationId,
      brand_name: body.brandName,
      season_code: body.seasonCode || "SS26",
      fg_code: body.fgCode,
      otb_budget_inr: Number(body.otbBudgetInr) || 0,
      committed_inr: Number(body.committedInr) || 0,
      target_fob_inr: Number(body.targetFobInr) || 0,
      quoted_fob_inr: Number(body.quotedFobInr) || 0,
      cost_status: "PENDING",
      po_gate_state: "LOCKED"
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ gate: data });
}

export async function PATCH(req: NextRequest) {
  const sb = getSupabase();
  if (!sb) return NextResponse.json({ error: "Missing Supabase env credentials" }, { status: 500 });

  const body = await req.json();
  const id = String(body?.id || "");
  const approve = Boolean(body?.approve);
  if (!id) return NextResponse.json({ error: "Missing record id" }, { status: 400 });

  const { data, error } = await sb
    .from("sales_otb_cost_gates")
    .update({
      cost_status: approve ? "APPROVED" : "REJECTED",
      po_gate_state: approve ? "UNLOCKED_FOR_PO" : "LOCKED",
      approved_by: "Brand Merchandising Lead",
      approved_at: new Date().toISOString()
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ gate: data });
}
