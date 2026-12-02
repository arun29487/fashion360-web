import { DEFAULT_ARTBOARDS, GarmentShape } from "./sketchTypes";

export type SketchArtboard = typeof DEFAULT_ARTBOARDS[number];

export type TypographyCaseMode =
  | "AS_IS"
  | "UPPERCASE"
  | "LOWERCASE"
  | "TITLE_CASE";

export interface BrandTrimItem {
  id: string;
  name: string;
  kind:
    | "WOVEN_LABEL"
    | "CARE_TAG"
    | "BUTTON_TRIM"
    | "ZIP_PULL"
    | "EMBROIDERY_CREST";
  accentHex: string;
  secondaryHex: string;
  specNote: string;
}

export interface TypographyStyleSpec {
  fontFamily: string;
  fontSizePx: number;
  letterSpacingPx: number;
  caseMode: TypographyCaseMode;
  dropShadowCss: string;
}

export const BRAND_TRIM_LIBRARY: BrandTrimItem[] = [
  {
    id: "trim-algowear-woven",
    name: "Algowear Neck Woven Label",
    kind: "WOVEN_LABEL",
    accentHex: "#1e293b",
    secondaryHex: "#f8fafc",
    specNote: "60mm x 20mm high-density damask",
  },
  {
    id: "trim-care-wash",
    name: "Care & Fiber Composition Flag",
    kind: "CARE_TAG",
    accentHex: "#0f172a",
    secondaryHex: "#e2e8f0",
    specNote: "35mm x 50mm satin wash-care label",
  },
  {
    id: "trim-matte-button",
    name: "Matte Horn 4-Hole Button",
    kind: "BUTTON_TRIM",
    accentHex: "#334155",
    secondaryHex: "#94a3b8",
    specNote: "18L / 11.4mm recycled resin",
  },
  {
    id: "trim-crest-badge",
    name: "Chest Crest Emblem Badge",
    kind: "EMBROIDERY_CREST",
    accentHex: "#1d4ed8",
    secondaryHex: "#38bdf8",
    specNote: "48mm x 48mm satin stitch crest",
  },
];

export const STUDIO_FONT_FAMILIES = [
  "Inter, system-ui, sans-serif",
  "JetBrains Mono, monospace",
  "Georgia, serif",
  "Arial, Helvetica, sans-serif",
];

export function createSquareIconArtboard(
  title = "Brand Logo & Icon",
  sizePx = 800
): SketchArtboard {
  const side = Math.max(256, Math.min(2048, Math.round(sizePx || 800)));
  const cleanTitle = title.trim() || "Brand Logo & Icon";
  return {
    id: `ab-icon-${Date.now()}`,
    label: `${cleanTitle} (${side}x${side})`,
    kind: "FRONT_FLAT",
    width: side,
    height: side,
    showCenterAxis: true,
  };
}

export function applyNoFillStrokeStyle(
  shape: GarmentShape,
  strokeHex = "#0f172a",
  strokeWidth = 2
): GarmentShape {
  return {
    ...shape,
    fill: "none",
    stroke: strokeHex,
    strokeWidth: Math.max(0.5, Math.min(24, strokeWidth)),
  };
}

export function formatTypographyCase(
  input: string,
  caseMode: TypographyCaseMode
): string {
  switch (caseMode) {
    case "UPPERCASE":
      return input.toUpperCase();
    case "LOWERCASE":
      return input.toLowerCase();
    case "TITLE_CASE":
      return input.replace(/\b\w+/g, (word) =>
        word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
      );
    case "AS_IS":
    default:
      return input;
  }
}

export function createTitleCalloutShape(params: {
  id?: string;
  artboardId: string;
  layerId?: string;
  titleText: string;
  x: number;
  y: number;
  spec: TypographyStyleSpec;
}): GarmentShape {
  const formattedText = formatTypographyCase(
    params.titleText.trim() || "STYLE TITLE",
    params.spec.caseMode
  );
  const safeSize = Math.max(
    10,
    Math.min(120, Math.round(params.spec.fontSizePx || 24))
  );
  const estimatedW = Math.max(
    120,
    Math.round(
      formattedText.length * safeSize * 0.56 +
        Math.abs(params.spec.letterSpacingPx) * 4
    )
  );
  const estimatedH = Math.round(safeSize * 1.45);

  return {
    id:
      params.id ??
      `title-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: formattedText,
    artboardId: params.artboardId,
    layerId: params.layerId ?? "layer-annotations",
    kind: "rect",
    x: Math.round(params.x),
    y: Math.round(params.y),
    w: estimatedW,
    h: estimatedH,
    fill: "transparent",
    stroke: "#0284c7",
    strokeWidth: 1,
    opacity: 1,
    visible: true,
    locked: false,
  };
}

export function buildTrimBadgeShape(params: {
  trim: BrandTrimItem;
  artboardId: string;
  layerId?: string;
  x: number;
  y: number;
}): GarmentShape {
  return {
    id: `trim-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: `${params.trim.name} (${params.trim.specNote})`,
    artboardId: params.artboardId,
    layerId: params.layerId ?? "layer-trims",
    kind: params.trim.kind === "BUTTON_TRIM" ? "ellipse" : "rect",
    x: Math.round(params.x),
    y: Math.round(params.y),
    w: params.trim.kind === "BUTTON_TRIM" ? 56 : 140,
    h: params.trim.kind === "BUTTON_TRIM" ? 56 : 54,
    fill: params.trim.secondaryHex,
    stroke: params.trim.accentHex,
    strokeWidth: 2,
    opacity: 1,
    visible: true,
    locked: false,
  };
}