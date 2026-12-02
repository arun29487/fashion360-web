import { AnchorNode, GarmentShape } from "./sketchTypes";

export interface SilhouetteConversionOptions {
  artboardId: string;
  artboardWidth: number;
  artboardHeight: number;
  sourceLabel?: string;
  fillHex?: string;
  strokeHex?: string;
}

interface ContourPt {
  x: number;
  y: number;
  smooth?: boolean;
}

interface VisionGarmentResult {
  garmentName?: string;
  category?: string;
  garmentType?: string;
  hasHood?: boolean;
  hasSleeves?: boolean;
  sleeveLength?: "short" | "long" | "sleeveless";
  outerContour?: ContourPt[];
}

function buildStructuredGarmentFlatContour(params: {
  garmentType: string;
  hasHood: boolean;
  sleeveLength: "short" | "long" | "sleeveless";
}): ContourPt[] {
  const { garmentType, hasHood, sleeveLength } = params;

  if (garmentType.includes("pant") || garmentType.includes("trouser") || garmentType.includes("jogger") || garmentType.includes("short")) {
    const isShort = garmentType.includes("short");
    const hemY = isShort ? 560 : 940;
    const crotchY = isShort ? 360 : 450;
    return [
      { x: 240, y: 80, smooth: false },
      { x: 500, y: 80, smooth: false },
      { x: 760, y: 80, smooth: false },
      { x: 785, y: hemY, smooth: false },
      { x: 545, y: hemY, smooth: false },
      { x: 500, y: crotchY, smooth: true },
      { x: 455, y: hemY, smooth: false },
      { x: 215, y: hemY, smooth: false },
    ];
  }

  const neckY = hasHood ? 75 : 135;
  const neckDipY = hasHood ? 155 : 205;
  const shoulderY = hasHood ? 215 : 185;
  const underarmY = 420;
  const hemY = 920;

  let sleeveTipX = 935;
  let sleeveTipY = 740;
  let sleeveUnderX = 885;
  let sleeveUnderY = 795;

  if (sleeveLength === "short") {
    sleeveTipX = 855;
    sleeveTipY = 445;
    sleeveUnderX = 820;
    sleeveUnderY = 505;
  } else if (sleeveLength === "sleeveless") {
    sleeveTipX = 685;
    sleeveTipY = 235;
    sleeveUnderX = 675;
    sleeveUnderY = 410;
  }

  return [
    { x: 500, y: neckDipY, smooth: true },
    { x: 565, y: neckY, smooth: true },
    { x: 615, y: neckY - 25, smooth: hasHood },
    { x: 685, y: shoulderY, smooth: false },
    { x: sleeveTipX, y: sleeveTipY, smooth: false },
    { x: sleeveUnderX, y: sleeveUnderY, smooth: false },
    { x: 675, y: underarmY, smooth: true },
    { x: 675, y: hemY, smooth: false },
    { x: 500, y: hemY, smooth: false },
    { x: 325, y: hemY, smooth: false },
    { x: 325, y: underarmY, smooth: true },
    { x: 1000 - sleeveUnderX, y: sleeveUnderY, smooth: false },
    { x: 1000 - sleeveTipX, y: sleeveTipY, smooth: false },
    { x: 315, y: shoulderY, smooth: false },
    { x: 385, y: neckY - 25, smooth: hasHood },
    { x: 435, y: neckY, smooth: true },
  ];
}

function normalizeAndCenterContour(
  contour: ContourPt[],
  shapeLabel: string,
  layerId: string,
  options: SilhouetteConversionOptions
): GarmentShape | null {
  const {
    artboardId,
    artboardWidth,
    artboardHeight,
    fillHex = "#e3edf7",
    strokeHex = "#3b82f6",
  } = options;

  if (contour.length < 6) return null;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const pt of contour) {
    const cx = Math.max(0, Math.min(1000, Number(pt.x) || 500));
    const cy = Math.max(0, Math.min(1000, Number(pt.y) || 500));
    if (cx < minX) minX = cx;
    if (cx > maxX) maxX = cx;
    if (cy < minY) minY = cy;
    if (cy > maxY) maxY = cy;
  }

  const srcW = Math.max(120, maxX - minX);
  const srcH = Math.max(120, maxY - minY);

  const rawAspect = srcW / srcH;
  const aspect = Math.max(0.75, Math.min(1.45, rawAspect));

  const targetW = Math.min(390, Math.max(280, Math.round(artboardWidth * 0.36)));
  const targetH = Math.min(430, Math.max(260, Math.round(targetW / aspect)));

  const placeX = Math.max(24, Math.round((artboardWidth - targetW) / 2));
  const placeY = Math.max(24, Math.round((artboardHeight - targetH) / 2));
  const stamp = Date.now();

  const anchors: AnchorNode[] = contour.map((pt, idx) => {
    const cx = Math.max(minX, Math.min(maxX, Number(pt.x) || 500));
    const cy = Math.max(minY, Math.min(maxY, Number(pt.y) || 500));
    const nx = ((cx - minX) / srcW) * targetW;
    const ny = ((cy - minY) / srcH) * targetH;
    return {
      id: `anc-flat-${stamp}-${idx}`,
      point: {
        x: Number(nx.toFixed(1)),
        y: Number(ny.toFixed(1)),
      },
      smooth: pt.smooth !== false,
    };
  });

  return {
    id: `sh-flat-${stamp}`,
    artboardId,
    layerId,
    name: shapeLabel,
    kind: "path",
    x: placeX,
    y: placeY,
    w: targetW,
    h: targetH,
    fill: fillHex,
    stroke: strokeHex,
    strokeWidth: 1.5,
    closed: true,
    anchors,
    opacity: 0.94,
    locked: false,
    visible: true,
  };
}

export async function convertImageDataUrlToSilhouetteShape(
  dataUrl: string,
  options: SilhouetteConversionOptions
): Promise<GarmentShape | null> {
  const cadOptions: SilhouetteConversionOptions = {
    ...options,
    fillHex: options.fillHex ?? "#e3edf7",
    strokeHex: options.strokeHex ?? "#3b82f6",
  };

  const baseName = (options.sourceLabel ?? "Garment").replace(/\.[^/.]+$/, "");

  try {
    const res = await fetch("/api/algosketch/vision-silhouette", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageDataUrl: dataUrl }),
    });

    if (res.ok) {
      const data = (await res.json()) as VisionGarmentResult;
      const gType = `${data.garmentType ?? ""} ${data.category ?? ""} ${
        data.garmentName ?? ""
      }`.toLowerCase();
      const hasHood = Boolean(data.hasHood) || gType.includes("hood");
      const sleeveLength: "short" | "long" | "sleeveless" =
        data.sleeveLength === "short" || data.sleeveLength === "sleeveless"
          ? data.sleeveLength
          : gType.includes("tee") ||
            gType.includes("polo") ||
            gType.includes("short sleeve")
          ? "short"
          : gType.includes("tank") || gType.includes("sleeveless")
          ? "sleeveless"
          : "long";

      const shapeName =
        data.garmentName?.trim() || `${baseName} CAD Flat`;

      const contourToUse =
        Array.isArray(data.outerContour) && data.outerContour.length >= 8
          ? data.outerContour
          : buildStructuredGarmentFlatContour({
              garmentType: gType,
              hasHood,
              sleeveLength,
            });

      const shape = normalizeAndCenterContour(
        contourToUse,
        shapeName,
        "layer-ai-silhouette",
        cadOptions
      );
      if (shape) return shape;
    }
  } catch {
    // Fall through to clean CAD flat template below
  }

  const fallbackContour = buildStructuredGarmentFlatContour({
    garmentType: baseName.toLowerCase(),
    hasHood: baseName.toLowerCase().includes("hood"),
    sleeveLength: "long",
  });

  return normalizeAndCenterContour(
    fallbackContour,
    `${baseName} CAD Flat`,
    "layer-cad-flat",
    cadOptions
  );
}
