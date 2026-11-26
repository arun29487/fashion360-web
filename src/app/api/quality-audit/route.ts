import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error("Missing Supabase environment variables in .env.local");
  }
  return createClient(url, key, { auth: { persistSession: false } });
}

async function resolveOrganizationId(
  supabase: ReturnType<typeof getSupabase>,
  incomingOrgId?: string | null
) {
  if (incomingOrgId && incomingOrgId.trim().length > 10) {
    return incomingOrgId.trim();
  }
  const { data } = await supabase
    .from("organizations")
    .select("id")
    .limit(1)
    .maybeSingle();

  return data?.id || null;
}

async function resolveSewingLineId(
  supabase: ReturnType<typeof getSupabase>,
  organizationId: string
) {
  const { data: existing } = await supabase
    .from("sewing_lines")
    .select("id")
    .eq("organization_id", organizationId)
    .limit(1)
    .maybeSingle();

  if (existing?.id) return existing.id;

  const { data: created, error } = await supabase
    .from("sewing_lines")
    .insert({
      organization_id: organizationId,
      line_code: "LINE-01",
      line_name: "Main Sewing Line 01",
    })
    .select("id")
    .single();

  if (error) {
    throw new Error(`Could not resolve sewing_line_id: ${error.message}`);
  }
  return created.id;
}

function mapVerdictToEnum(verdict: string): "pass" | "hold_recheck" | "reject_fail" {
  const v = (verdict || "").toLowerCase();
  if (v.startsWith("reject")) return "reject_fail";
  if (v.startsWith("hold")) return "hold_recheck";
  return "pass";
}

function mapVerdictToTraffic(verdict: string): "green" | "amber" | "red" {
  const v = (verdict || "").toLowerCase();
  if (v.startsWith("reject")) return "red";
  if (v.startsWith("hold")) return "amber";
  return "green";
}

export async function GET(req: NextRequest) {
  try {
    const supabase = getSupabase();
    const { searchParams } = new URL(req.url);
    const orgId = await resolveOrganizationId(
      supabase,
      searchParams.get("organizationId")
    );

    if (!orgId) {
      return NextResponse.json({
        ok: true,
        organizationId: null,
        records: [],
        warning: "No organization found in organizations table yet.",
      });
    }

    const [fourPtRes, inlineRes, needleRes] = await Promise.all([
      supabase
        .from("fabric_four_point_inspections")
        .select("*")
        .eq("organization_id", orgId)
        .order("inspected_at", { ascending: false })
        .limit(15),
      supabase
        .from("inline_traffic_light_qc")
        .select("*")
        .eq("organization_id", orgId)
        .order("checked_at", { ascending: false })
        .limit(15),
      supabase
        .from("broken_needle_logs")
        .select("*")
        .eq("organization_id", orgId)
        .order("logged_at", { ascending: false })
        .limit(15),
    ]);

    if (fourPtRes.error) throw new Error(fourPtRes.error.message);
    if (inlineRes.error) throw new Error(inlineRes.error.message);
    if (needleRes.error) throw new Error(needleRes.error.message);

    const unified = [
      ...(fourPtRes.data || []).map((r) => ({
        id: r.id,
        table: "fabric_four_point_inspections",
        gateType: "Fabric 4-Point Roll QC (<=24 pts)",
        refId: `${r.roll_number}${r.dye_lot_code ? ` / ${r.dye_lot_code}` : ""}`,
        metric: `${r.points_per_100_sq_yds} pts/100yd² (${r.penalty_points} pts)`,
        status: r.verdict,
        notes: r.defect_notes || "",
        timestamp: r.inspected_at,
      })),
      ...(inlineRes.data || []).map((r) => ({
        id: r.id,
        table: "inline_traffic_light_qc",
        gateType: "Inline / Interim Roving DHU%",
        refId: `Slot #${r.window_slot} (${r.check_date})`,
        metric: `${r.defective_pieces}/${r.pieces_checked} pcs (${
          r.pieces_checked > 0
            ? ((r.defective_pieces / r.pieces_checked) * 100).toFixed(1)
            : "0.0"
        }% DHU)`,
        status: r.traffic_status,
        notes: r.corrective_action || r.top_defect_reason || "",
        timestamp: r.checked_at,
      })),
      ...(needleRes.data || []).map((r) => ({
        id: r.id,
        table: "broken_needle_logs",
        gateType: "1.2mm Metal Detector & Broken Needle Check",
        refId: r.machine_code,
        metric: `Fragments recovered: ${r.all_fragments_recovered ? "YES" : "NO"} | Quarantined: ${r.quarantined_garment_count}`,
        status: r.all_fragments_recovered ? "pass" : "hold_recheck",
        notes: r.supervisor_signoff || "",
        timestamp: r.logged_at,
      })),
    ].sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    return NextResponse.json({
      ok: true,
      organizationId: orgId,
      records: unified,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = getSupabase();
    const body = await req.json();

    const orgId = await resolveOrganizationId(supabase, body.organizationId);
    if (!orgId) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "No organization_id found in Supabase organizations table. Create an organization first.",
        },
        { status: 400 }
      );
    }

    const gateType: string = body.gateType || "";
    const lotOrRollId: string = (body.lotOrRollId || "LOT-01 / ROLL-01").trim();
    const reading: string = (body.defectPointsOrDhu || "0").trim();
    const verdict: string = body.verdict || "PASS";
    const notes: string = (body.notes || "").trim();

    const numericMatch = reading.match(/[\d.]+/);
    const parsedNum = numericMatch ? Number(numericMatch[0]) : 0;

    if (gateType.includes("4-Point")) {
      const [part1, part2] = lotOrRollId.split("/").map((s) => s.trim());
      const rollNumber = part2 || part1 || "ROLL-01";
      const dyeLotCode = part2 ? part1 : null;
      const penaltyPoints = Math.round(parsedNum || 0);

      const { data, error } = await supabase
        .from("fabric_four_point_inspections")
        .insert({
          organization_id: orgId,
          roll_number: rollNumber,
          dye_lot_code: dyeLotCode,
          inspected_yards: 100,
          fabric_width_inches: 60,
          penalty_points: penaltyPoints,
          points_per_100_sq_yds: Number(parsedNum || 0),
          verdict: mapVerdictToEnum(verdict),
          defect_notes: notes,
        })
        .select()
        .single();

      if (error) throw new Error(error.message);
      return NextResponse.json({
        ok: true,
        table: "fabric_four_point_inspections",
        record: data,
      });
    }

    if (gateType.includes("Needle") || gateType.includes("Metal")) {
      const isPass = mapVerdictToEnum(verdict) === "pass";
      const { data, error } = await supabase
        .from("broken_needle_logs")
        .insert({
          organization_id: orgId,
          machine_code: lotOrRollId,
          needle_size_spec: reading,
          all_fragments_recovered: isPass,
          quarantined_garment_count: isPass ? 0 : Math.max(1, Math.round(parsedNum || 1)),
          supervisor_signoff: notes,
        })
        .select()
        .single();

      if (error) throw new Error(error.message);
      return NextResponse.json({
        ok: true,
        table: "broken_needle_logs",
        record: data,
      });
    }

    // Inline DHU%, Moisture/Carton Audit, and Pre-Final/Final AQL 2.5 -> inline_traffic_light_qc
    const sewingLineId = await resolveSewingLineId(supabase, orgId);
    const piecesChecked = 100;
    const defectivePieces = Math.min(piecesChecked, Math.round(parsedNum || 0));

    const { data, error } = await supabase
      .from("inline_traffic_light_qc")
      .insert({
        organization_id: orgId,
        sewing_line_id: sewingLineId,
        check_date: new Date().toISOString().slice(0, 10),
        window_slot: 1,
        pieces_checked: piecesChecked,
        defective_pieces: defectivePieces,
        traffic_status: mapVerdictToTraffic(verdict),
        top_defect_reason: `${gateType} — ${lotOrRollId}`,
        corrective_action: notes,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return NextResponse.json({
      ok: true,
      table: "inline_traffic_light_qc",
      record: data,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}