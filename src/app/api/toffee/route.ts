import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { runAutoCalculatorContext } from "@/lib/toffee/calculators";
import { buildToffeeSystemPrompt, resolvePersona } from "@/lib/toffee/personas";

interface ChatMessageItem {
  role: "user" | "assistant" | "system";
  content: string;
}

interface ToffeeRequestBody {
  query?: string;
  message?: string;
  prompt?: string;
  messages?: ChatMessageItem[];
  persona?: string;
  user_designation?: string;
  mode?: string;
  focus_area?: string;
  reply_depth?: "quick" | "detailed" | string;
  market_scope?: "Domestic" | "Global" | string;
  segment?: string;
  channel?: string;
  source?: string;
  language?: string;
  conversation_id?: string;
  org_id?: string | null;
  organization_id?: string | null;
  credit_cost?: number;
  include_images?: boolean;
  visual_intent?: boolean;
  attached_images?: string[];
  selected_moodboard_ids?: string[];
}

interface LlmResult {
  text: string;
  provider: string;
}

interface CreditMeterResult {
  allowed: boolean;
  organization_id: string;
  plan_tier: string | null;
  monthly_credits: number;
  credits_used: number;
  remaining_credits: number;
  reason: string;
}

const LLM_TIMEOUT_MS = 9000;

const LOCKED_MODE_CONTRACTS: Record<string, string> = {
  "Generic Co-Pilot":
    "Answer the user's question directly and accurately using the Knowledge Vault and deterministic calculators. Do not force a heavy multi-section report unless asked.",
  "Trend & Drop Radar":
    "LOCKED MODE — Trend & Drop Radar: Focus strictly on silhouette direction, fabric GSM/hand-feel, seasonal colorways, competitive price-band benchmarks, and drop timing/assortment pacing.",
  "Tech Pack & Costing":
    "LOCKED MODE — Tech Pack & Costing: Focus strictly on POM/BOM specifications (fabric GSM, yarn count, knit/weave structure, stitch type & SPI, trims BOM, measurement tolerances) and deterministic FOB costing (net/gross fabric consumption with wastage %, trims, CM/SAM, FOB total, and MRP/CM2 multiple).",
  FloorOps:
    "LOCKED MODE — FloorOps: Focus strictly on factory shopfloor execution—ISO 2859-1 AQL sample sizes & Ac/Re defect limits, inline/mid-line/final QC rubrics, sewing line SAM & efficiency telemetry, 30-day Sell-Through Rate (STR %), and 50-unit micro-batch replenishment triggers.",
};

function resolveLockedMode(rawMode?: string): string {
  const cleaned = (rawMode || "").trim();
  if (cleaned in LOCKED_MODE_CONTRACTS) return cleaned;
  if (/trend|radar|silhouette/i.test(cleaned)) return "Trend & Drop Radar";
  if (/tech|pack|pom|bom|cost|fob/i.test(cleaned)) return "Tech Pack & Costing";
  if (/floor|qc|aql|str|reorder|replenish|ops/i.test(cleaned)) return "FloorOps";
  return "Generic Co-Pilot";
}

function getSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

function extractUserQuery(body: ToffeeRequestBody): string {
  if (typeof body.query === "string" && body.query.trim()) return body.query.trim();
  if (typeof body.message === "string" && body.message.trim()) return body.message.trim();
  if (typeof body.prompt === "string" && body.prompt.trim()) return body.prompt.trim();
  if (Array.isArray(body.messages)) {
    for (let i = body.messages.length - 1; i >= 0; i -= 1) {
      const item = body.messages[i];
      if (item && item.role === "user" && typeof item.content === "string" && item.content.trim()) {
        return item.content.trim();
      }
    }
  }
  return "";
}

function hasExplicitVisualIntent(body: ToffeeRequestBody, query: string): boolean {
  if (body.include_images === true || body.visual_intent === true) return true;
  if (Array.isArray(body.attached_images) && body.attached_images.length > 0) return true;
  if (Array.isArray(body.selected_moodboard_ids) && body.selected_moodboard_ids.length > 0) return true;
  return /\b(show|pull|fetch|generate|inspect|review)\b.*\b(image|images|photo|photos|visual|visuals|moodboard|swatch|sketch|garment|lookbook)\b/i.test(
    query
  );
}

async function enforceOrgCreditMeter(
  orgId: string,
  cost: number,
  reason: string
): Promise<{ ok: true; data: CreditMeterResult } | { ok: false; status: number; error: string; data?: CreditMeterResult }> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return { ok: false, status: 500, error: "Supabase credentials are missing for credit metering." };
  }
  const { data, error } = await supabase.rpc("consume_toffee_credit", {
    p_org_id: orgId,
    p_cost: Math.max(1, Math.floor(cost || 1)),
    p_reason: reason,
  });
  if (error) {
    return { ok: false, status: 500, error: "Credit metering RPC failed: " + error.message };
  }
  const row = (Array.isArray(data) ? data[0] : data) as CreditMeterResult | undefined;
  if (!row) {
    return { ok: false, status: 500, error: "Empty response from consume_toffee_credit." };
  }
  if (!row.allowed) {
    const status =
      row.reason === "organization_not_found" ? 404 : row.reason === "organization_inactive" ? 403 : 402;
    return {
      ok: false,
      status,
      error: "Credit check blocked request (" + row.reason + ").",
      data: row,
    };
  }
  return { ok: true, data: row };
}

async function fetchKnowledgeContext(
  query: string,
  personaKey: string,
  orgId: string | null
): Promise<string> {
  const supabase = getSupabaseAdminClient();
  if (!supabase || !query.trim()) return "";
  try {
    const { data, error } = await supabase.rpc("match_toffee_knowledge", {
      query_embedding: null,
      p_org_id: orgId,
      query_text: query.slice(0, 120),
      filter_pillar: null,
      filter_persona: personaKey,
      match_threshold: 0.5,
      match_count: 4,
    });
    if (error || !Array.isArray(data) || data.length === 0) return "";
    return data
      .map((row: Record<string, unknown>, idx: number) => {
        const title = String(row.title || "Knowledge Entry");
        const scope = String(row.scope || "core_knowledge");
        const pillar = row.pillar_number ? "Pillar " + String(row.pillar_number) : "General";
        const content = String(row.content || "").slice(0, 500);
        return "[" + (idx + 1) + "] (" + scope + " | " + pillar + ") " + title + ": " + content;
      })
      .join("\n");
  } catch {
    return "";
  }
}

async function callGroqChat(
  systemPrompt: string,
  userQuery: string,
  maxTokens: number
): Promise<LlmResult | null> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;
  const model = process.env.TOFFEE_GROQ_MODEL || "llama-3.3-70b-versatile";
  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: "Bearer " + apiKey, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(LLM_TIMEOUT_MS),
      body: JSON.stringify({
        model,
        temperature: 0.2,
        max_tokens: maxTokens,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userQuery },
        ],
      }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const text = json.choices?.[0]?.message?.content;
    return typeof text === "string" && text.trim()
      ? { text: text.trim(), provider: "groq:" + model }
      : null;
  } catch {
    return null;
  }
}

async function callGeminiChat(
  systemPrompt: string,
  userQuery: string,
  maxOutputTokens: number
): Promise<LlmResult | null> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) return null;
  const primary = process.env.TOFFEE_GEMINI_MODEL || "gemini-flash-latest";
  const candidates = Array.from(new Set([primary, "gemini-flash-latest", "gemini-3.5-flash"]));
  for (const model of candidates) {
    try {
      const url =
        "https://generativelanguage.googleapis.com/v1beta/models/" +
        encodeURIComponent(model) +
        ":generateContent?key=" +
        encodeURIComponent(apiKey);
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(LLM_TIMEOUT_MS),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: userQuery }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens },
        }),
      });
      if (!res.ok) continue;
      const json = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
      if (typeof text === "string" && text.trim()) {
        return { text: text.trim(), provider: "gemini:" + model };
      }
    } catch {
      continue;
    }
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ToffeeRequestBody;
    const query = extractUserQuery(body);
    if (!query) {
      return NextResponse.json(
        { ok: false, error: "Please provide a query or message for Toffee AI." },
        { status: 400 }
      );
    }

    const rawPersona = body.persona || body.user_designation || "brand_owner";
    const persona = resolvePersona(rawPersona);
    const orgId =
      typeof body.org_id === "string" && body.org_id.trim()
        ? body.org_id.trim()
        : typeof body.organization_id === "string" && body.organization_id.trim()
          ? body.organization_id.trim()
          : null;
    const requireOrg = process.env.TOFFEE_REQUIRE_ORG_ID === "true";
    if (requireOrg && !orgId) {
      return NextResponse.json(
        { ok: false, error: "org_id is required when TOFFEE_REQUIRE_ORG_ID=true." },
        { status: 401 }
      );
    }

    const visualRequested = hasExplicitVisualIntent(body, query);
    let creditInfo: CreditMeterResult | null = null;
    if (orgId) {
      const requestedCost =
        typeof body.credit_cost === "number" && body.credit_cost > 0
          ? body.credit_cost
          : visualRequested
            ? 2
            : 1;
      const creditCheck = await enforceOrgCreditMeter(
        orgId,
        requestedCost,
        visualRequested ? "toffee_visual_query" : "toffee_query"
      );
      if (!creditCheck.ok) {
        return NextResponse.json(
          {
            ok: false,
            error: creditCheck.error,
            credits: creditCheck.data || null,
          },
          { status: creditCheck.status }
        );
      }
      creditInfo = creditCheck.data;
    }

    const activeMode = resolveLockedMode(body.mode || body.focus_area);
    const replyDepth = body.reply_depth === "detailed" ? "detailed" : "quick";
    const marketScope = body.market_scope === "Global" ? "Global" : "Domestic";
    const segment =
      typeof body.segment === "string" && body.segment.trim()
        ? body.segment.trim()
        : typeof body.channel === "string" && body.channel.trim()
          ? body.channel.trim()
          : "D2C";

    const effectiveChannel = `${marketScope} · ${segment}`;
    const calculatorContext = runAutoCalculatorContext(query);
    const retrievedContext = await fetchKnowledgeContext(query, persona.key, orgId);
    const baseSystemPrompt = buildToffeeSystemPrompt({
      persona: persona.key,
      userDesignation: body.user_designation,
      focusArea: activeMode,
      channel: effectiveChannel,
      query,
      calculatorContext,
      retrievedContext,
    });

    const modeInstruction = `\n\n[Active Operational Mode: ${activeMode}]\n${LOCKED_MODE_CONTRACTS[activeMode]}`;
    const marketInstruction = `\n\n[Commercial Market Lens: ${marketScope} — ${segment}]\n${
      marketScope === "Domestic"
        ? `Apply Indian domestic market benchmarks, INR currency, Indian hub production (Tiruppur/Ludhiana/Surat), and ${segment} channel economics.`
        : `Apply Global / international market benchmarks, export/landed trade standards, international sizing/compliance, and ${segment} channel economics.`
    }`;
    const depthInstruction =
      replyDepth === "quick"
        ? `\n\n[Reply Depth: Quick]\nRespond concisely in 3 to 5 crisp lines or compact bullets. Lead immediately with the exact answer, spec, or deterministic figure. Always finish every sentence and bullet completely—never cut off mid-phrase.`
        : `\n\n[Reply Depth: Detailed]\nProvide a complete, structured operational breakdown with clear markdown tables, step-by-step calculations, and actionable factory/merchandising guardrails.`;

    const requestedLanguage = typeof body.language === "string" ? body.language.trim() : "English";
    const isNonEnglish = Boolean(requestedLanguage && requestedLanguage.toLowerCase() !== "english");

    const languageInstruction = isNonEnglish
      ? `\n\n[Strict Single-Language Rule]\nWrite the ENTIRE response in ${requestedLanguage} using a single consistent language/script. Do NOT write bilingual side-by-side sentences or translate full phrases into a second language. Keep only short technical codes/units (GSM, SAM, AQL, POM, BOM, FOB, STR, CM2, INR) and write ALL numbers using Western Arabic digits (0-9).`
      : `\n\n[Language & Number Standard]\nRespond in English and write ALL numbers using Western Arabic digits (0-9).`;

    const systemPrompt =
      baseSystemPrompt + modeInstruction + marketInstruction + depthInstruction + languageInstruction;

    const maxTokens = replyDepth === "quick" ? 1000 : 1800;

    // For non-English languages, prefer Gemini first for stronger multilingual coverage before Groq fallback.
    const llmResult =
      visualRequested || isNonEnglish
        ? (await callGeminiChat(systemPrompt, query, maxTokens)) ||
          (await callGroqChat(systemPrompt, query, maxTokens))
        : (await callGroqChat(systemPrompt, query, maxTokens)) ||
          (await callGeminiChat(systemPrompt, query, maxTokens));

    if (!llmResult?.text && isNonEnglish) {
      return NextResponse.json(
        {
          ok: false,
          error: `Could not generate a response in ${requestedLanguage} right now. Please try again.`,
          credits: creditInfo,
        },
        { status: 502 }
      );
    }

    const replyText =
      llmResult?.text ||
      calculatorContext ||
      "Toffee AI is ready with your active " +
        persona.label +
        " profile. Provide GSM, SAM, FOB, or STR/unit-economics numbers for exact server-side calculations.";
    const providerUsed = llmResult?.provider || "deterministic-fallback";

    return NextResponse.json({
      ok: true,
      answer: replyText,
      reply: replyText,
      response: replyText,
      mode: activeMode,
      reply_depth: replyDepth,
      market_scope: marketScope,
      segment,
      language: requestedLanguage || "English",
      conversation_id: typeof body.conversation_id === "string" ? body.conversation_id : "",
      persona: persona.key,
      provider: providerUsed,
      visual_retrieval_enabled: visualRequested,
      calculator_applied: Boolean(calculatorContext),
      credits: creditInfo,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unexpected error in /api/toffee";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}