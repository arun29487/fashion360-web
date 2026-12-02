import { GarmentShape, SketchArtboard, StyleGraph } from "./sketchTypes";
import { buildTechPackSummaryJson } from "./techPackExport";

export interface SavedProjectSnapshot {
  schema: "ALGOSKETCH_STYLEGRAPH_V1";
  savedAt: string;
  styleGraph: StyleGraph;
  seamAllowanceCmById: Record<string, number>;
  sizeRunInput: string;
  gradeStepCm: number;
}

export function triggerProjectJsonDownload(
  graph: StyleGraph,
  seamAllowanceCmById: Record<string, number>,
  sizeRunInput: string,
  gradeStepCm: number
): string {
  const snapshot: SavedProjectSnapshot = {
    schema: "ALGOSKETCH_STYLEGRAPH_V1",
    savedAt: new Date().toISOString(),
    styleGraph: {
      ...graph,
      updatedAt: new Date().toISOString(),
    },
    seamAllowanceCmById,
    sizeRunInput,
    gradeStepCm,
  };
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${graph.styleCode}-project-v${graph.version}.json`;
  link.click();
  URL.revokeObjectURL(url);
  return link.download;
}

export function parseProjectJsonText(
  rawText: string
): SavedProjectSnapshot | null {
  try {
    const parsed = JSON.parse(rawText) as Partial<SavedProjectSnapshot>;
    if (!parsed || typeof parsed !== "object") return null;
    if (
      parsed.schema === "ALGOSKETCH_STYLEGRAPH_V1" &&
      parsed.styleGraph &&
      Array.isArray(parsed.styleGraph.shapes) &&
      Array.isArray(parsed.styleGraph.artboards)
    ) {
      return {
        schema: "ALGOSKETCH_STYLEGRAPH_V1",
        savedAt: String(parsed.savedAt || new Date().toISOString()),
        styleGraph: parsed.styleGraph as StyleGraph,
        seamAllowanceCmById:
          parsed.seamAllowanceCmById && typeof parsed.seamAllowanceCmById === "object"
            ? (parsed.seamAllowanceCmById as Record<string, number>)
            : {},
        sizeRunInput:
          typeof parsed.sizeRunInput === "string" && parsed.sizeRunInput.trim()
            ? parsed.sizeRunInput
            : "XS, S, M, L, XL",
        gradeStepCm:
          typeof parsed.gradeStepCm === "number" && parsed.gradeStepCm > 0
            ? parsed.gradeStepCm
            : 1.5,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function openPrintableFactoryTechPack(
  graph: StyleGraph,
  seamAllowanceCmById: Record<string, number>,
  microBatchUnits = 50
): boolean {
  if (typeof window === "undefined") return false;
  const summary = buildTechPackSummaryJson(
    graph,
    seamAllowanceCmById,
    microBatchUnits
  );

  const sizeHeaders = Array.from(
    new Set(
      summary.pomTable.flatMap((row) => Object.keys(row.gradedSizesCm || {}))
    )
  );

  const pomRowsHtml = summary.pomTable
    .map((row) => {
      const sizeCells = sizeHeaders
        .map((sz) => `<td>${row.gradedSizesCm?.[sz] ?? "-"}</td>`)
        .join("");
      return `<tr>
        <td><strong>${row.pomCode}</strong></td>
        <td>${row.description}</td>
        <td>${row.baseSizeCm}</td>
        <td>&plusmn;${row.toleranceCm}</td>
        ${sizeCells}
      </tr>`;
    })
    .join("");

  const seamRowsHtml =
    summary.seamAllowances.length > 0
      ? summary.seamAllowances
          .map(
            (s) =>
              `<tr><td>${s.shapeName}</td><td>${s.seamAllowanceCm} cm</td></tr>`
          )
          .join("")
      : `<tr><td colspan="2">Default 1.0 cm standard construction allowance</td></tr>`;

  const bomRowsHtml =
    summary.bomItems.length > 0
      ? summary.bomItems
          .map(
            (b) => `<tr>
              <td>${b.category}</td>
              <td>${b.materialName}</td>
              <td>${b.consumptionPerGarment} ${b.unit}</td>
              <td>${b.wastagePct ?? 0}%</td>
              <td>${b.grossPerGarment} ${b.unit}</td>
              <td><strong>${b.batchQty} ${b.unit}</strong></td>
            </tr>`
          )
          .join("")
      : `<tr><td colspan="6">No BOM lines added yet (${microBatchUnits} units batch target)</td></tr>`;

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Tech Pack - ${graph.styleCode}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 24px; color: #111827; font-size: 12px; }
    h1 { margin: 0 0 4px; font-size: 20px; }
    .meta { color: #4b5563; margin-bottom: 16px; }
    h2 { font-size: 14px; margin: 18px 0 6px; border-bottom: 1px solid #d1d5db; padding-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; margin-top: 6px; }
    th, td { border: 1px solid #d1d5db; padding: 6px 8px; text-align: left; }
    th { background: #f3f4f6; }
    @media print { .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="no-print" style="margin-bottom: 12px;">
    <button onclick="window.print()" style="padding: 6px 12px; font-weight: bold; cursor: pointer;">Print / Save as PDF</button>
  </div>
  <h1>${graph.styleCode} — ${graph.styleName}</h1>
  <div class="meta">
    Brand: <strong>${graph.brand}</strong> &bull; Season: <strong>${graph.season}</strong> &bull;
    Category: ${graph.category} &bull; SAM: ${graph.samMinutes} min &bull;
    Target FOB: Rs. ${graph.fobCostInr} &bull; Batch: ${microBatchUnits} pcs
  </div>

  <h2>1. Seam Allowances</h2>
  <table>
    <thead><tr><th>Pattern Piece</th><th>Seam Allowance</th></tr></thead>
    <tbody>${seamRowsHtml}</tbody>
  </table>

  <h2>2. Graded POM Measurement Table (cm)</h2>
  <table>
    <thead>
      <tr>
        <th>POM</th>
        <th>Description</th>
        <th>Base</th>
        <th>Tol</th>
        ${sizeHeaders.map((sz) => `<th>${sz}</th>`).join("")}
      </tr>
    </thead>
    <tbody>${pomRowsHtml}</tbody>
  </table>

  <h2>3. Bill of Materials (${microBatchUnits}-Unit Batch)</h2>
  <table>
    <thead>
      <tr>
        <th>Category</th>
        <th>Material</th>
        <th>Net / pc</th>
        <th>Wastage</th>
        <th>Gross / pc</th>
        <th>Batch Qty</th>
      </tr>
    </thead>
    <tbody>${bomRowsHtml}</tbody>
  </table>
</body>
</html>`;

  const win = window.open("", "_blank", "noopener,noreferrer");
  if (!win) return false;
  win.document.open();
  win.document.write(html);
  win.document.close();
  return true;
}

export function triggerArtboardPngDownload(
  artboard: SketchArtboard,
  shapes: GarmentShape[],
  styleCode: string,
  isLightTheme = false
): string {
  const boardShapes = shapes.filter(
    (s) => s.artboardId === artboard.id && s.visible
  );
  const bg = isLightTheme ? "#ffffff" : "#0f172a";
  const body = boardShapes
    .map((s) => {
      const x = s.x ?? 0;
      const y = s.y ?? 0;
      const w = Math.max(4, Math.abs(s.w ?? 40));
      const h = Math.max(4, Math.abs(s.h ?? 40));
      if (s.kind === "ellipse") {
        return `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2}" ry="${
          h / 2
        }" fill="${s.fill}" stroke="${s.stroke}" stroke-width="${s.strokeWidth}" />`;
      }
      if (s.kind === "line" || s.kind === "stitch" || s.kind === "grainline") {
        return `<line x1="${x}" y1="${y}" x2="${x + w}" y2="${
          y + h
        }" stroke="${s.stroke}" stroke-width="${s.strokeWidth}" />`;
      }
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${
        s.cornerRadius ?? 0
      }" fill="${s.fill}" stroke="${s.stroke}" stroke-width="${s.strokeWidth}" />`;
    })
    .join("\n");

  const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" width="${artboard.width}" height="${artboard.height}" viewBox="0 0 ${artboard.width} ${artboard.height}"><rect width="100%" height="100%" fill="${bg}" />${body}</svg>`;
  const fileName = `${styleCode}-${artboard.kind.toLowerCase()}.png`;

  if (typeof document !== "undefined") {
    const img = new Image();
    const svgBlob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const svgUrl = URL.createObjectURL(svgBlob);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = artboard.width;
      canvas.height = artboard.height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        canvas.toBlob((pngBlob) => {
          if (!pngBlob) return;
          const pngUrl = URL.createObjectURL(pngBlob);
          const a = document.createElement("a");
          a.href = pngUrl;
          a.download = fileName;
          a.click();
          URL.revokeObjectURL(pngUrl);
        }, "image/png");
      }
      URL.revokeObjectURL(svgUrl);
    };
    img.src = svgUrl;
  }

  return fileName;
}

export function buildDxfR12String(
  artboard: SketchArtboard,
  shapes: GarmentShape[]
): string {
  const boardShapes = shapes.filter(
    (s) => s.artboardId === artboard.id && s.visible
  );
  const toDxfY = (svgY: number) => Number((artboard.height - svgY).toFixed(2));
  const lines: string[] = [
    "0",
    "SECTION",
    "2",
    "HEADER",
    "9",
    "$ACADVER",
    "1",
    "AC1009",
    "0",
    "ENDSEC",
    "0",
    "SECTION",
    "2",
    "ENTITIES",
  ];

  for (const sh of boardShapes) {
    const x = sh.x ?? 0;
    const y = sh.y ?? 0;
    const w = Math.max(4, Math.abs(sh.w ?? 40));
    const h = Math.max(4, Math.abs(sh.h ?? 40));
    const layer = (sh.layerId || "PATTERN").replace(/[^a-zA-Z0-9_-]/g, "_");

    if (sh.kind === "line" || sh.kind === "stitch" || sh.kind === "grainline") {
      lines.push(
        "0",
        "LINE",
        "8",
        layer,
        "10",
        x.toFixed(2),
        "20",
        toDxfY(y).toString(),
        "11",
        (x + w).toFixed(2),
        "21",
        toDxfY(y + h).toString()
      );
    } else if (sh.kind === "ellipse") {
      const cx = x + w / 2;
      const cy = y + h / 2;
      const r = Math.max(2, (w + h) / 4);
      lines.push(
        "0",
        "CIRCLE",
        "8",
        layer,
        "10",
        cx.toFixed(2),
        "20",
        toDxfY(cy).toString(),
        "40",
        r.toFixed(2)
      );
    } else if (sh.kind === "path" && sh.anchors && sh.anchors.length >= 2) {
      lines.push(
        "0",
        "POLYLINE",
        "8",
        layer,
        "66",
        "1",
        "70",
        sh.closed !== false ? "1" : "0"
      );
      for (const anc of sh.anchors) {
        const px = x + anc.point.x;
        const py = y + anc.point.y;
        lines.push(
          "0",
          "VERTEX",
          "8",
          layer,
          "10",
          px.toFixed(2),
          "20",
          toDxfY(py).toString()
        );
      }
      lines.push("0", "SEQEND", "8", layer);
    } else {
      const pts: Array<[number, number]> = [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ];
      lines.push("0", "POLYLINE", "8", layer, "66", "1", "70", "1");
      for (const [px, py] of pts) {
        lines.push(
          "0",
          "VERTEX",
          "8",
          layer,
          "10",
          px.toFixed(2),
          "20",
          toDxfY(py).toString()
        );
      }
      lines.push("0", "SEQEND", "8", layer);
    }

    if (sh.text || sh.pomCode) {
      const label = (sh.text || sh.pomCode || sh.name).replace(/[\r\n]+/g, " ");
      lines.push(
        "0",
        "TEXT",
        "8",
        layer,
        "10",
        x.toFixed(2),
        "20",
        toDxfY(y - 6).toString(),
        "40",
        "8",
        "1",
        label
      );
    }
  }

  lines.push("0", "ENDSEC", "0", "EOF");
  return lines.join("\n");
}

export function triggerDxfR12Download(
  artboard: SketchArtboard,
  shapes: GarmentShape[],
  styleCode: string
): string {
  const dxfContent = buildDxfR12String(artboard, shapes);
  const blob = new Blob([dxfContent], {
    type: "application/dxf;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${styleCode}-${artboard.kind.toLowerCase()}.dxf`;
  link.click();
  URL.revokeObjectURL(url);
  return link.download;
}
