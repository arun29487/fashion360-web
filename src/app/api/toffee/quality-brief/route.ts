import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const DEPARTMENT_SCOPE = "quality_compliance";
const ALLOWED_ROLES = new Set([
  "owner_ceo",
  "coo_ops",
  "cto_tech",
  "qa_manager",
  "floor_supervisor",
]);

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

function isOffTopicForQuality(prompt: string): boolean {
  const q = prompt.toLowerCase();
  const outOfScopeKeywords = [
    "payslip",
    "salary",
    "invoice",
    "gst",
    "instagram",
    "pr seeding",
    "moodboard",
    "drape",
    "sketch",
    "recipe",
    "stock market",
    "crypto",
  ];
  return outOfScopeKeywords.some((kw) => q.includes(kw));
}

function buildQualityDecision(
  fourPtRows: Array<Record<string, unknown>>,
  inlineRows: Array<Record<string, unknown>>,
  needleRows: Array<Record<string, unknown>>,
  question?: string
) {
  const unrecoveredNeedles = needleRows.filter(
    (r) => r.all_fragments_recovered === false
  );
  const redOrAmberInline = inlineRows.filter(
    (r) => r.traffic_status === "red" || r.traffic_status === "amber"
  );
  const holdOrRejectFourPt = fourPtRows.filter(
    (r) => r.verdict === "hold_recheck" || r.verdict === "reject_fail"
  );

  const alerts: string[] = [];
  if (unrecoveredNeedles.length > 0) {
    alerts.push(
      `CRITICAL: ${unrecoveredNeedles.length} broken-needle/metal event(s) have unrecovered fragments—quarantine affected garments and verify 1.2mm metal detector log before release.`
    );
  }
  if (redOrAmberInline.length > 0) {
    alerts.push(
      `INLINE WATCH: ${redOrAmberInline.length} inline traffic-light check(s) flagged AMBER/RED—review top defect reason and corrective action on the sewing line.`
    );
  }
  if (holdOrRejectFourPt.length > 0) {
    alerts.push(
      `FABRIC GATE: ${holdOrRejectFourPt.length} 4-point roll inspection(s) marked HOLD/REJECT—segregate roll/dye lot and re-check penalty points (<=24 pts target).`
    );
  }

  const totalLogged =
    fourPtRows.length + inlineRows.length + needleRows.length;

  const summary =
    alerts.length > 0
      ? alerts.join(" ")
      : totalLogged > 0
      ? `All ${totalLogged} recent quality log(s) across 4-point fabric QC, inline traffic-light checks, and needle/metal logs are currently within normal gate boundaries for Algowear Tex quality operations.`
      : "No quality audit rows found yet for this organization. Log a 4-point fabric, inline DHU, or broken-needle check to generate live floor guidance.";

  const nextAction =
    unrecoveredNeedles.length > 0
      ? "Hold affected lot/cartons in quarantine and confirm full needle fragment recovery + supervisor sign-off."
      : redOrAmberInline.length > 0
      ? "Pause affected line window check, log corrective action, and re-verify DHU% before next batch."
      : holdOrRejectFourPt.length > 0
      ? "Hold flagged fabric roll/dye lot and re-inspect penalty points/shade band before cutting."
      : "Continue routine 4-point fabric QC (<=24 pts), inline DHU monitoring, and needle/metal verification.";

  const chatReply =
    question && isOffTopicForQuality(question)
      ? "I am the dedicated Quality & Compliance Toffee agent for your apparel operations. I can only answer questions about fabric 4-point inspections, inline traffic-light QC/DHU, broken-needle/metal checks, and AQL/moisture/carton quality gates."
      : question
      ? `[Quality Toffee | ${totalLogged} recent records] ${summary} Recommended next step: ${nextAction}`
      : summary;

  return {
    department: DEPARTMENT_SCOPE,
    persona: "Toffee AI — Quality & Compliance Specialist",
    totalRecordsAnalyzed: totalLogged,
    counts: {
      fourPoint: fourPtRows.length,
      inlineQc: inlineRows.length,
      brokenNeedle: needleRows.length,
    },
    summary,
    nextAction,
    chatReply,
    requiresHumanApprovalForDisposition: true,
  };
}

async function fetchQualitySnapshot(
  supabase: ReturnType<typeof getSupabase>,
  orgId: string
) {
  const [fourPtRes, inlineRes, needleRes] = await Promise.all([
    supabase
      .from("fabric_four_point_inspections")
      .select("*")
      .eq("organization_id", orgId)
      .order("inspected_at", { ascending: false })
      .limit(10),
    supabase
      .from("inline_traffic_light_qc")
      .select("*")
      .eq("organization_id", orgId)
      .order("checked_at", { ascending: false })
      .limit(10),
    supabase
      .from("broken_needle_logs")
      .select("*")
      .eq("organization_id", orgId)
      .order("logged_at", { ascending: false })
      .limit(10),
  ]);

  if (fourPtRes.error) throw new Error(fourPtRes.error.message);
  if (inlineRes.error) throw new Error(inlineRes.error.message);
  if (needleRes.error) throw new Error(needleRes.error.message);

  return {
    fourPtRows: fourPtRes.data || [],
    inlineRows: inlineRes.data || [],
    needleRows: needleRes.data || [],
  };
}

export async function GET(req: NextRequest) {
  try {
    const supabase = getSupabase();
    const { searchParams } = new URL(req.url);
    const role = searchParams.get("userRole") || "qa_manager";
    if (!ALLOWED_ROLES.has(role)) {
      return NextResponse.json(
        { ok: false, error: "Role outside Quality & Compliance scope." },
        { status: 403 }
      );
    }

    const orgId = await resolveOrganizationId(
      supabase,
      searchParams.get("organizationId")
    );
    if (!orgId) {
      return NextResponse.json({
        ok: true,
        brief: buildQualityDecision([], [], []),
      });
    }

    const { fourPtRows, inlineRows, needleRows } =
      await fetchQualitySnapshot(supabase, orgId);

    return NextResponse.json({
      ok: true,
      organizationId: orgId,
      brief: buildQualityDecision(fourPtRows, inlineRows, needleRows),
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
    const role = body.userRole || "qa_manager";
    if (!ALLOWED_ROLES.has(role)) {
      return NextResponse.json(
        { ok: false, error: "Role outside Quality & Compliance scope." },
        { status: 403 }
      );
    }

    const orgId = await resolveOrganizationId(supabase, body.organizationId);
    if (!orgId) {
      return NextResponse.json({
        ok: true,
        brief: buildQualityDecision([], [], [], body.question),
      });
    }

    const { fourPtRows, inlineRows, needleRows } =
      await fetchQualitySnapshot(supabase, orgId);

    return NextResponse.json({
      ok: true,
      organizationId: orgId,
      brief: buildQualityDecision(
        fourPtRows,
        inlineRows,
        needleRows,
        body.question
      ),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

