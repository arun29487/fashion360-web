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

  let qSnapshots = sb.from("cxo_profit_snapshots").select("*").order("created_at", { ascending: false }).limit(50);
  let qFunnel = sb.from("cxo_funnel_metrics").select("*").order("created_at", { ascending: false }).limit(50);
  if (organizationId) {
    qSnapshots = qSnapshots.eq("organization_id", organizationId);
    qFunnel = qFunnel.eq("organization_id", organizationId);
  }

  const [snapRes, funnelRes] = await Promise.all([qSnapshots, qFunnel]);
  if (snapRes.error) return NextResponse.json({ error: snapRes.error.message }, { status: 400 });
  if (funnelRes.error) return NextResponse.json({ error: funnelRes.error.message }, { status: 400 });

  return NextResponse.json({ snapshots: snapRes.data || [], funnel: funnelRes.data || [] });
}

export async function POST(req: NextRequest) {
  const sb = getSupabase();
  if (!sb) return NextResponse.json({ error: "Missing Supabase env credentials" }, { status: 500 });

  const body = await req.json();
  const action = String(body?.action || "SAVE_SNAPSHOT");

  if (action === "LOG_FUNNEL") {
    const impressions = Math.max(0, Number(body.impressionsCnt) || 0);
    const clicks = Math.max(0, Number(body.clicksCnt) || 0);
    const orders = Math.max(0, Number(body.ordersCnt) || 0);
    const conversionPct = clicks > 0 ? Number(((orders / clicks) * 100).toFixed(2)) : 0;
    const { data, error } = await sb
      .from("cxo_funnel_metrics")
      .insert({
        organization_id: body.organizationId,
        channel_name: body.channelName || "Myntra",
        impressions_cnt: impressions,
        clicks_cnt: clicks,
        orders_cnt: orders,
        conversion_pct: conversionPct
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ metric: data });
  }

  const grossRevenue = Number(body.grossRevenueInr) || 0;
  const netProfit = Number(body.netProfitInr) || 0;
  const grossMarginPct = grossRevenue > 0 ? Number(((netProfit / grossRevenue) * 100).toFixed(2)) : 0;
  const ebitdaMarginPct = Number(body.ebitdaMarginPct) || 34.2;

  const { data, error } = await sb
    .from("cxo_profit_snapshots")
    .insert({
      organization_id: body.organizationId,
      period_label: body.periodLabel || "2026-11",
      gross_revenue_inr: grossRevenue,
      net_profit_inr: netProfit,
      gross_margin_pct: grossMarginPct,
      ebitda_margin_pct: ebitdaMarginPct
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ snapshot: data });
}
