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

  let qTags = sb.from("electronic_mrp_hangtags").select("*").order("created_at", { ascending: false }).limit(50);
  let qStores = sb.from("phygital_store_displays").select("*").order("created_at", { ascending: false }).limit(50);
  if (organizationId) {
    qTags = qTags.eq("organization_id", organizationId);
    qStores = qStores.eq("organization_id", organizationId);
  }

  const [tagsRes, storesRes] = await Promise.all([qTags, qStores]);
  if (tagsRes.error) return NextResponse.json({ error: tagsRes.error.message }, { status: 400 });
  if (storesRes.error) return NextResponse.json({ error: storesRes.error.message }, { status: 400 });

  return NextResponse.json({ hangtags: tagsRes.data || [], stores: storesRes.data || [] });
}

export async function POST(req: NextRequest) {
  const sb = getSupabase();
  if (!sb) return NextResponse.json({ error: "Missing Supabase env credentials" }, { status: 500 });

  const body = await req.json();
  const action = String(body?.action || "PUSH_HANGTAG");

  if (action === "LOG_STORE_SYNC") {
    const { data, error } = await sb
      .from("phygital_store_displays")
      .insert({
        organization_id: body.organizationId,
        store_code: body.storeCode || "STR-BLR-01",
        store_name: body.storeName || "Bengaluru Phygital Store",
        qr_scan_count: Number(body.qrScanCount) || 25,
        kiosk_status: "ONLINE"
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ store: data });
  }

  const { data, error } = await sb
    .from("electronic_mrp_hangtags")
    .insert({
      organization_id: body.organizationId,
      hangtag_code: body.hangtagCode || "ETAG-01",
      fg_code: body.fgCode || "FG-LW-2026-01",
      store_code: body.storeCode || "STR-BLR-01",
      mrp_inr: Number(body.mrpInr) || 1299,
      effective_price_inr: Number(body.effectivePriceInr) || 999,
      sync_state: "SYNCED"
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ hangtag: data });
}
