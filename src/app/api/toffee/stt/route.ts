import { NextRequest, NextResponse } from "next/server";

function normalizeNumerals(input: string): string {
  return input
    .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966))
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
    .replace(/[௧-௯]/g, (d) => String(d.charCodeAt(0) - 0x0be6))
    .replace(/[༠-༩]/g, (d) => String(d.charCodeAt(0) - 0x0f20))
    .replace(/\b(\d+)\s*(?:gsmk|gsm\s*k|g\s*s\s*m)\b/gi, "$1 GSM")
    .replace(/\bgsmk\b/gi, "GSM")
    .replace(/\b(?:un|one)\s+account\b/gi, "yarn count")
    .replace(/\byarn\s+account\b/gi, "yarn count")
    .replace(/\bhundred\s+percent\b/gi, "100%")
    .replace(/\b(\d+)\s+percent\b/gi, "$1%")
    .replace(/\b(?:a\s*q\s*l|equal)\s*(\d+(?:\.\d+)?)\b/gi, "AQL $1")
    .replace(/\b(?:f\s*o\s*b)\b/gi, "FOB")
    .replace(/\b(?:p\s*o\s*m)\b/gi, "POM")
    .replace(/\b(?:b\s*o\s*m)\b/gi, "BOM")
    .replace(/\b(?:s\s*a\s*m)\b/gi, "SAM")
    .replace(/\b(?:s\s*t\s*r)\b/gi, "STR")
    .replace(/\s+/g, " ")
    .trim();
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { ok: false, error: "GEMINI_API_KEY is missing in .env.local." },
        { status: 500 }
      );
    }

    const formData = await req.formData();
    const audioFile = formData.get("audio");
    const language = String(formData.get("language") || "English").trim();

    if (!(audioFile instanceof Blob) || audioFile.size === 0) {
      return NextResponse.json(
        { ok: false, error: "No audio recording received." },
        { status: 400 }
      );
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const base64Audio = Buffer.from(arrayBuffer).toString("base64");
    const mimeType =
      audioFile.type && audioFile.type.startsWith("audio/")
        ? audioFile.type.split(";")[0]
        : "audio/webm";

    const instruction = [
      "Transcribe the spoken audio accurately.",
      `Primary expected language: ${language} (speaker may also mix English apparel terms).`,
      `Write ${language} words in standard ${language} script/orthography, and preserve English technical terms (GSM, yarn count, AQL, POM, BOM, FOB, SAM, STR, CM2, INR) in English.`,
      "CRITICAL: Render ALL numbers as Western Arabic digits (0-9) (e.g., 250, 100%, 20s, 1000) — never native script numerals or spelled-out numbers.",
      "Return ONLY the clean transcript text with no quotes, labels, or commentary.",
    ].join(" ");

    const candidates = [
      "gemini-3.8-flash",
      "gemini-3.5-flash",
      "gemini-3.5-flash-lite",
      "gemini-flash-latest",
    ];

    let hitQuota429 = false;

    for (const model of candidates) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          model
        )}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(20000),
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  { text: instruction },
                  { inlineData: { mimeType, data: base64Audio } },
                ],
              },
            ],
            generationConfig: { temperature: 0.1, maxOutputTokens: 600 },
          }),
        });
        if (!res.ok) {
          if (res.status === 429) {
            hitQuota429 = true;
          }
          continue;
        }
        const json = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const transcript = normalizeNumerals(rawText);
        if (transcript) {
          return NextResponse.json({
            ok: true,
            transcript,
            language,
            provider: `gemini:${model}`,
          });
        }
      } catch {
        continue;
      }
    }

    if (hitQuota429) {
      return NextResponse.json(
        {
          ok: false,
          error: `Gemini STT quota (429) reached while transcribing ${language}. Please try again shortly.`,
        },
        { status: 429 }
      );
    }

    return NextResponse.json(
      {
        ok: false,
        error: `Could not transcribe audio in ${language}. Please try speaking closer to the mic.`,
      },
      { status: 502 }
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Unexpected error in /api/toffee/stt";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}