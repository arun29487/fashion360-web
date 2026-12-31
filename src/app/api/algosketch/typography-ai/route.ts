import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const styleName = String(body?.styleName || "Drop-Shoulder Crew Tee");
    const category = String(body?.category || "Lounge & Knitwear");
    const brief = String(body?.brief || "Minimalist Korean streetwear graphic");
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ concepts: [] }, { status: 200 });
    }

    const prompt = [
      "You are an apparel graphic & typography director for Fashion 360.",
      `Style: ${styleName} | Category: ${category} | Brief: ${brief}`,
      "Return ONLY valid JSON with key `concepts` (array of 3 objects).",
      "Each object must have: id, placement (CHEST_GRAPHIC|BACK_GRAPHIC|NECKBAND_LABEL|SLEEVE_HIT), headline, subline, curvePreset (NONE|ARCH_UP|ARCH_DOWN|NECKBAND_CURVE|WAVE), recommendedFontSize (number 9..24), letterSpacingPx (number 0..4), printTechnique (string).",
    ].join("\n");

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" },
        }),
      }
    );

    if (!geminiRes.ok) {
      return NextResponse.json({ concepts: [] }, { status: 200 });
    }

    const raw = await geminiRes.json();
    const text =
      raw?.candidates?.[0]?.content?.parts?.[0]?.text ?? "{\"concepts\":[]}";
    const parsed = JSON.parse(text);
    return NextResponse.json({
      concepts: Array.isArray(parsed?.concepts) ? parsed.concepts : [],
    });
  } catch {
    return NextResponse.json({ concepts: [] }, { status: 200 });
  }
}
