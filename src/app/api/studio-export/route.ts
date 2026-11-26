import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const DEFAULT_EXPORT_DIR =
  process.env.STUDIO_EXPORT_DIR || "F:\\AlgowearStudio\\exports";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawName =
      typeof body?.fileName === "string"
        ? body.fileName
        : typeof body?.filename === "string"
        ? body.filename
        : `studio-export-${Date.now()}.json`;
    const safeName = path.basename(rawName).replace(/[^a-zA-Z0-9._-]/g, "_");
    const rawSub =
      typeof body?.subfolder === "string" ? body.subfolder.trim() : "";
    const safeSub = rawSub
      ? path.basename(rawSub).replace(/[^a-zA-Z0-9._-]/g, "_")
      : "";

    const baseDir =
      typeof body?.baseDir === "string" && body.baseDir.trim().length > 0
        ? body.baseDir.trim()
        : DEFAULT_EXPORT_DIR;

    const content =
      typeof body?.content === "string"
        ? body.content
        : JSON.stringify(body?.payload ?? body ?? {}, null, 2);

    const targetDir = safeSub ? path.join(baseDir, safeSub) : baseDir;
    await fs.mkdir(targetDir, { recursive: true });
    const fullPath = path.join(targetDir, safeName);
    await fs.writeFile(fullPath, content, "utf8");

    return NextResponse.json({
      ok: true,
      file: safeName,
      savedPath: fullPath,
      savedTo: fullPath,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Export failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
