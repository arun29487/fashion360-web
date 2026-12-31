import { buildSvgPathD } from "./canvasGeometry";
import { GarmentShape, SketchArtboard, StyleGraph } from "./sketchTypes";

export function buildTechPackSummaryJson(
  graph: StyleGraph,
  seamAllowanceCmById: Record<string, number>,
  microBatchUnits = 50
) {
  const activeSeams = Object.entries(seamAllowanceCmById)
    .filter(([, cm]) => typeof cm === "number" && cm > 0)
    .map(([shapeId, cm]) => {
      const shape = graph.shapes.find((s) => s.id === shapeId);
      return {
        shapeId,
        shapeName: shape?.name ?? shapeId,
        seamAllowanceCm: cm,
      };
    });

  const bomQuantities = graph.bomItems.map(
    ({ unitRateInr: _ignoredRate, ...item }) => {
      const grossPerGarment =
        item.consumptionPerGarment * (1 + (item.wastagePct ?? 0) / 100);
      const batchQty = Number((grossPerGarment * microBatchUnits).toFixed(2));
      return {
        ...item,
        grossPerGarment: Number(grossPerGarment.toFixed(4)),
        microBatchUnits,
        batchQty,
      };
    }
  );

  return {
    exportedAt: new Date().toISOString(),
    styleCode: graph.styleCode,
    styleName: graph.styleName,
    brand: graph.brand,
    category: graph.category,
    season: graph.season,
    lifecycleStage: graph.lifecycleStage,
    moqUnits: graph.moqUnits,
    samMinutes: graph.samMinutes,
    fobCostInr: graph.fobCostInr,
    microBatchUnits,
    artboards: graph.artboards.map((ab) => ({
      id: ab.id,
      label: ab.label,
      width: ab.width,
      height: ab.height,
    })),
    seamAllowances: activeSeams,
    pomTable: graph.pomTable,
    bomItems: bomQuantities,
    shapesCount: graph.shapes.length,
  };
}

function esc(raw: string): string {
  return String(raw ?? "")
    .replace(/[^\x20-\x7E]/g, "-")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function hexToPdfRgb(hex: string | undefined, fallback = "0.18 0.27 0.22"): string {
  if (!hex || !hex.startsWith("#")) return fallback;
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return fallback;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  if ([r, g, b].some((v) => Number.isNaN(v))) return fallback;
  return `${r.toFixed(2)} ${g.toFixed(2)} ${b.toFixed(2)}`;
}

function drawProductionHeader(
  ops: string[],
  graph: StyleGraph,
  pageNum: number,
  totalPages: number,
  sectionSubtitle: string
) {
  const releaseDate = (graph.updatedAt || new Date().toISOString()).slice(0, 10);
  // Outer page border
  ops.push("0.75 0.75 0.75 RG 0.8 w 28 28 539 786 re S");

  // Top brand & title banner
  ops.push("0.12 0.16 0.22 rg 28 776 539 38 re f");
  ops.push(
    `BT /F2 13 Tf 1 1 1 rg 38 797 Td (${esc(
      `${graph.brand.toUpperCase()}  |  PRODUCTION ARTWORK & TECH PACK`
    )}) Tj ET`
  );
  ops.push(
    `BT /F1 8.5 Tf 0.88 0.91 0.95 rg 38 783 Td (${esc(
      `${sectionSubtitle}  •  Page ${pageNum} of ${totalPages}`
    )}) Tj ET`
  );

  // Metadata grid box (matches buyer tech pack header)
  ops.push("0.97 0.97 0.96 rg 28 720 539 56 re f");
  ops.push("0.75 0.75 0.75 RG 0.6 w 28 720 539 56 re S");
  ops.push("28 748 m 567 748 l S");
  ops.push("215 720 m 215 776 l S");
  ops.push("395 720 m 395 776 l S");

  ops.push(`BT /F2 7.5 Tf 0.35 0.35 0.35 rg 36 765 Td (RELEASE DATE:) Tj ET`);
  ops.push(`BT /F1 8.5 Tf 0 0 0 rg 104 765 Td (${esc(releaseDate)}) Tj ET`);

  ops.push(`BT /F2 7.5 Tf 0.35 0.35 0.35 rg 223 765 Td (PRODUCT CATEGORY:) Tj ET`);
  ops.push(`BT /F1 8.5 Tf 0 0 0 rg 312 765 Td (${esc(graph.category)}) Tj ET`);

  ops.push(`BT /F2 7.5 Tf 0.35 0.35 0.35 rg 403 765 Td (SEASON:) Tj ET`);
  ops.push(`BT /F1 8.5 Tf 0 0 0 rg 445 765 Td (${esc(graph.season)}) Tj ET`);

  ops.push(`BT /F2 7.5 Tf 0.35 0.35 0.35 rg 36 737 Td (VENDOR / UNIT:) Tj ET`);
  ops.push(`BT /F1 8.5 Tf 0 0 0 rg 104 737 Td (${esc(`${graph.brand} (Tiruppur)`)}) Tj ET`);

  ops.push(`BT /F2 7.5 Tf 0.35 0.35 0.35 rg 223 737 Td (DESCRIPTION:) Tj ET`);
  ops.push(`BT /F1 8.5 Tf 0 0 0 rg 286 737 Td (${esc(graph.styleName.slice(0, 22))}) Tj ET`);

  ops.push(`BT /F2 7.5 Tf 0.35 0.35 0.35 rg 403 737 Td (STYLE NO:) Tj ET`);
  ops.push(`BT /F2 9 Tf 0 0 0 rg 450 737 Td (${esc(graph.styleCode)}) Tj ET`);

  // Standard buyer compliance line
  ops.push(
    `BT /F1 7 Tf 0.35 0.35 0.35 rg 36 709 Td (${esc(
      "All efforts should be made to match materials specified or find comparable substitute subject to QA approval."
    )}) Tj ET`
  );
  ops.push("0 0 0 rg 0 0 0 RG");
}

function drawArtboardFlatPreview(
  ops: string[],
  artboard: SketchArtboard | undefined,
  shapes: GarmentShape[],
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  caption: string
) {
  ops.push("1 1 1 rg 0.78 0.78 0.78 RG 0.7 w");
  ops.push(`${boxX} ${boxY} ${boxW} ${boxH} re B`);
  ops.push("0.95 0.96 0.97 rg");
  ops.push(`${boxX} ${boxY + boxH - 18} ${boxW} 18 re f`);
  ops.push(
    `BT /F2 8 Tf 0.15 0.2 0.25 rg ${boxX + 8} ${boxY + boxH - 12} Td (${esc(
      caption
    )}) Tj ET`
  );

  if (!artboard) return;
  const boardShapes = shapes.filter(
    (s) => s.artboardId === artboard.id && s.visible
  );
  const pad = 16;
  const innerW = boxW - pad * 2;
  const innerH = boxH - 26 - pad;
  const scale = Math.min(
    innerW / Math.max(1, artboard.width),
    innerH / Math.max(1, artboard.height)
  );
  const offsetX = boxX + pad + (innerW - artboard.width * scale) / 2;
  const offsetY = boxY + pad + (innerH - artboard.height * scale) / 2;

  const toPdfX = (sx: number) => Number((offsetX + sx * scale).toFixed(2));
  const toPdfY = (sy: number) =>
    Number((offsetY + (artboard.height - sy) * scale).toFixed(2));

  for (const sh of boardShapes) {
    const strokeRgb = hexToPdfRgb(sh.stroke, "0.12 0.25 0.45");
    ops.push(`${strokeRgb} RG 0.9 w`);
    const x = sh.x ?? 0;
    const y = sh.y ?? 0;
    const w = Math.abs(sh.w ?? 40);
    const h = Math.abs(sh.h ?? 40);

    if (sh.kind === "path" && sh.anchors && sh.anchors.length > 1) {
      sh.anchors.forEach((anc, idx) => {
        const px = toPdfX(x + anc.point.x);
        const py = toPdfY(y + anc.point.y);
        ops.push(idx === 0 ? `${px} ${py} m` : `${px} ${py} l`);
      });
      ops.push(sh.closed !== false ? "h S" : "S");
    } else if (sh.kind === "line" || sh.kind === "stitch" || sh.kind === "grainline") {
      ops.push(
        `${toPdfX(x)} ${toPdfY(y)} m ${toPdfX(x + (sh.w ?? 40))} ${toPdfY(
          y + (sh.h ?? 0)
        )} l S`
      );
    } else {
      const rx = toPdfX(x);
      const ry = toPdfY(y + h);
      const rw = Number((w * scale).toFixed(2));
      const rh = Number((h * scale).toFixed(2));
      ops.push(`${rx} ${ry} ${rw} ${rh} re S`);
    }
  }
  ops.push("0 0 0 RG 0 0 0 rg");
}

function build8PageProductionTechPackPdf(
  graph: StyleGraph,
  seamAllowanceCmById: Record<string, number>,
  microBatchUnits = 50
): Uint8Array {
  const summary = buildTechPackSummaryJson(
    graph,
    seamAllowanceCmById,
    microBatchUnits
  );
  const frontBoard =
    graph.artboards.find((a) => a.kind === "FRONT_FLAT") ?? graph.artboards[0];
  const backBoard =
    graph.artboards.find((a) => a.kind === "BACK_FLAT") ?? graph.artboards[1];
  const detailBoard =
    graph.artboards.find((a) => a.kind === "DETAIL_CALLOUT") ?? frontBoard;

  const swatches =
    graph.swatches.length > 0
      ? graph.swatches.slice(0, 3)
      : [
          {
            id: "sw-a",
            name: "CEMENT MELANGE",
            pantoneCode: "U 2072",
            hex: "#c8c9c7",
            gsm: 220,
            composition: "100% Cotton Pique",
          },
          {
            id: "sw-b",
            name: "CLASSIC NAVY",
            pantoneCode: "U 007",
            hex: "#1b2a4a",
            gsm: 220,
            composition: "100% Cotton Pique",
          },
          {
            id: "sw-c",
            name: "CLEAR SKY",
            pantoneCode: "U 2005",
            hex: "#8ecae6",
            gsm: 220,
            composition: "100% Cotton Pique",
          },
        ];

  const totalPages = 8;
  const pageStreams: string[] = [];

  // PAGE 1: Cover Sheet, Flat Previews & Colorways (A / B / C)
  {
    const ops: string[] = [];
    drawProductionHeader(ops, graph, 1, totalPages, "COVER SHEET & COLORWAYS");
    drawArtboardFlatPreview(
      ops,
      frontBoard,
      graph.shapes,
      38,
      340,
      252,
      355,
      `FRONT VIEW (${frontBoard?.label ?? "Front Flat"})`
    );
    drawArtboardFlatPreview(
      ops,
      backBoard ?? frontBoard,
      graph.shapes,
      305,
      340,
      252,
      355,
      `BACK VIEW (${backBoard?.label ?? "Back Flat"})`
    );

    ops.push(`BT /F2 10 Tf 38 318 Td (COLORWAYS & PROTO SUBMISSION NOTES) Tj ET`);
    swatches.forEach((sw, idx) => {
      const code = ["A", "B", "C"][idx] ?? String(idx + 1);
      const cardX = 38 + idx * 176;
      const cardY = 185;
      ops.push("0.75 0.75 0.75 RG 0.7 w 1 1 1 rg");
      ops.push(`${cardX} ${cardY} 166 122 re B`);
      ops.push(`${hexToPdfRgb(sw.hex)} rg`);
      ops.push(`${cardX + 10} ${cardY + 42} 146 56 re f`);
      ops.push(
        `BT /F2 9.5 Tf 0 0 0 rg ${cardX + 10} ${cardY + 105} Td (${esc(
          `COLORWAY ${code}: ${sw.pantoneCode}`
        )}) Tj ET`
      );
      ops.push(
        `BT /F1 8 Tf 0.2 0.2 0.2 rg ${cardX + 10} ${cardY + 26} Td (${esc(
          sw.name
        )}) Tj ET`
      );
      ops.push(
        `BT /F1 7.5 Tf 0.35 0.35 0.35 rg ${cardX + 10} ${cardY + 13} Td (${esc(
          `${sw.composition || "100% Cotton"} • ${sw.gsm} GSM`
        )}) Tj ET`
      );
    });

    ops.push("0.98 0.96 0.90 rg 0.8 0.75 0.6 RG 38 48 519 120 re B");
    ops.push(
      `BT /F2 9 Tf 0.1 0.1 0.1 rg 48 150 Td (PROTO & SHRINKAGE ALLOWANCE NOTES:) Tj ET`
    );
    ops.push(
      `BT /F1 8.5 Tf 48 134 Td (- SUBMIT PROTO SAMPLE IN AVAILABLE COLORWAY WITH MATCHING TRIM & THREAD.) Tj ET`
    );
    ops.push(
      `BT /F1 8.5 Tf 48 118 Td (- GARMENT LENGTH & CHEST TO BE RETAINED AS PER BUYER SPEC AFTER WASHING.) Tj ET`
    );
    ops.push(
      `BT /F1 8.5 Tf 48 102 Td (- PLEASE ADD FABRIC SHRINKAGE ALLOWANCE PRIOR TO BULK MARKER CUTTING.) Tj ET`
    );
    ops.push(
      `BT /F1 8.5 Tf 48 86 Td (- TARGET SAM: ${graph.samMinutes} MIN  |  TARGET FOB: INR ${graph.fobCostInr}  |  MOQ: ${graph.moqUnits} PCS  |  BATCH: ${microBatchUnits} PCS) Tj ET`
    );

    pageStreams.push(ops.join("\n"));
  }

  // PAGE 2: Technical Details, Construction Callouts & BOM / Trim Table
  {
    const ops: string[] = [];
    drawProductionHeader(
      ops,
      graph,
      2,
      totalPages,
      "TECHNICAL DETAILS, CONSTRUCTION CALLOUTS & TRIMS"
    );
    drawArtboardFlatPreview(
      ops,
      frontBoard,
      graph.shapes,
      38,
      365,
      245,
      330,
      "CONSTRUCTION CALLOUT DIAGRAM (FRONT)"
    );
    drawArtboardFlatPreview(
      ops,
      backBoard ?? frontBoard,
      graph.shapes,
      38,
      46,
      245,
      305,
      "CONSTRUCTION CALLOUT DIAGRAM (BACK)"
    );

    // Right-hand Technical Details & Trims Schedule Table
    const tx = 295;
    const tw = 262;
    let ty = 677;
    ops.push("0.15 0.22 0.28 rg");
    ops.push(`${tx} ${ty} ${tw} 18 re f`);
    ops.push(
      `BT /F2 8.5 Tf 1 1 1 rg ${tx + 8} ${ty + 5} Td (TECHNICAL DETAILS & TRIM SPECIFICATION) Tj ET`
    );
    ty -= 18;

    const specRows: Array<[string, string]> = [
      ["SAMPLE SIZE", "M (BASE SIZE)"],
      ["BODY FABRIC", `${swatches[0]?.composition || "100% Cotton"} (${swatches[0]?.gsm || 220} GSM)`],
      ["TRIM 1", "MAIN LABEL & SIZE LABEL AT CB NECK"],
      ["TRIM 2", "PLACKET EDGE STITCH (0.875\" FINISHED WIDTH)"],
      ["TRIM 3", "SLEEVE HEM 3/4\" SELF FOLD FLATLOCK"],
      ["TRIM 4", "BOTTOM HEM 1\" SELF FOLD 3-THREAD FLATLOCK"],
      ["TRIM 5", "CHEST MOTIF / EMBROIDERY (8.50\" FROM HPS)"],
      ["WASH CARE", "WOVEN WASH CARE ON WEARER'S L.H.S SEAM"],
      ["SEWING THREAD", "DTM TO BASE COLOR / 80s SPUN POLY"],
      ["BUTTON THREAD", "DTM TO BUTTON COLOR (LOCKSTITCH)"],
      ["WASH DETAILS", "SILICON SOFTENER (SUBJECT TO APPROVAL)"],
      ["PATTERN BLOCK", `${graph.styleCode} MASTER CAD BLOCK`],
    ];

    for (const [k, v] of specRows) {
      ops.push("0.78 0.78 0.78 RG 0.5 w 1 1 1 rg");
      ops.push(`${tx} ${ty} ${tw} 22 re B`);
      ops.push(`${tx + 88} ${ty} m ${tx + 88} ${ty + 22} l S`);
      ops.push(`BT /F2 7 Tf 0.2 0.2 0.2 rg ${tx + 5} ${ty + 8} Td (${esc(k)}) Tj ET`);
      ops.push(`BT /F1 7 Tf 0 0 0 rg ${tx + 93} ${ty + 8} Td (${esc(v.slice(0, 34))}) Tj ET`);
      ty -= 22;
    }

    // Active Seam Allowances sub-table
    ty -= 8;
    ops.push("0.92 0.95 0.93 rg 0.6 0.75 0.65 RG");
    ops.push(`${tx} ${ty} ${tw} 18 re B`);
    ops.push(`BT /F2 8 Tf 0.1 0.3 0.2 rg ${tx + 8} ${ty + 5} Td (ACTIVE SEAM ALLOWANCES) Tj ET`);
    ty -= 18;
    const seamList =
      summary.seamAllowances.length > 0
        ? summary.seamAllowances.slice(0, 7)
        : [{ shapeId: "std", shapeName: "All Pattern Seams (Standard)", seamAllowanceCm: 1.0 }];
    for (const s of seamList) {
      ops.push("0.8 0.8 0.8 RG 1 1 1 rg");
      ops.push(`${tx} ${ty} ${tw} 18 re B`);
      ops.push(
        `BT /F1 7.5 Tf 0 0 0 rg ${tx + 6} ${ty + 5} Td (${esc(
          `${s.shapeName.slice(0, 28)}: ${s.seamAllowanceCm.toFixed(1)} cm`
        )}) Tj ET`
      );
      ty -= 18;
    }

    pageStreams.push(ops.join("\n"));
  }

  // PAGE 3: Internal Labels Artwork & Fold/Sew Lines
  {
    const ops: string[] = [];
    drawProductionHeader(
      ops,
      graph,
      3,
      totalPages,
      "INTERNAL BRAND LABELS, FOLD LINES & CARE SPECIFICATIONS"
    );

    // Main Label Box
    ops.push("0.75 0.75 0.75 RG 1 1 1 rg 38 470 519 220 re B");
    ops.push(`BT /F2 10 Tf 0 0 0 rg 50 672 Td (1. WOVEN MAIN LABEL (VIEW BEFORE STITCH - 68MM X 24MM)) Tj ET`);
    ops.push("0.15 0.2 0.28 rg 170 535 255 88 re f");
    ops.push("0.95 0.75 0.2 RG 1 w [4 3] 0 d 176 541 243 76 re S [] 0 d");
    ops.push(`BT /F2 14 Tf 1 1 1 rg 215 580 Td (${esc(graph.brand.toUpperCase())}) Tj ET`);
    ops.push(`BT /F1 8.5 Tf 0.85 0.88 0.92 rg 235 562 Td (EST. QUALITY APPAREL) Tj ET`);
    ops.push(`BT /F1 8 Tf 0.3 0.3 0.3 rg 235 515 Td (<--- 68 mm SEW-LINE WIDTH --->) Tj ET`);

    // Size Label Box
    ops.push("0.75 0.75 0.75 RG 1 1 1 rg 38 270 250 185 re B");
    ops.push(`BT /F2 9.5 Tf 0 0 0 rg 48 437 Td (2. SIZE TAB LABEL (17.5MM)) Tj ET`);
    ops.push("0.95 0.95 0.95 rg 0.3 0.3 0.3 RG 128 320 70 85 re B");
    ops.push("0.9 0.2 0.2 RG [3 2] 0 d 128 388 m 198 388 l S [] 0 d");
    ops.push(`BT /F2 14 Tf 0 0 0 rg 156 352 Td (M) Tj ET`);
    ops.push(`BT /F1 7.5 Tf 0.3 0.3 0.3 rg 72 292 Td (AVAILABLE RUN: S / M / L / XL / XXL) Tj ET`);

    // Wash Care Label Box
    ops.push("0.75 0.75 0.75 RG 1 1 1 rg 304 270 253 185 re B");
    ops.push(`BT /F2 9.5 Tf 0 0 0 rg 314 437 Td (3. WASH CARE LABEL (WEARER LHS)) Tj ET`);
    ops.push("0.98 0.98 0.98 rg 0.3 0.3 0.3 RG 365 292 130 130 re B");
    ops.push(`BT /F2 8 Tf 0 0 0 rg 392 404 Td (MADE IN INDIA) Tj ET`);
    ops.push(`BT /F1 7.5 Tf 395 390 Td (100% COTTON) Tj ET`);
    ops.push(`BT /F1 7 Tf 376 370 Td (MACHINE WASH COLD) Tj ET`);
    ops.push(`BT /F1 7 Tf 376 356 Td (WASH WITH LIKE COLORS) Tj ET`);
    ops.push(`BT /F1 7 Tf 376 342 Td (TUMBLE DRY LOW) Tj ET`);
    ops.push(`BT /F1 7 Tf 376 328 Td (IRON AT MEDIUM HEAT) Tj ET`);
    ops.push(`BT /F1 7 Tf 376 314 Td (DO NOT BLEACH) Tj ET`);

    ops.push("0.96 0.96 0.96 rg 0.75 0.75 0.75 RG 38 55 519 195 re B");
    ops.push(`BT /F2 9.5 Tf 0 0 0 rg 50 230 Td (LABEL PLACEMENT & STITCHING TOLERANCE:) Tj ET`);
    ops.push(`BT /F1 8.5 Tf 50 210 Td (- CENTER BACK NECK MAIN LABEL SEWN WITH DTM SINGLE-NEEDLE LOCKSTITCH.) Tj ET`);
    ops.push(`BT /F1 8.5 Tf 50 192 Td (- SIZE TAB INSERTED CENTRALLY UNDER BOTTOM FOLD OF MAIN LABEL.) Tj ET`);
    ops.push(`BT /F1 8.5 Tf 50 174 Td (- WASH CARE LOOP LABEL ATTACHED 4.0\" ABOVE BOTTOM HEM ON LEFT SIDE SEAM.) Tj ET`);

    pageStreams.push(ops.join("\n"));
  }

  // PAGE 4: Moon Patch & Neckline Construction Detail
  {
    const ops: string[] = [];
    drawProductionHeader(
      ops,
      graph,
      4,
      totalPages,
      "MOON PATCH & NECKLINE CONSTRUCTION DETAIL"
    );
    drawArtboardFlatPreview(
      ops,
      detailBoard,
      graph.shapes,
      38,
      255,
      519,
      435,
      "NECKLINE, COLLAR STAND & MOON PATCH DETAIL VIEW"
    );
    ops.push("0.97 0.97 0.96 rg 0.75 0.75 0.75 RG 38 55 519 180 re B");
    ops.push(`BT /F2 9.5 Tf 0 0 0 rg 50 215 Td (MOON PATCH & COLLAR CONSTRUCTION NOTES:) Tj ET`);
    ops.push(`BT /F1 8.5 Tf 50 195 Td (- HALF-MOON SELF-FABRIC BACK NECK PATCH TOP-STITCHED 1/16\" EDGE.) Tj ET`);
    ops.push(`BT /F1 8.5 Tf 50 177 Td (- MAIN LABEL CENTERED INSIDE MOON PATCH 0.50\" BELOW COLLAR SEAM.) Tj ET`);
    ops.push(`BT /F1 8.5 Tf 50 159 Td (- REINFORCED SHOULDER TAPE FROM NECK SEAM TO ARMHOLE SEAM.) Tj ET`);
    pageStreams.push(ops.join("\n"));
  }

  // PAGE 5: Embroidery / Print Artwork Placement & Thread Colorways
  {
    const ops: string[] = [];
    drawProductionHeader(
      ops,
      graph,
      5,
      totalPages,
      "EMBROIDERY / GRAPHIC ARTWORK & THREAD COLORWAYS"
    );

    ops.push("0.75 0.75 0.75 RG 1 1 1 rg 38 380 265 310 re B");
    ops.push(`BT /F2 9.5 Tf 0 0 0 rg 50 670 Td (CHEST ARTWORK (ACTUAL SCALE SPEC)) Tj ET`);
    ops.push("0.18 0.27 0.22 rg 115 485 110 95 re f");
    ops.push(`BT /F2 12 Tf 1 1 1 rg 134 528 Td (${esc(graph.brand.slice(0, 10).toUpperCase())}) Tj ET`);
    ops.push(`BT /F1 8 Tf 0.2 0.2 0.2 rg 92 462 Td (WIDTH: 2.00\" / 5.0 CM  •  SATIN STITCH) Tj ET`);
    ops.push(`BT /F1 8 Tf 72 444 Td (SUBJECT TO APPROVAL BASED ON STRIKE-OFF) Tj ET`);

    ops.push("0.75 0.75 0.75 RG 1 1 1 rg 315 380 242 310 re B");
    ops.push(`BT /F2 9.5 Tf 0 0 0 rg 326 670 Td (GRADED PLACEMENT COORDINATES) Tj ET`);
    ops.push(`BT /F1 8.5 Tf 326 642 Td (SIZE S / M / L:) Tj ET`);
    ops.push(`BT /F2 8.5 Tf 326 626 Td (8.50\" FROM HPS  /  4.25\" FROM CF) Tj ET`);
    ops.push(`BT /F1 8.5 Tf 326 596 Td (SIZE XL / XXL:) Tj ET`);
    ops.push(`BT /F2 8.5 Tf 326 580 Td (9.00\" FROM HPS  /  4.50\" FROM CF) Tj ET`);
    ops.push(`BT /F1 8.5 Tf 326 550 Td (SIZE XXXL:) Tj ET`);
    ops.push(`BT /F2 8.5 Tf 326 534 Td (9.50\" FROM HPS  /  4.75\" FROM CF) Tj ET`);

    ops.push(`BT /F2 10 Tf 38 355 Td (ARTWORK THREAD / INK COLORWAYS BY BODY SHADE) Tj ET`);
    swatches.forEach((sw, idx) => {
      const code = ["A", "B", "C"][idx] ?? String(idx + 1);
      const cx = 38 + idx * 176;
      ops.push("0.75 0.75 0.75 RG 1 1 1 rg");
      ops.push(`${cx} 175 166 165 re B`);
      ops.push(`BT /F2 10 Tf 0 0 0 rg ${cx + 12} 320 Td (COLORWAY ${code}) Tj ET`);
      ops.push(`${hexToPdfRgb(sw.hex)} rg`);
      ops.push(`${cx + 35} 245 96 55 re f`);
      ops.push(
        `BT /F1 8 Tf 0.1 0.1 0.1 rg ${cx + 12} 222 Td (${esc(
          `BODY: ${sw.pantoneCode}`
        )}) Tj ET`
      );
      ops.push(
        `BT /F1 8 Tf ${cx + 12} 206 Td (${esc(
          `THREAD: MADEIRA POLY ${1791 + idx * 95}`
        )}) Tj ET`
      );
    });

    pageStreams.push(ops.join("\n"));
  }

  // PAGE 6: Pattern Block & Body Fabric Swatch Reference
  {
    const ops: string[] = [];
    drawProductionHeader(
      ops,
      graph,
      6,
      totalPages,
      "PATTERN BLOCK OUTLINE & BODY FABRIC SWATCH REFERENCE"
    );
    drawArtboardFlatPreview(
      ops,
      frontBoard,
      graph.shapes,
      38,
      250,
      325,
      440,
      `MASTER PATTERN BLOCK (${graph.styleCode})`
    );

    ops.push("0.75 0.75 0.75 RG 1 1 1 rg 378 250 179 440 re B");
    ops.push(`BT /F2 9.5 Tf 0 0 0 rg 388 670 Td (BODY FABRIC SWATCH) Tj ET`);
    ops.push(`${hexToPdfRgb(swatches[0]?.hex)} rg`);
    ops.push("392 470 150 180 re f");
    ops.push("0.5 0.5 0.5 RG 0.6 w 392 470 150 180 re S");
    ops.push(
      `BT /F2 8.5 Tf 0 0 0 rg 392 448 Td (${esc(
        swatches[0]?.name || "PRIMARY BODY KNIT"
      )}) Tj ET`
    );
    ops.push(
      `BT /F1 8 Tf 392 432 Td (${esc(
        `Code: ${swatches[0]?.pantoneCode || "U 2072"}`
      )}) Tj ET`
    );
    ops.push(
      `BT /F1 8 Tf 392 416 Td (${esc(`Weight: ${swatches[0]?.gsm || 220} GSM`)}) Tj ET`
    );
    ops.push(
      `BT /F1 8 Tf 392 400 Td (${esc(
        swatches[0]?.composition || "100% Cotton"
      )}) Tj ET`
    );

    pageStreams.push(ops.join("\n"));
  }

  // PAGES 7 & 8: Graded Point of Measurement (POM) Spec Sheet & BOM
  const sizeHeaders = Array.from(
    new Set(
      summary.pomTable.flatMap((row) => Object.keys(row.gradedSizesCm || {}))
    )
  ).slice(0, 6);
  const resolvedSizes =
    sizeHeaders.length > 0 ? sizeHeaders : ["S", "M", "L", "XL"];

  const pomChunks = [
    summary.pomTable.slice(0, 18),
    summary.pomTable.slice(18),
  ];

  pomChunks.forEach((chunk, chunkIdx) => {
    const pageNo = 7 + chunkIdx;
    const ops: string[] = [];
    drawProductionHeader(
      ops,
      graph,
      pageNo,
      totalPages,
      `GRADED MEASUREMENT SPEC SHEET (POM TABLE - PART ${chunkIdx + 1})`
    );

    let y = 674;
    ops.push("0.15 0.22 0.28 rg 38 670 519 20 re f");
    ops.push(
      `BT /F2 8 Tf 1 1 1 rg 44 ${y} Td (SI) Tj ET`
    );
    ops.push(`BT /F2 8 Tf 1 1 1 rg 72 ${y} Td (POM CODE) Tj ET`);
    ops.push(`BT /F2 8 Tf 1 1 1 rg 148 ${y} Td (POINT OF MEASUREMENT) Tj ET`);
    ops.push(`BT /F2 8 Tf 1 1 1 rg 345 ${y} Td (TOL) Tj ET`);
    ops.push(`BT /F2 8 Tf 1 1 1 rg 388 ${y} Td (BASE) Tj ET`);
    resolvedSizes.forEach((sz, sIdx) => {
      ops.push(
        `BT /F2 8 Tf 1 1 1 rg ${430 + sIdx * 32} ${y} Td (${esc(sz)}) Tj ET`
      );
    });
    y -= 20;

    if (chunk.length === 0 && chunkIdx === 0) {
      ops.push(
        `BT /F1 8.5 Tf 0.2 0.2 0.2 rg 44 ${y} Td (No POM rows defined yet.) Tj ET`
      );
      y -= 20;
    }

    chunk.forEach((row, rIdx) => {
      const si = chunkIdx * 18 + rIdx + 1;
      ops.push(rIdx % 2 === 0 ? "1 1 1 rg" : "0.96 0.97 0.98 rg");
      ops.push("0.82 0.82 0.82 RG 0.5 w");
      ops.push(`38 ${y - 4} 519 20 re B`);
      ops.push(`BT /F1 8 Tf 0 0 0 rg 44 ${y + 2} Td (${si}) Tj ET`);
      ops.push(
        `BT /F2 8 Tf 72 ${y + 2} Td (${esc(row.pomCode.slice(0, 12))}) Tj ET`
      );
      ops.push(
        `BT /F1 8 Tf 148 ${y + 2} Td (${esc(
          row.description.slice(0, 34)
        )}) Tj ET`
      );
      ops.push(
        `BT /F1 8 Tf 345 ${y + 2} Td (+/-${row.toleranceCm}) Tj ET`
      );
      ops.push(
        `BT /F2 8 Tf 388 ${y + 2} Td (${row.baseSizeCm}) Tj ET`
      );
      resolvedSizes.forEach((sz, sIdx) => {
        const val = row.gradedSizesCm?.[sz] ?? "-";
        ops.push(
          `BT /F1 8 Tf ${430 + sIdx * 32} ${y + 2} Td (${esc(
            String(val)
          )}) Tj ET`
        );
      });
      y -= 20;
    });

    // On Page 8, include BOM table & QA/Merchandiser approval sign-off box
    if (chunkIdx === 1) {
      y -= 14;
      ops.push("0.18 0.27 0.22 rg 38 " + (y - 4) + " 519 20 re f");
      ops.push(
        `BT /F2 8.5 Tf 1 1 1 rg 44 ${y + 2} Td (${esc(
          `BILL OF MATERIALS (${microBatchUnits}-UNIT MICRO-BATCH)`
        )}) Tj ET`
      );
      y -= 20;

      if (summary.bomItems.length > 0) {
        for (const b of summary.bomItems.slice(0, 8)) {
          ops.push("0.8 0.8 0.8 RG 1 1 1 rg");
          ops.push(`38 ${y - 4} 519 19 re B`);
          ops.push(
            `BT /F1 8 Tf 0 0 0 rg 44 ${y + 2} Td (${esc(
              `[${b.category}] ${b.materialName} — Net: ${b.consumptionPerGarment} ${b.unit}/pc | Waste: ${b.wastagePct ?? 0}% | Batch: ${b.batchQty} ${b.unit}`
            )}) Tj ET`
          );
          y -= 19;
        }
      } else {
        ops.push(
          `BT /F1 8 Tf 0.25 0.25 0.25 rg 44 ${y + 2} Td (No BOM lines added yet — ready for AlgoSpec / AlgoHub BOM sync.) Tj ET`
        );
        y -= 22;
      }

      ops.push("0.98 0.97 0.93 rg 0.75 0.72 0.65 RG 38 48 519 95 re B");
      ops.push(
        `BT /F2 8.5 Tf 0 0 0 rg 48 125 Td (PRE-BULK QA & MERCHANDISER SIGN-OFF:) Tj ET`
      );
      ops.push(
        `BT /F1 8 Tf 48 108 Td (ONE SIZE SET MUST BE APPROVED BY QA TEAM & MERCHANDISER BEFORE STARTING BULK CUTTING.) Tj ET`
      );
      ops.push(
        `BT /F1 8 Tf 48 72 Td (QA MANAGER SIGN: ______________________     MERCHANDISER SIGN: ______________________) Tj ET`
      );
    }

    pageStreams.push(ops.join("\n"));
  });

  // Assemble valid multi-page PDF 1.4
  const objects: string[] = [];
  const pageObjIds: number[] = [];
  const firstPageObjId = 5;

  for (let i = 0; i < pageStreams.length; i++) {
    pageObjIds.push(firstPageObjId + i * 2);
  }

  objects.push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjIds
      .map((id) => `${id} 0 R`)
      .join(" ")}] /Count ${pageObjIds.length} >>\nendobj\n`
  );
  objects.push(
    "3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n"
  );
  objects.push(
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n"
  );

  pageStreams.forEach((stream, idx) => {
    const pObjId = firstPageObjId + idx * 2;
    const cObjId = pObjId + 1;
    objects.push(
      `${pObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${cObjId} 0 R >>\nendobj\n`
    );
    objects.push(
      `${cObjId} 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`
    );
  });

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const ab = new ArrayBuffer(pdf.length);
  const bytes = new Uint8Array(ab);
  for (let i = 0; i < pdf.length; i++) {
    bytes[i] = pdf.charCodeAt(i) & 0xff;
  }
  return bytes;
}

export function triggerTechPackPdfDownload(
  graph: StyleGraph,
  seamAllowanceCmById: Record<string, number>,
  microBatchUnits = 50
): string {
  const pdfBytes = build8PageProductionTechPackPdf(
    graph,
    seamAllowanceCmById,
    microBatchUnits
  );
  const copyBuf = new ArrayBuffer(pdfBytes.byteLength);
  new Uint8Array(copyBuf).set(pdfBytes);
  const blob = new Blob([copyBuf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${graph.styleCode}-Production-TechPack-${microBatchUnits}u.pdf`;
  link.click();
  URL.revokeObjectURL(url);
  return link.download;
}

export function triggerTechPackDownload(
  graph: StyleGraph,
  seamAllowanceCmById: Record<string, number>,
  microBatchUnits = 50
): string {
  return triggerTechPackPdfDownload(
    graph,
    seamAllowanceCmById,
    microBatchUnits
  );
}