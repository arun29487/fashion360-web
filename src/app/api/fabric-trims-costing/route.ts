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

  let qItems = sb.from("fabric_trims_library").select("*").order("created_at", { ascending: false }).limit(50);
  let qSheets = sb.from("garment_fob_cost_sheets").select("*").order("created_at", { ascending: false }).limit(50);
  if (organizationId) {
    qItems = qItems.eq("organization_id", organizationId);
    qSheets = qSheets.eq("organization_id", organizationId);
  }

  const [itemsRes, sheetsRes] = await Promise.all([qItems, qSheets]);
  if (itemsRes.error) return NextResponse.json({ error: itemsRes.error.message }, { status: 400 });
  if (sheetsRes.error) return NextResponse.json({ error: sheetsRes.error.message }, { status: 400 });

  return NextResponse.json({ items: itemsRes.data || [], sheets: sheetsRes.data || [] });
}

export async function POST(req: NextRequest) {
  const sb = getSupabase();
  if (!sb) return NextResponse.json({ error: "Missing Supabase env credentials" }, { status: 500 });

  const body = await req.json();
  const action = String(body?.action || "SAVE_COST_SHEET");

  if (action === "ADD_MATERIAL") {
    const { data, error } = await sb
      .from("fabric_trims_library")
      .insert({
        organization_id: body.organizationId,
        item_code: body.itemCode,
        item_name: body.itemName,
        material_type: body.materialType || "FABRIC",
        gsm: Number(body.gsm) || 220,
        rate_inr: Number(body.rateInr) || 0,
        consumption_per_pc: Number(body.consumptionPerPc) || 0.5,
        wastage_pct: Number(body.wastagePct) || 5,
        role_tag: body.roleTag || "PRIMARY_SHELL"
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ item: data });
  }

  const fabricCost = Number(body.fabricCostInr) || 0;
  const trimsCost = Number(body.trimsCostInr) || 0;
  const cmtCost = Number(body.cmtCostInr) || 0;
  const overheadPct = Number(body.overheadPct) || 12;
  const marginPct = Number(body.marginPct) || 18;
  const baseCost = fabricCost + trimsCost + cmtCost;
  const withOverhead = baseCost * (1 + overheadPct / 100);
  const computedFob = Number((withOverhead * (1 + marginPct / 100)).toFixed(2));

  const { data, error } = await sb
    .from("garment_fob_cost_sheets")
    .insert({
      organization_id: body.organizationId,
      fg_code: body.fgCode,
      fabric_cost_inr: fabricCost,
      trims_cost_inr: trimsCost,
      cmt_cost_inr: cmtCost,
      overhead_pct: overheadPct,
      margin_pct: marginPct,
      computed_fob_inr: computedFob
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ sheet: data });
}
