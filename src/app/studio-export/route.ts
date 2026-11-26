import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const EXPORT_DIR = "F:\\AlgowearStudio\\exports";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawName = typeof body?.filename === "string" ? body.filename : `studio-export-${Date.now()}.json`;
    const safeName = path.basename(rawName).replace(/[^a-zA-Z0-9._-]/g, "_");
    const content =
      typeof body?.content === "string"
        ? body.content
        : JSON.stringify(body?.payload ?? body ?? {}, null, 2);

    await fs.mkdir(EXPORT_DIR, { recursive: true });
    const fullPath = path.join(EXPORT_DIR, safeName);
    await fs.writeFile(fullPath, content, "utf8");

    return NextResponse.json({
      ok: true,
      file: safeName,
      savedTo: fullPath,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Export failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
