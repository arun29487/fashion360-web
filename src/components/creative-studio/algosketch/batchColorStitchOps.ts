import {
  DEFAULT_SWATCH_SPECS,
  FabricSwatchSpec,
  GarmentShape,
  STITCH_DASH_MAP,
  StitchPreset,
} from "./sketchTypes";

export interface SampledVisualStyle {
  fill: string;
  stroke: string;
  strokeWidth: number;
  swatchId?: string;
  stitchPreset?: StitchPreset;
  dashArray?: string;
}

export function extractVisualStyle(shape: GarmentShape): SampledVisualStyle {
  const effectiveDash =
    shape.dashArray ??
    (shape.stitchPreset ? STITCH_DASH_MAP[shape.stitchPreset] : undefined);

  return {
    fill: shape.fill,
    stroke: shape.stroke,
    strokeWidth: shape.strokeWidth,
    swatchId: shape.swatchId,
    stitchPreset: shape.stitchPreset,
    dashArray: effectiveDash,
  };
}

export function findMagicWandMatches(
  boardShapes: GarmentShape[],
  anchorShape: GarmentShape
): GarmentShape[] {
  const sampled = extractVisualStyle(anchorShape);
  const anchorColor =
    sampled.fill && sampled.fill !== "none" && sampled.fill !== "transparent"
      ? sampled.fill.toLowerCase()
      : sampled.stroke.toLowerCase();

  const matches = boardShapes.filter((item) => {
    if (!item.visible || item.locked) return false;
    const itemColor =
      item.fill && item.fill !== "none" && item.fill !== "transparent"
        ? item.fill.toLowerCase()
        : item.stroke.toLowerCase();
    const sameColor = itemColor === anchorColor;
    const sameStitch =
      (sampled.dashArray ?? "") !== "" &&
      (item.dashArray ?? "") === (sampled.dashArray ?? "");
    return sameColor || sameStitch;
  });

  return matches.length > 0 ? matches : [anchorShape];
}

export function applyVisualStyleToIds(
  shapes: GarmentShape[],
  targetIds: string[],
  style: SampledVisualStyle
): GarmentShape[] {
  if (targetIds.length === 0) return shapes;
  const targetSet = new Set(targetIds);

  return shapes.map((sh) => {
    if (!targetSet.has(sh.id) || sh.locked) return sh;
    return {
      ...sh,
      fill: style.fill,
      stroke: style.stroke,
      strokeWidth: style.strokeWidth,
      swatchId: style.swatchId ?? sh.swatchId,
      stitchPreset: style.stitchPreset ?? sh.stitchPreset,
      dashArray: style.dashArray ?? sh.dashArray,
    };
  });
}

export function cycleBatchSwatchAndStitch(
  shapes: GarmentShape[],
  targetIds: string[],
  swatches: FabricSwatchSpec[] = DEFAULT_SWATCH_SPECS,
  nextStitchPreset?: StitchPreset
): { nextShapes: GarmentShape[]; status: string } {
  if (targetIds.length === 0) {
    return { nextShapes: shapes, status: "No shapes selected for batch update" };
  }

  const palette =
    swatches.length > 0
      ? swatches
      : [
          { id: "sw-1", name: "Classic Navy", hex: "#1e3a8a", gsm: 240 },
          { id: "sw-2", name: "Optic White", hex: "#f8fafc", gsm: 220 },
          { id: "sw-3", name: "Sage Moss", hex: "#2f4538", gsm: 260 },
        ];

  const targetSet = new Set(targetIds);
  const firstTarget = shapes.find((s) => targetSet.has(s.id));
  const curHex = firstTarget?.fill?.toLowerCase();
  const curIdx = palette.findIndex((p) => p.hex.toLowerCase() === curHex);
  const nextSwatch = palette[(curIdx + 1) % palette.length];
  const nextDash = nextStitchPreset
    ? STITCH_DASH_MAP[nextStitchPreset]
    : firstTarget?.dashArray;

  const nextShapes = shapes.map((sh) => {
    if (!targetSet.has(sh.id) || sh.locked) return sh;
    return {
      ...sh,
      fill: nextSwatch.hex,
      swatchId: nextSwatch.id,
      stitchPreset: nextStitchPreset ?? sh.stitchPreset,
      dashArray: nextDash,
    };
  });

  return {
    nextShapes,
    status: `Batch Colorway: ${nextSwatch.name} (${targetIds.length} piece(s))`,
  };
}