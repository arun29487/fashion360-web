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

  let qRooms = sb.from("sw_video_rooms").select("*").order("created_at", { ascending: false }).limit(50);
  let qMsgs = sb.from("sw_chat_messages").select("*").order("created_at", { ascending: false }).limit(50);
  if (organizationId) {
    qRooms = qRooms.eq("organization_id", organizationId);
    qMsgs = qMsgs.eq("organization_id", organizationId);
  }

  const [roomsRes, msgsRes] = await Promise.all([qRooms, qMsgs]);
  if (roomsRes.error) return NextResponse.json({ error: roomsRes.error.message }, { status: 400 });
  if (msgsRes.error) return NextResponse.json({ error: msgsRes.error.message }, { status: 400 });

  return NextResponse.json({ rooms: roomsRes.data || [], messages: msgsRes.data || [] });
}

export async function POST(req: NextRequest) {
  const sb = getSupabase();
  if (!sb) return NextResponse.json({ error: "Missing Supabase env credentials" }, { status: 500 });

  const body = await req.json();
  const action = String(body?.action || "SEND_CHAT");

  if (action === "LAUNCH_ROOM") {
    const { data, error } = await sb
      .from("sw_video_rooms")
      .insert({
        organization_id: body.organizationId,
        room_topic: body.roomTopic || "BLR HQ & Tiruppur Hub Sync",
        channel_tag: body.channelTag || "#ops-general",
        room_status: "LIVE"
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ room: data });
  }

  const { data, error } = await sb
    .from("sw_chat_messages")
    .insert({
      organization_id: body.organizationId,
      sender_label: body.senderLabel || "AK (Founder & CEO)",
      channel_tag: body.channelTag || "#ops-general",
      message_body: body.messageBody || ""
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ message: data });
}
