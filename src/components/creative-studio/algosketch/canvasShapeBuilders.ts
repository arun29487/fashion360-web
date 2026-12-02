import { buildSpiralAnchors } from "./canvasGeometry";
import {
  GarmentShape,
  Point2D,
  SketchToolId,
  STITCH_DASH_MAP,
  StitchPreset,
} from "./sketchTypes";

export const STITCH_TOOL_TO_PRESET: Partial<Record<SketchToolId, StitchPreset>> = {
  stitch: "SINGLE_NEEDLE",
  single_needle_stitch: "SINGLE_NEEDLE",
  twin_needle_stitch: "TWIN_NEEDLE",
  coverstitch_hem: "TWIN_NEEDLE",
  chainstitch_seam: "CHAINSTITCH",
  zigzag_seam: "ZIG_ZAG",
  overlock_edge: "ZIG_ZAG",
};

export const AXIS_TOOL_LABELS: Partial<Record<SketchToolId, string>> = {
  fold_line: "ON FOLD",
  center_front_axis: "CF AXIS",
  center_back_axis: "CB AXIS",
};

export interface BuiltToolShapeResult {
  shape: GarmentShape;
  isInstantStamp: boolean;
  isLineDraw: boolean;
}

export function buildCanvasToolShape(params: {
  activeTool: SketchToolId;
  artboardId: string;
  pt: Point2D;
  isLightTheme: boolean;
}): BuiltToolShapeResult {
  const { activeTool, artboardId, pt, isLightTheme } = params;
  const newId = `sh-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const defaultStroke = isLightTheme ? "#1d211e" : "#e2e8f0";

  if (activeTool === "spiral") {
    return {
      isInstantStamp: true,
      isLineDraw: false,
      shape: {
        id: newId,
        artboardId,
        layerId: "layer-main",
        name: "Spiral Curve",
        kind: "path",
        x: 0,
        y: 0,
        w: 120,
        h: 120,
        anchors: buildSpiralAnchors(pt.x, pt.y, 120, 120),
        closed: false,
        fill: "none",
        stroke: defaultStroke,
        strokeWidth: 1.5,
        opacity: 1,
        locked: false,
        visible: true,
      },
    };
  }

  if (activeTool === "polar_grid" || activeTool === "rectangular_grid") {
    const isPolar = activeTool === "polar_grid";
    return {
      isInstantStamp: true,
      isLineDraw: false,
      shape: {
        id: newId,
        artboardId,
        layerId: "layer-main",
        name: isPolar ? "Radial Guide Grid" : "Spec Grid",
        kind: isPolar ? "ellipse" : "rect",
        x: pt.x,
        y: pt.y,
        w: 140,
        h: 140,
        fill: "none",
        stroke: "#0ea5e9",
        strokeWidth: 1,
        dashArray: "4 3",
        opacity: 0.85,
        locked: false,
        visible: true,
      },
    };
  }

  if (
    activeTool === "dart_draft" ||
    activeTool === "pleat_draft" ||
    activeTool === "gather_line"
  ) {
    const isDart = activeTool === "dart_draft";
    const isPleat = activeTool === "pleat_draft";
    return {
      isInstantStamp: true,
      isLineDraw: false,
      shape: {
        id: newId,
        artboardId,
        layerId: "layer-main",
        name: isDart
          ? "Bust / Waist Dart"
          : isPleat
          ? "Knife / Box Pleat"
          : "Shirring / Gather Line",
        kind: isDart ? "polygon" : isPleat ? "line" : "stitch",
        x: pt.x,
        y: pt.y,
        w: isDart ? 24 : 90,
        h: isDart ? 72 : 0,
        sides: isDart ? 3 : undefined,
        fill: isDart ? "rgba(245, 158, 11, 0.14)" : "none",
        stroke: isDart ? "#d97706" : isPleat ? "#7c3aed" : "#059669",
        strokeWidth: 1.5,
        dashArray: isDart ? undefined : isPleat ? "6 3" : "2 3",
        text: isDart ? undefined : isPleat ? "PLEAT ⇄" : "GATHER ~",
        opacity: 1,
        locked: false,
        visible: true,
      },
    };
  }

  const stitchPreset = STITCH_TOOL_TO_PRESET[activeTool];
  const axisLabel = AXIS_TOOL_LABELS[activeTool];
  const isLineKind =
    activeTool === "line" ||
    activeTool === "grainline" ||
    Boolean(stitchPreset) ||
    Boolean(axisLabel);

  const kind: GarmentShape["kind"] =
    activeTool === "ellipse"
      ? "ellipse"
      : activeTool === "polygon"
      ? "polygon"
      : activeTool === "star"
      ? "star"
      : activeTool === "arc"
      ? "arc"
      : activeTool === "notch"
      ? "notch"
      : stitchPreset
      ? "stitch"
      : activeTool === "grainline"
      ? "grainline"
      : activeTool === "dimension_pom"
      ? "dimension_pom"
      : activeTool === "type"
      ? "text"
      : isLineKind
      ? "line"
      : "rect";

  return {
    isInstantStamp: false,
    isLineDraw: isLineKind || kind === "dimension_pom",
    shape: {
      id: newId,
      artboardId,
      layerId: "layer-main",
      name: axisLabel
        ? axisLabel
        : stitchPreset
        ? `${stitchPreset.replace("_", " ")}`
        : activeTool === "rounded_rect"
        ? "Rounded Block"
        : `${kind.toUpperCase()} Block`,
      kind,
      x: pt.x,
      y: pt.y,
      w: kind === "text" ? 0 : kind === "notch" ? 14 : 110,
      h:
        kind === "text" || kind === "dimension_pom"
          ? 0
          : kind === "notch"
          ? 14
          : isLineKind
          ? 0
          : 80,
      cornerRadius: activeTool === "rounded_rect" ? 14 : 0,
      cornerStyle: activeTool === "rounded_rect" ? "ROUND" : undefined,
      sides: kind === "polygon" ? 6 : kind === "star" ? 5 : undefined,
      starInnerRatio: kind === "star" ? 0.45 : undefined,
      startAngleDeg: kind === "arc" ? 0 : undefined,
      endAngleDeg: kind === "arc" ? 180 : undefined,
      fill:
        kind === "line" ||
        kind === "stitch" ||
        kind === "grainline" ||
        kind === "arc" ||
        kind === "notch" ||
        kind === "dimension_pom"
          ? "none"
          : "rgba(15, 76, 129, 0.08)",
      stroke: axisLabel ? "#0ea5e9" : defaultStroke,
      strokeWidth: 1.5,
      stitchPreset: stitchPreset ?? "SOLID_SEAM",
      dashArray: stitchPreset
        ? STITCH_DASH_MAP[stitchPreset]
        : axisLabel
        ? "8 4 2 4"
        : undefined,
      opacity: 1,
      pomCode: kind === "dimension_pom" ? "1/2 Chest" : undefined,
      measurementCm: kind === "dimension_pom" ? 54 : undefined,
      text: kind === "text" ? "CAD Note" : axisLabel,
      fontSize: 12,
      locked: false,
      visible: true,
    },
  };
}