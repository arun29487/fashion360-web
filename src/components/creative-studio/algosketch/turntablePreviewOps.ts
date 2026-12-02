import { GarmentShape } from "./sketchTypes";

export type TurntableAnglePreset =
  | "FRONT_0"
  | "THREE_QUARTER_LEFT_30"
  | "SIDE_PROFILE_90"
  | "THREE_QUARTER_RIGHT_330"
  | "BACK_180";

export type FontFilterCategory = "ALL" | "LOCAL" | "BRAND_LIBRARY" | "RECENT" | "STYLE";

export interface FontFilterOption {
  id: string;
  label: string;
  fontFamily: string;
  category: Exclude<FontFilterCategory, "ALL">;
  styleTag: string;
}

export interface TurntableTransformResult {
  angle: TurntableAnglePreset;
  yawDeg: number;
  scaleXFactor: number;
  skewYDeg: number;
  mirrored: boolean;
  label: string;
}

export const STUDIO_FONT_CATALOG: FontFilterOption[] = [
  {
    id: "font-inter",
    label: "Inter Sans",
    fontFamily: "Inter, system-ui, sans-serif",
    category: "LOCAL",
    styleTag: "Clean Technical",
  },
  {
    id: "font-mono",
    label: "JetBrains Mono",
    fontFamily: "JetBrains Mono, monospace",
    category: "LOCAL",
    styleTag: "POM & Spec Code",
  },
  {
    id: "font-algowear-brand",
    label: "Algowear Label Grotesk",
    fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
    category: "BRAND_LIBRARY",
    styleTag: "Brand Identity",
  },
  {
    id: "font-editorial-serif",
    label: "Lookbook Serif",
    fontFamily: "Georgia, 'Times New Roman', serif",
    category: "STYLE",
    styleTag: "Editorial Lookbook",
  },
  {
    id: "font-recent-display",
    label: "Capsule Display Bold",
    fontFamily: "Arial, Helvetica, sans-serif",
    category: "RECENT",
    styleTag: "Hangtag & Title",
  },
];

export function computeTurntableTransform(
  angle: TurntableAnglePreset
): TurntableTransformResult {
  switch (angle) {
    case "THREE_QUARTER_LEFT_30":
      return {
        angle,
        yawDeg: -30,
        scaleXFactor: 0.86,
        skewYDeg: -4,
        mirrored: false,
        label: "3/4 Left (-30 deg)",
      };
    case "SIDE_PROFILE_90":
      return {
        angle,
        yawDeg: -90,
        scaleXFactor: 0.38,
        skewYDeg: 0,
        mirrored: false,
        label: "Side Profile (90 deg)",
      };
    case "THREE_QUARTER_RIGHT_330":
      return {
        angle,
        yawDeg: 30,
        scaleXFactor: 0.86,
        skewYDeg: 4,
        mirrored: false,
        label: "3/4 Right (+30 deg)",
      };
    case "BACK_180":
      return {
        angle,
        yawDeg: 180,
        scaleXFactor: 0.96,
        skewYDeg: 0,
        mirrored: true,
        label: "Back View (180 deg)",
      };
    case "FRONT_0":
    default:
      return {
        angle: "FRONT_0",
        yawDeg: 0,
        scaleXFactor: 1,
        skewYDeg: 0,
        mirrored: false,
        label: "Front Flat (0 deg)",
      };
  }
}

export function previewShapesInTurntableAngle(
  shapes: GarmentShape[],
  angle: TurntableAnglePreset
): GarmentShape[] {
  const xform = computeTurntableTransform(angle);
  if (angle === "FRONT_0") return shapes;

  return shapes.map((sh) => {
    const origW = Math.max(8, Math.abs(sh.w ?? 80));
    const centerX = (sh.x ?? 0) + origW / 2;
    const nextW = Math.max(8, Math.round(origW * xform.scaleXFactor));
    const nextX = Math.round(centerX - nextW / 2);

    return {
      ...sh,
      x: nextX,
      w: nextW,
    };
  });
}

export function filterStudioFonts(
  category: FontFilterCategory,
  searchQuery = ""
): FontFilterOption[] {
  const q = searchQuery.trim().toLowerCase();
  return STUDIO_FONT_CATALOG.filter((item) => {
    const catMatch = category === "ALL" || item.category === category;
    if (!catMatch) return false;
    if (!q) return true;
    return (
      item.label.toLowerCase().includes(q) ||
      item.styleTag.toLowerCase().includes(q) ||
      item.fontFamily.toLowerCase().includes(q)
    );
  });
}
