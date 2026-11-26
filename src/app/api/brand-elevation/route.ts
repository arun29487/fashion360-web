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

  let qPosts = sb.from("brand_social_calendar").select("*").order("created_at", { ascending: false }).limit(50);
  let qSeeding = sb.from("brand_pr_creator_seeding").select("*").order("created_at", { ascending: false }).limit(50);
  if (organizationId) {
    qPosts = qPosts.eq("organization_id", organizationId);
    qSeeding = qSeeding.eq("organization_id", organizationId);
  }

  const [postsRes, seedingRes] = await Promise.all([qPosts, qSeeding]);
  if (postsRes.error) return NextResponse.json({ error: postsRes.error.message }, { status: 400 });
  if (seedingRes.error) return NextResponse.json({ error: seedingRes.error.message }, { status: 400 });

  return NextResponse.json({ posts: postsRes.data || [], seeding: seedingRes.data || [] });
}

export async function POST(req: NextRequest) {
  const sb = getSupabase();
  if (!sb) return NextResponse.json({ error: "Missing Supabase env credentials" }, { status: 500 });

  const body = await req.json();
  const action = String(body?.action || "SCHEDULE_SOCIAL");

  if (action === "SEED_CREATOR") {
    const { data, error } = await sb
      .from("brand_pr_creator_seeding")
      .insert({
        organization_id: body.organizationId,
        creator_handle: body.creatorHandle || "@bengaluru.style",
        seeding_tier: body.seedingTier || "MID_TIER",
        fg_code: body.fgCode || "FG-LW-2026-01",
        kit_units: Number(body.kitUnits) || 2,
        dispatch_status: "DISPATCHED"
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ seed: data });
  }

  const { data, error } = await sb
    .from("brand_social_calendar")
    .insert({
      organization_id: body.organizationId,
      campaign_title: body.campaignTitle || "SS26 Loungewear Drop",
      channel_platform: body.channelPlatform || "Instagram Reels",
      fg_code: body.fgCode || "FG-LW-2026-01",
      publish_status: "SCHEDULED"
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ post: data });
}
