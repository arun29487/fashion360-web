import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const DEPARTMENT_SCOPE = "cxo_profit_funnel";
const PERSONA_NAME = "Toffee AI — CXO Profit & Funnel Specialist";
const CANDIDATE_TABLES = ["garment_fob_cost_sheets", "cost_sheets", "production_lots", "orders"];

const ALLOWED_ROLES = new Set([
  "owner_ceo",
  "coo_ops",
  "cto_tech",
  "dept_lead",
  "floor_supervisor",
  "qa_manager",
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

async function fetchDepartmentSnapshot(
  supabase: ReturnType<typeof getSupabase>,
  orgId: string | null
) {
  if (!orgId) {
    return { rows: [] as Array<Record<string, unknown>>, activeTables: [] as string[] };
  }

  const collected: Array<Record<string, unknown>> = [];
  const activeTables: string[] = [];

  for (const tbl of CANDIDATE_TABLES) {
    const res = await supabase
      .from(tbl)
      .select("*")
      .eq("organization_id", orgId)
      .limit(10);

    if (!res.error && Array.isArray(res.data)) {
      activeTables.push(tbl);
      collected.push(...(res.data as Array<Record<string, unknown>>));
    }
  }

  return { rows: collected, activeTables };
}

function buildDepartmentBrief(
  rows: Array<Record<string, unknown>>,
  activeTables: string[],
  question?: string
) {
  const exceptions = rows.filter((row) => {
    const val = JSON.stringify(row).toLowerCase();
    return (
      val.includes("hold") ||
      val.includes("reject") ||
      val.includes("delayed") ||
      val.includes("blocked") ||
      val.includes("exception")
    );
  });

  const totalRecordsAnalyzed = rows.length;
  const summary =
    exceptions.length > 0
      ? `${exceptions.length} exception/hold/delay item(s) detected across ${totalRecordsAnalyzed} active record(s) in [${activeTables.join(", ") || DEPARTMENT_SCOPE}] for Algowear Tex.`
      : totalRecordsAnalyzed > 0
      ? `${totalRecordsAnalyzed} record(s) reviewed across [${activeTables.join(", ") || DEPARTMENT_SCOPE}] with no active HOLD, REJECT, or blocking exception flagged.`
      : `Scoped ${DEPARTMENT_SCOPE} brief ready. No rows found yet in [${CANDIDATE_TABLES.join(", ")}] for this organization—seed or log records to see live counts.`;

  const nextAction =
    exceptions.length > 0
      ? `Review the ${exceptions.length} flagged record(s) in ${DEPARTMENT_SCOPE} and confirm human disposition before release.`
      : `Proceed with standard ${DEPARTMENT_SCOPE} execution and monitor upcoming gate milestones.`;

  const chatReply = question
    ? `[${PERSONA_NAME} | ${totalRecordsAnalyzed} records] ${summary} Next step: ${nextAction}`
    : summary;

  return {
    department: DEPARTMENT_SCOPE,
    persona: PERSONA_NAME,
    totalRecordsAnalyzed,
    summary,
    nextAction,
    chatReply,
    requiresHumanApprovalForDisposition: true,
  };
}

export async function GET(req: NextRequest) {
  try {
    const supabase = getSupabase();
    const { searchParams } = new URL(req.url);
    const role = searchParams.get("userRole") || "owner_ceo";
    if (!ALLOWED_ROLES.has(role)) {
      return NextResponse.json(
        { ok: false, error: `Role outside ${DEPARTMENT_SCOPE} scope.` },
        { status: 403 }
      );
    }

    const orgId = await resolveOrganizationId(
      supabase,
      searchParams.get("organizationId")
    );
    const { rows, activeTables } = await fetchDepartmentSnapshot(supabase, orgId);

    return NextResponse.json({
      ok: true,
      organizationId: orgId,
      brief: buildDepartmentBrief(rows, activeTables),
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
    const role = body.userRole || "owner_ceo";
    if (!ALLOWED_ROLES.has(role)) {
      return NextResponse.json(
        { ok: false, error: `Role outside ${DEPARTMENT_SCOPE} scope.` },
        { status: 403 }
      );
    }

    const orgId = await resolveOrganizationId(supabase, body.organizationId);
    const { rows, activeTables } = await fetchDepartmentSnapshot(supabase, orgId);

    return NextResponse.json({
      ok: true,
      organizationId: orgId,
      brief: buildDepartmentBrief(rows, activeTables, body.question),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

