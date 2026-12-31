import { NextRequest, NextResponse } from "next/server";

interface RenderRequestBody {
  blockName?: string;
  designSpec?: {
    blockName?: string;
    colorsUsed?: string[];
  };
  fabric?: {
    colorHex?: string;
    textureHint?: string;
  };
}

function hexToColorName(hex?: string): string {
  if (!hex) return "slate blue";
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return "slate blue";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return "slate blue";

  if (r > 230 && g > 230 && b > 230) return "off-white";
  if (r < 45 && g < 45 && b < 45) return "black";
  if (b > r + 40 && g > r + 20) return "sky blue";
  if (b > r + 25) return "slate blue";
  if (g > r + 25 && g > b + 20) return "sage green";
  if (r > g + 40 && r > b + 40) return "terracotta red";
  if (r > 190 && g > 160 && b < 140) return "warm beige";
  return "slate blue";
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as RenderRequestBody;
    const garmentName =
      body.designSpec?.blockName || body.blockName || "Unisex Knit Camp Shirt";
    const colorDesc = hexToColorName(
      body.fabric?.colorHex || body.designSpec?.colorsUsed?.[0]
    );
    const texture = body.fabric?.textureHint || "soft cotton jersey";

    const isCamp = /camp\s*shirt/i.test(garmentName);
    const detail = isCamp
      ? "open camp collar, no buttons, short sleeves, straight hem"
      : "clean seams, full garment from top to bottom hem";

    const prompt = `ghost mannequin 3D product photo of full ${garmentName} in ${colorDesc} ${texture}, ${detail}, entire garment centered with margin around collar sleeves and bottom hem, invisible mannequin, hollow neck opening, no head, no face, no person, plain light grey studio background, soft lighting`;

    const encodedPrompt = encodeURIComponent(prompt);
    const seed = Math.floor(Math.random() * 100000);
    const url = `https://image.pollinations.ai/prompt/${encodedPrompt}?model=flux&width=768&height=1024&seed=${seed}&nologo=true`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);

    const imgRes = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!imgRes.ok) {
      return NextResponse.json(
        { error: `Cloud render service returned ${imgRes.status}` },
        { status: 502 }
      );
    }

    const arrayBuffer = await imgRes.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    const contentType = imgRes.headers.get("content-type") || "image/jpeg";

    return NextResponse.json({
      renderJobId: `cloud3d_${Date.now()}`,
      status: "complete",
      imageUrl: `data:${contentType};base64,${base64}`,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Cloud 3D render failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}