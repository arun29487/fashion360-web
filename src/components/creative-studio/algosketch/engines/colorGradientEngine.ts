import { FabricSwatchSpec, GarmentShape } from "../sketchTypes";

export type GradientKind = "none" | "linear" | "radial";

export interface GradientStop {
  id: string;
  offsetPct: number; // 0 to 100
  color: string;
  opacity: number; // 0 to 1
}

export interface GradientSpec {
  kind: GradientKind;
  angleDeg: number; // used for linear gradients
  stops: GradientStop[];
}

export interface ActiveColorState {
  fillColor: string;
  strokeColor: string;
  fillGradient: GradientSpec;
  lastSampledColor: string;
  lastSampledSwatchId?: string;
}

export const DEFAULT_GRADIENT_STOPS: GradientStop[] = [
  { id: "stop-1", offsetPct: 0, color: "#2f4538", opacity: 1 },
  { id: "stop-2", offsetPct: 100, color: "#d97706", opacity: 1 },
];

export const DEFAULT_COLOR_STATE: ActiveColorState = {
  fillColor: "#e2e8f0",
  strokeColor: "#1e293b",
  fillGradient: {
    kind: "none",
    angleDeg: 90,
    stops: DEFAULT_GRADIENT_STOPS,
  },
  lastSampledColor: "#1e293b",
};

export function createInitialColorState(
  shape?: GarmentShape | null
): ActiveColorState {
  if (!shape) return DEFAULT_COLOR_STATE;
  const resolvedFill =
    shape.fill && shape.fill !== "none" ? shape.fill : DEFAULT_COLOR_STATE.fillColor;
  const resolvedStroke = shape.stroke || DEFAULT_COLOR_STATE.strokeColor;
  return {
    ...DEFAULT_COLOR_STATE,
    fillColor: resolvedFill,
    strokeColor: resolvedStroke,
    lastSampledColor: resolvedFill,
    lastSampledSwatchId: shape.swatchId,
  };
}

export function swapFillAndStroke(
  state: ActiveColorState,
  selectedShape?: GarmentShape | null
): {
  nextState: ActiveColorState;
  patch: Partial<GarmentShape>;
} {
  const currentFill =
    selectedShape?.fill && selectedShape.fill !== "none"
      ? selectedShape.fill
      : state.fillColor;
  const currentStroke = selectedShape?.stroke || state.strokeColor;

  return {
    nextState: {
      ...state,
      fillColor: currentStroke,
      strokeColor: currentFill,
    },
    patch: {
      fill: currentStroke,
      stroke: currentFill,
    },
  };
}

export function resetDefaultColors(state: ActiveColorState): {
  nextState: ActiveColorState;
  patch: Partial<GarmentShape>;
} {
  const nextState: ActiveColorState = {
    ...state,
    fillColor: "#ffffff",
    strokeColor: "#0f172a",
    fillGradient: {
      kind: "none",
      angleDeg: 90,
      stops: DEFAULT_GRADIENT_STOPS,
    },
  };
  return {
    nextState,
    patch: {
      fill: "#ffffff",
      stroke: "#0f172a",
    },
  };
}

export function buildCssGradientPreview(grad: GradientSpec): string {
  if (grad.kind === "none" || grad.stops.length === 0) return "";
  const sorted = [...grad.stops].sort((a, b) => a.offsetPct - b.offsetPct);
  const stopList = sorted
    .map((st) => `${st.color} ${Math.max(0, Math.min(100, st.offsetPct))}%`)
    .join(", ");
  if (grad.kind === "radial") {
    return `radial-gradient(circle, ${stopList})`;
  }
  return `linear-gradient(${grad.angleDeg}deg, ${stopList})`;
}

export function sampleColorFromShape(
  shape: GarmentShape,
  mode: "BOTH" | "FILL_ONLY" | "STROKE_ONLY" = "BOTH"
): {
  sampledColor: string;
  patch: Partial<GarmentShape>;
} {
  const shapeFill = shape.fill && shape.fill !== "none" ? shape.fill : "#ffffff";
  const shapeStroke = shape.stroke || "#0f172a";
  const sampledColor = mode === "STROKE_ONLY" ? shapeStroke : shapeFill;

  if (mode === "FILL_ONLY") {
    return {
      sampledColor,
      patch: { fill: shapeFill, swatchId: shape.swatchId },
    };
  }
  if (mode === "STROKE_ONLY") {
    return {
      sampledColor,
      patch: { stroke: shapeStroke },
    };
  }
  return {
    sampledColor,
    patch: { fill: shapeFill, stroke: shapeStroke, swatchId: shape.swatchId },
  };
}

export function swatchToShapePatch(swatch: FabricSwatchSpec): Partial<GarmentShape> {
  return {
    fill: swatch.hex,
    swatchId: swatch.id,
  };
}