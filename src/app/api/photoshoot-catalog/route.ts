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

  let qShoots = sb.from("photoshoot_shoots").select("*").order("created_at", { ascending: false }).limit(50);
  let qListings = sb.from("omnichannel_catalog_listings").select("*").order("created_at", { ascending: false }).limit(50);
  if (organizationId) {
    qShoots = qShoots.eq("organization_id", organizationId);
    qListings = qListings.eq("organization_id", organizationId);
  }

  const [shootsRes, listingsRes] = await Promise.all([qShoots, qListings]);
  if (shootsRes.error) return NextResponse.json({ error: shootsRes.error.message }, { status: 400 });
  if (listingsRes.error) return NextResponse.json({ error: listingsRes.error.message }, { status: 400 });

  return NextResponse.json({ shoots: shootsRes.data || [], listings: listingsRes.data || [] });
}

export async function POST(req: NextRequest) {
  const sb = getSupabase();
  if (!sb) return NextResponse.json({ error: "Missing Supabase env credentials" }, { status: 500 });

  const body = await req.json();
  const action = String(body?.action || "CREATE_SHOOT");

  if (action === "PUBLISH_LISTING") {
    const { data, error } = await sb
      .from("omnichannel_catalog_listings")
      .insert({
        organization_id: body.organizationId,
        fg_code: body.fgCode || "FG-LW-2026-01",
        channel_name: body.channelName || "Myntra",
        mrp_inr: Number(body.mrpInr) || 1299,
        listing_status: "READY"
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ listing: data });
  }

  const { data, error } = await sb
    .from("photoshoot_shoots")
    .insert({
      organization_id: body.organizationId,
      shoot_code: body.shootCode || "SHT-2026-01",
      fg_code: body.fgCode || "FG-LW-2026-01",
      studio_location: body.studioLocation || "Bengaluru Studio A",
      shot_count: Number(body.shotCount) || 12,
      qc_status: "PENDING"
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ shoot: data });
}
