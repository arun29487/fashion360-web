import { NextRequest, NextResponse } from "next/server";

export interface VisionPoint {
  x: number;
  y: number;
  smooth?: boolean;
}

export interface VisionCadPart {
  name: string;
  partType:
    | "BODICE"
    | "BOTTOM"
    | "SLEEVE"
    | "COLLAR_NECKLINE"
    | "PLACKET_LINE"
    | "POCKET"
    | "BELT_WAISTBAND"
    | "TRIM_RUFFLE"
    | "SEAM_DETAIL";
  closed: boolean;
  fillHex: string;
  strokeHex: string;
  dashed?: boolean;
  points: VisionPoint[];
}

export interface VisionGarmentLook {
  lookTitle: string;
  category: string;
  halfChestCm: number;
  hpsLengthCm: number;
  shoulderCm: number;
  sleeveCm: number;
  neckDropCm: number;
  parts: VisionCadPart[];
  buttons: Array<{ x: number; y: number; radius?: number; colorHex?: string }>;
}

export interface VisionGarmentFlatResponse {
  looks: VisionGarmentLook[];
}

const VISION_MODELS = ["gemini-2.5-flash", "gemini-2.5-pro"];

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const imageDataUrl =
      typeof body?.imageDataUrl === "string" ? body.imageDataUrl : "";
    if (!imageDataUrl.startsWith("data:image/")) {
      return NextResponse.json(
        { error: "Missing imageDataUrl" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY not configured in .env.local" },
        { status: 503 }
      );
    }

    const match = imageDataUrl.match(
      /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/
    );
    if (!match) {
      return NextResponse.json(
        { error: "Invalid data URL" },
        { status: 400 }
      );
    }

    const mimeType = match[1];
    const base64Data = match[2];

    const prompt = [
      "You are a senior apparel CAD technical flat illustrator (Adobe Illustrator / CLO 3D flat sketch expert).",
      "Inspect ALL garments/outfits shown in this image. If 1 model is shown, return 1 look. If 2 or 3 models are shown side by side, return 2 or 3 separate looks (one per model/outfit).",
      "Ignore human bodies, faces, hair, backgrounds, and footwear. Draw ONLY clean, symmetrical 2D technical garment flat sketches normalized to a 0..1000 coordinate box per look (x=500 is Center Front axis, y=50 is top neckline/collar, y=950 is bottom hem of the outfit).",
      "CRITICAL: Do NOT draw a single crude outer blob! Break each garment look into separate, crisp, detailed CAD flat parts:",
      "- Separate top bodice vs. bottom (shorts, trousers, or flared maxi skirt) as distinct closed polygons.",
      "- Separate left & right sleeves (short sleeves, bell/gathered cuffs, or sleeveless straps).",
      "- Collar / lapels / V-neck facing / mock-neck band as distinct closed shapes.",
      "- Patch pockets, waist tabs, tie belts, or chest bows as separate shapes.",
      "- Open technical construction lines (closed: false) for center-front button plackets, contrast piping, ruffle/lace hem borders, princess seams, or pleats.",
      "- Exact button positions (x, y) along plackets or waist tabs.",
      "Use clean light CAD flat fills (e.g. #FAF7F0, #E5E7EB, #D6D3D1, #FDE8E8) and crisp dark technical outlines (#1E293B) or contrast piping colors seen in the garment.",
      "Return ONLY raw valid JSON matching this schema:",
      "{",
      '  "looks": [',
      "    {",
      '      "lookTitle": "Notched-Collar Pajama Set",',
      '      "category": "Loungewear",',
      '      "halfChestCm": 52,',
      '      "hpsLengthCm": 66,',
      '      "shoulderCm": 44,',
      '      "sleeveCm": 22,',
      '      "neckDropCm": 14,',
      '      "parts": [',
      '        { "name": "Top Bodice", "partType": "BODICE", "closed": true, "fillHex": "#FAF6EE", "strokeHex": "#1E293B", "points": [{"x":420,"y":70},{"x":500,"y":190},{"x":580,"y":70},{"x":640,"y":95},{"x":625,"y":460},{"x":375,"y":460},{"x":360,"y":95}] }',
      "      ],",
      '      "buttons": [ { "x": 500, "y": 220, "radius": 4, "colorHex": "#1E293B" } ]',
      "    }",
      "  ]",
      "}",
    ].join("\n");

    let lastError = "Vision model unavailable";

    for (const model of VISION_MODELS) {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
          apiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: prompt },
                  {
                    inline_data: {
                      mime_type: mimeType,
                      data: base64Data,
                    },
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.15,
              responseMimeType: "application/json",
            },
          }),
        }
      );

      if (!geminiRes.ok) {
        const errTxt = await geminiRes.text();
        lastError = `${model}: ${errTxt.slice(0, 220)}`;
        continue;
      }

      const payload = await geminiRes.json();
      const rawText: string =
        payload?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
      const cleanedJson = rawText
        .replace(/^```json\s*/i, "")
        .replace(/```\s*$/i, "")
        .trim();

      try {
        const parsed = JSON.parse(cleanedJson) as VisionGarmentFlatResponse;
        if (Array.isArray(parsed.looks) && parsed.looks.length > 0) {
          return NextResponse.json(parsed);
        }
        lastError = `${model}: no garment looks returned`;
      } catch {
        lastError = `${model}: invalid JSON returned`;
      }
    }

    return NextResponse.json({ error: lastError }, { status: 502 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Vision CAD flat error" },
      { status: 500 }
    );
  }
}