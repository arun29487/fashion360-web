import { AnchorNode, GarmentShape } from "./sketchTypes";

export type TextCaseMode = "UPPERCASE" | "LOWERCASE" | "TITLE_CASE";

export type TextCurvePreset =
  | "NONE"
  | "ARCH_UP"
  | "ARCH_DOWN"
  | "NECKBAND_CURVE"
  | "WAVE";

export interface TypographySpec {
  text: string;
  fontSize: number;
  letterSpacingPx: number;
  fontWeight: number;
  curvePreset: TextCurvePreset;
  curveDepthPx: number;
  isOutlined?: boolean;
}

export function transformTextCase(raw: string, mode: TextCaseMode): string {
  if (mode === "UPPERCASE") return raw.toUpperCase();
  if (mode === "LOWERCASE") return raw.toLowerCase();
  return raw.replace(/\w\S*/g, (word) =>
    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
  );
}

export function buildTextCurvePathD(
  x: number,
  y: number,
  width: number,
  preset: TextCurvePreset,
  depthPx = 28
): string {
  const span = Math.max(60, width);
  const midX = x + span / 2;
  const endX = x + span;

  if (preset === "ARCH_UP") {
    return `M ${x} ${y + depthPx} Q ${midX} ${y - depthPx} ${endX} ${y + depthPx}`;
  }
  if (preset === "ARCH_DOWN" || preset === "NECKBAND_CURVE") {
    return `M ${x} ${y} Q ${midX} ${y + depthPx * 1.4} ${endX} ${y}`;
  }
  if (preset === "WAVE") {
    const q1 = x + span * 0.25;
    const q3 = x + span * 0.75;
    return `M ${x} ${y} Q ${q1} ${y - depthPx} ${midX} ${y} T ${endX} ${y}`;
  }
  return `M ${x} ${y} L ${endX} ${y}`;
}

export function formatDimensionCallout(
  pomCode: string,
  cmValue: number,
  unit: "cm" | "in" = "cm"
): string {
  const converted =
    unit === "in" ? Number((cmValue / 2.54).toFixed(2)) : Number(cmValue.toFixed(1));
  return `${pomCode.toUpperCase()}: ${converted} ${unit}`;
}

export function convertTextShapeToOutlines(shape: GarmentShape): GarmentShape {
  const label = (shape.text || shape.name || "TEXT").trim();
  const fontSize = shape.fontSize ?? 14;
  const estWidth = Math.max(48, Math.round(label.length * fontSize * 0.62));
  const estHeight = Math.max(14, Math.round(fontSize * 1.15));
  const x = shape.x ?? 120;
  const y = (shape.y ?? 100) - estHeight;

  const anchors: AnchorNode[] = [
    { id: `out-1-${Date.now()}`, point: { x: 0, y: 0 }, smooth: false },
    { id: `out-2-${Date.now()}`, point: { x: estWidth, y: 0 }, smooth: false },
    {
      id: `out-3-${Date.now()}`,
      point: { x: estWidth, y: estHeight },
      smooth: false,
    },
    { id: `out-4-${Date.now()}`, point: { x: 0, y: estHeight }, smooth: false },
  ];

  return {
    ...shape,
    kind: "path",
    name: `${label} (Outlines)`,
    x,
    y,
    w: estWidth,
    h: estHeight,
    anchors,
    closed: true,
    fill: shape.stroke || "#0f172a",
    stroke: shape.stroke || "#0f172a",
    strokeWidth: 1,
    text: undefined,
  };
}
