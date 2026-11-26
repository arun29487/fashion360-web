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

  let qTasks = sb.from("wms_pick_to_light_tasks").select("*").order("created_at", { ascending: false }).limit(50);
  let qLogs = sb.from("wms_camera_audit_logs").select("*").order("created_at", { ascending: false }).limit(50);
  if (organizationId) {
    qTasks = qTasks.eq("organization_id", organizationId);
    qLogs = qLogs.eq("organization_id", organizationId);
  }

  const [tasksRes, logsRes] = await Promise.all([qTasks, qLogs]);
  if (tasksRes.error) return NextResponse.json({ error: tasksRes.error.message }, { status: 400 });
  if (logsRes.error) return NextResponse.json({ error: logsRes.error.message }, { status: 400 });

  return NextResponse.json({ tasks: tasksRes.data || [], logs: logsRes.data || [] });
}

export async function POST(req: NextRequest) {
  const sb = getSupabase();
  if (!sb) return NextResponse.json({ error: "Missing Supabase env credentials" }, { status: 500 });

  const body = await req.json();
  const action = String(body?.action || "LOG_PICK_AND_CAMERA");

  const { data: task, error: taskErr } = await sb
    .from("wms_pick_to_light_tasks")
    .insert({
      organization_id: body.organizationId,
      pick_order_code: body.pickOrderCode || "PCK-2026-01",
      bin_zone: body.binZone || "ZONE-A-04",
      fg_code: body.fgCode || "FG-LW-2026-01",
      picked_qty: Number(body.pickedQty) || 50,
      light_status: "VERIFIED"
    })
    .select("*")
    .single();
  if (taskErr) return NextResponse.json({ error: taskErr.message }, { status: 400 });

  const { data: log, error: logErr } = await sb
    .from("wms_camera_audit_logs")
    .insert({
      organization_id: body.organizationId,
      camera_bay_code: body.cameraBayCode || "CAM-BAY-01",
      pick_order_code: body.pickOrderCode || "PCK-2026-01",
      clip_ref: body.clipRef || `CAM-${Date.now()}.mp4`,
      audit_result: action === "FLAG_MISMATCH" ? "MISMATCH" : "PASS"
    })
    .select("*")
    .single();
  if (logErr) return NextResponse.json({ error: logErr.message }, { status: 400 });

  return NextResponse.json({ task, log });
}
