import { GarmentShape } from "./sketchTypes";

export type FlipAxis = "HORIZONTAL" | "VERTICAL";
export type WarpPreset = "ARCH_UP" | "ARCH_DOWN" | "BULGE";
export type PatternMarkKind = "GRAINLINE" | "NOTCH" | "DRILL_HOLE";

export interface NumericTransformPatch {
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  rotationDeg?: number;
}

export function flipShapeAcrossAxis(
  shape: GarmentShape,
  axis: FlipAxis
): GarmentShape {
  const x = shape.x ?? 0;
  const y = shape.y ?? 0;
  const w = shape.w ?? 0;
  const h = shape.h ?? 0;

  if (axis === "HORIZONTAL") {
    const flippedAnchors = shape.anchors?.map((a) => ({
      ...a,
      point: { x: w - a.point.x, y: a.point.y },
      handleIn: a.handleIn ? { x: w - a.handleIn.x, y: a.handleIn.y } : undefined,
      handleOut: a.handleOut ? { x: w - a.handleOut.x, y: a.handleOut.y } : undefined,
    }));
    return {
      ...shape,
      name: `${shape.name} (Flip H)`,
      anchors: flippedAnchors,
      rotationDeg: ((shape.rotationDeg ?? 0) * -1) % 360,
    };
  }

  const flippedAnchors = shape.anchors?.map((a) => ({
    ...a,
    point: { x: a.point.x, y: h - a.point.y },
    handleIn: a.handleIn ? { x: a.handleIn.x, y: h - a.handleIn.y } : undefined,
    handleOut: a.handleOut ? { x: a.handleOut.x, y: h - a.handleOut.y } : undefined,
  }));
  return {
    ...shape,
    name: `${shape.name} (Flip V)`,
    anchors: flippedAnchors,
    rotationDeg: ((shape.rotationDeg ?? 0) * -1) % 360,
  };
}

export function applyNumericTransform(
  shape: GarmentShape,
  patch: NumericTransformPatch
): GarmentShape {
  return {
    ...shape,
    x: typeof patch.x === "number" && !Number.isNaN(patch.x) ? patch.x : shape.x,
    y: typeof patch.y === "number" && !Number.isNaN(patch.y) ? patch.y : shape.y,
    w:
      typeof patch.w === "number" && !Number.isNaN(patch.w)
        ? Math.max(4, patch.w)
        : shape.w,
    h:
      typeof patch.h === "number" && !Number.isNaN(patch.h)
        ? Math.max(4, patch.h)
        : shape.h,
    rotationDeg:
      typeof patch.rotationDeg === "number" && !Number.isNaN(patch.rotationDeg)
        ? patch.rotationDeg
        : shape.rotationDeg,
  };
}

export function applyRoundCorners(
  shape: GarmentShape,
  radiusPx: number
): GarmentShape {
  const safeR = Math.max(0, Math.min(64, radiusPx));
  return {
    ...shape,
    cornerRadius: safeR,
    cornerStyle: "ROUND",
  };
}

export function applyWarpPreset(
  shape: GarmentShape,
  preset: WarpPreset,
  strengthPct = 18
): GarmentShape {
  const factor = Math.max(5, Math.min(50, strengthPct)) / 100;
  const baseW = Math.max(24, Math.abs(shape.w ?? 120));
  const baseH = Math.max(24, Math.abs(shape.h ?? 80));

  if (preset === "BULGE") {
    return {
      ...shape,
      name: `${shape.name} (Bulge)`,
      w: Number((baseW * (1 + factor * 0.5)).toFixed(1)),
      h: Number((baseH * (1 + factor)).toFixed(1)),
    };
  }

  const curveShift = preset === "ARCH_UP" ? -12 : 12;
  return {
    ...shape,
    name: `${shape.name} (${preset === "ARCH_UP" ? "Arch Up" : "Arch Down"})`,
    rotationDeg: Number(((shape.rotationDeg ?? 0) + curveShift * factor).toFixed(1)),
    h: Number((baseH * (1 + factor * 0.35)).toFixed(1)),
  };
}

export function createApparelPatternMark(params: {
  kind: PatternMarkKind;
  artboardId: string;
  x: number;
  y: number;
  label?: string;
  strokeHex?: string;
}): GarmentShape {
  const { kind, artboardId, x, y, label, strokeHex = "#0f172a" } = params;
  const stamp = Date.now();

  if (kind === "GRAINLINE") {
    return {
      id: `sh-grain-${stamp}`,
      artboardId,
      layerId: "layer-cad-marks",
      name: label || "Grainline Axis",
      kind: "grainline",
      x,
      y,
      w: 0,
      h: 120,
      fill: "none",
      stroke: strokeHex,
      strokeWidth: 1.5,
      opacity: 1,
      locked: false,
      visible: true,
    };
  }

  if (kind === "NOTCH") {
    return {
      id: `sh-notch-${stamp}`,
      artboardId,
      layerId: "layer-cad-marks",
      name: label || "Pattern Notch",
      kind: "notch",
      x,
      y,
      w: 14,
      h: 12,
      fill: "none",
      stroke: "#dc2626",
      strokeWidth: 1.8,
      opacity: 1,
      locked: false,
      visible: true,
    };
  }

  return {
    id: `sh-drill-${stamp}`,
    artboardId,
    layerId: "layer-cad-marks",
    name: label || "Dart / Pocket Drill Hole",
    kind: "ellipse",
    x: x - 4,
    y: y - 4,
    w: 8,
    h: 8,
    fill: "#ffffff",
    stroke: "#0284c7",
    strokeWidth: 1.5,
    text: "+",
    opacity: 1,
    locked: false,
    visible: true,
  };
}
