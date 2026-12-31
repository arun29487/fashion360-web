import { buildSpiralAnchors } from "./canvasGeometry";
import {
  GarmentShape,
  Point2D,
  SketchToolId,
  STITCH_DASH_MAP,
  StitchPreset,
  AnchorNode,
} from "./sketchTypes";
import { ALL_PHASE2_SHAPE_PRESETS, ShapePrimitivePreset } from "./registries/shapePrimitivesRegistry";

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

export function getPhase2PresetById(presetId: string): ShapePrimitivePreset | undefined {
  return ALL_PHASE2_SHAPE_PRESETS.find((p) => p.id === presetId);
}

function makeAnchorsFromPoints(
  pts: Array<{ x: number; y: number; smooth?: boolean }>,
  prefixId: string
): AnchorNode[] {
  const stamp = Date.now();
  return pts.map((p, idx) => ({
    id: `${prefixId}-${idx}-${stamp}`,
    point: { x: Math.round(p.x), y: Math.round(p.y) },
    smooth: Boolean(p.smooth),
  }));
}

function parseSvgPathToAnchors(
  svgPathD: string,
  sx: number,
  sy: number,
  prefixId: string
): AnchorNode[] {
  const stamp = Date.now();
  const tokens =
    svgPathD.match(/[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?/g) ?? [];

  const nodes: Array<AnchorNode & { subPathBreak?: boolean }> = [];
  let idx = 0;
  let cmd = "";
  let cx = 0;
  let cy = 0;
  let startX = 0;
  let startY = 0;
  let prevCtrlX: number | null = null;
  let prevCtrlY: number | null = null;
  let subStart = true;

  const isCmd = (t: string) => /^[A-Za-z]$/.test(t);
  const nextNum = () => {
    const v = parseFloat(tokens[idx++] ?? "0");
    return Number.isFinite(v) ? v : 0;
  };
  const pt = (x: number, y: number) => ({
    x: Number((x * sx).toFixed(2)),
    y: Number((y * sy).toFixed(2)),
  });

  const pushPoint = (
    x: number,
    y: number,
    smooth: boolean,
    handleIn?: { x: number; y: number }
  ) => {
    nodes.push({
      id: `${prefixId}-${nodes.length}-${stamp}`,
      point: pt(x, y),
      handleIn,
      smooth,
      subPathBreak: subStart && nodes.length > 0,
    });
    subStart = false;
  };

  while (idx < tokens.length) {
    if (isCmd(tokens[idx])) {
      cmd = tokens[idx++];
    } else if (!cmd) {
      break;
    }

    const rel = cmd === cmd.toLowerCase();
    const upper = cmd.toUpperCase();

    if (upper === "Z") {
      cx = startX;
      cy = startY;
      prevCtrlX = null;
      prevCtrlY = null;
      subStart = true;
      cmd = "";
      continue;
    }

    if (upper === "M") {
      const x = (rel ? cx : 0) + nextNum();
      const y = (rel ? cy : 0) + nextNum();
      cx = x;
      cy = y;
      startX = x;
      startY = y;
      subStart = true;
      pushPoint(x, y, false);
      prevCtrlX = null;
      prevCtrlY = null;
      cmd = rel ? "l" : "L";
      continue;
    }

    if (upper === "L") {
      const x = (rel ? cx : 0) + nextNum();
      const y = (rel ? cy : 0) + nextNum();
      cx = x;
      cy = y;
      pushPoint(x, y, false);
      prevCtrlX = null;
      prevCtrlY = null;
      continue;
    }

    if (upper === "H") {
      const x = (rel ? cx : 0) + nextNum();
      cx = x;
      pushPoint(cx, cy, false);
      prevCtrlX = null;
      prevCtrlY = null;
      continue;
    }

    if (upper === "V") {
      const y = (rel ? cy : 0) + nextNum();
      cy = y;
      pushPoint(cx, cy, false);
      prevCtrlX = null;
      prevCtrlY = null;
      continue;
    }

    if (upper === "C") {
      const x1 = (rel ? cx : 0) + nextNum();
      const y1 = (rel ? cy : 0) + nextNum();
      const x2 = (rel ? cx : 0) + nextNum();
      const y2 = (rel ? cy : 0) + nextNum();
      const x = (rel ? cx : 0) + nextNum();
      const y = (rel ? cy : 0) + nextNum();
      if (nodes.length > 0) {
        nodes[nodes.length - 1].handleOut = pt(x1, y1);
      }
      pushPoint(x, y, true, pt(x2, y2));
      cx = x;
      cy = y;
      prevCtrlX = x2;
      prevCtrlY = y2;
      continue;
    }

    if (upper === "S") {
      const x1 = prevCtrlX !== null ? 2 * cx - prevCtrlX : cx;
      const y1 = prevCtrlY !== null ? 2 * cy - prevCtrlY : cy;
      const x2 = (rel ? cx : 0) + nextNum();
      const y2 = (rel ? cy : 0) + nextNum();
      const x = (rel ? cx : 0) + nextNum();
      const y = (rel ? cy : 0) + nextNum();
      if (nodes.length > 0) {
        nodes[nodes.length - 1].handleOut = pt(x1, y1);
      }
      pushPoint(x, y, true, pt(x2, y2));
      cx = x;
      cy = y;
      prevCtrlX = x2;
      prevCtrlY = y2;
      continue;
    }

    if (upper === "Q") {
      const qx = (rel ? cx : 0) + nextNum();
      const qy = (rel ? cy : 0) + nextNum();
      const x = (rel ? cx : 0) + nextNum();
      const y = (rel ? cy : 0) + nextNum();
      const c1x = cx + (2 / 3) * (qx - cx);
      const c1y = cy + (2 / 3) * (qy - cy);
      const c2x = x + (2 / 3) * (qx - x);
      const c2y = y + (2 / 3) * (qy - y);
      if (nodes.length > 0) {
        nodes[nodes.length - 1].handleOut = pt(c1x, c1y);
      }
      pushPoint(x, y, true, pt(c2x, c2y));
      cx = x;
      cy = y;
      prevCtrlX = qx;
      prevCtrlY = qy;
      continue;
    }

    if (upper === "T") {
      const qx: number = prevCtrlX !== null ? 2 * cx - prevCtrlX : cx;
      const qy: number = prevCtrlY !== null ? 2 * cy - prevCtrlY : cy;
      const x = (rel ? cx : 0) + nextNum();
      const y = (rel ? cy : 0) + nextNum();
      const c1x = cx + (2 / 3) * (qx - cx);
      const c1y = cy + (2 / 3) * (qy - cy);
      const c2x = x + (2 / 3) * (qx - x);
      const c2y = y + (2 / 3) * (qy - y);
      if (nodes.length > 0) {
        nodes[nodes.length - 1].handleOut = pt(c1x, c1y);
      }
      pushPoint(x, y, true, pt(c2x, c2y));
      cx = x;
      cy = y;
      prevCtrlX = qx;
      prevCtrlY = qy;
      continue;
    }

    if (upper === "A") {
      let rx = Math.abs(nextNum());
      let ry = Math.abs(nextNum());
      const xAxisRotation = (nextNum() * Math.PI) / 180;
      const largeArcFlag = nextNum() !== 0;
      const sweepFlag = nextNum() !== 0;
      const x = (rel ? cx : 0) + nextNum();
      const y = (rel ? cy : 0) + nextNum();

      if (rx === 0 || ry === 0 || (cx === x && cy === y)) {
        cx = x;
        cy = y;
        pushPoint(x, y, false);
        prevCtrlX = null;
        prevCtrlY = null;
        continue;
      }

      const cosPhi = Math.cos(xAxisRotation);
      const sinPhi = Math.sin(xAxisRotation);
      const dx2 = (cx - x) / 2;
      const dy2 = (cy - y) / 2;
      const x1p = cosPhi * dx2 + sinPhi * dy2;
      const y1p = -sinPhi * dx2 + cosPhi * dy2;

      const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
      if (lambda > 1) {
        const s = Math.sqrt(lambda);
        rx *= s;
        ry *= s;
      }

      const num = Math.max(
        0,
        rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p
      );
      const den = Math.max(1e-6, rx * rx * y1p * y1p + ry * ry * x1p * x1p);
      const coef = (largeArcFlag === sweepFlag ? -1 : 1) * Math.sqrt(num / den);
      const cxp = coef * ((rx * y1p) / ry);
      const cyp = coef * (-(ry * x1p) / rx);

      const centerX = cosPhi * cxp - sinPhi * cyp + (cx + x) / 2;
      const centerY = sinPhi * cxp + cosPhi * cyp + (cy + y) / 2;

      const vecAngle = (ux: number, uy: number, vx: number, vy: number) => {
        const dot = ux * vx + uy * vy;
        const len = Math.sqrt((ux * ux + uy * uy) * (vx * vx + vy * vy)) || 1;
        const ang = Math.acos(Math.max(-1, Math.min(1, dot / len)));
        return ux * vy - uy * vx < 0 ? -ang : ang;
      };

      const ux = (x1p - cxp) / rx;
      const uy = (y1p - cyp) / ry;
      const vx = (-x1p - cxp) / rx;
      const vy = (-y1p - cyp) / ry;
      const theta1 = vecAngle(1, 0, ux, uy);
      let dTheta = vecAngle(ux, uy, vx, vy);
      if (!sweepFlag && dTheta > 0) dTheta -= 2 * Math.PI;
      if (sweepFlag && dTheta < 0) dTheta += 2 * Math.PI;

      const segs = Math.max(1, Math.ceil(Math.abs(dTheta) / (Math.PI / 2)));
      const delta = dTheta / segs;
      const alpha = (4 / 3) * Math.tan(delta / 4);

      let t = theta1;
      for (let s = 0; s < segs; s++) {
        const tNext = t + delta;
        const cosT = Math.cos(t);
        const sinT = Math.sin(t);
        const cosN = Math.cos(tNext);
        const sinN = Math.sin(tNext);

        const p1x = cosT - alpha * sinT;
        const p1y = sinT + alpha * cosT;
        const p2x = cosN + alpha * sinN;
        const p2y = sinN - alpha * cosN;

        const c1x = centerX + cosPhi * rx * p1x - sinPhi * ry * p1y;
        const c1y = centerY + sinPhi * rx * p1x + cosPhi * ry * p1y;
        const c2x = centerX + cosPhi * rx * p2x - sinPhi * ry * p2y;
        const c2y = centerY + sinPhi * rx * p2x + cosPhi * ry * p2y;
        const ex = centerX + cosPhi * rx * cosN - sinPhi * ry * sinN;
        const ey = centerY + sinPhi * rx * cosN + cosPhi * ry * sinN;

        if (nodes.length > 0) {
          nodes[nodes.length - 1].handleOut = pt(c1x, c1y);
        }
        pushPoint(ex, ey, true, pt(c2x, c2y));
        t = tNext;
      }
      cx = x;
      cy = y;
      prevCtrlX = null;
      prevCtrlY = null;
      continue;
    }

    idx++;
  }

  return nodes;
}
export function buildPhase2PresetShape(params: {
  presetId: string;
  artboardId: string;
  pt: Point2D;
  isLightTheme?: boolean;
  layerId?: string;
}): GarmentShape | null {
  const preset = getPhase2PresetById(params.presetId);
  if (!preset) return null;

  const w = preset.defaultW;
  const h = preset.defaultH;
  const prefix = `p2-${preset.id}`;
  const anchors = parseSvgPathToAnchors(preset.svgPathD, 1, 1, prefix);
  const stroke = params.isLightTheme === false ? "#e2e8f0" : "#1d211e";

  return {
    id: `p2-${preset.id}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    artboardId: params.artboardId,
    layerId: params.layerId ?? "layer-silhouette-trace",
    name: preset.label,
    kind: "path",
    x: Math.round(params.pt.x - w / 2),
    y: Math.round(params.pt.y - h / 2),
    w,
    h,
    closed: preset.closed,
    anchors,
    fill: preset.closed ? "rgba(15, 76, 129, 0.08)" : "none",
    stroke,
    strokeWidth: 1.5,
    stitchPreset: "SOLID_SEAM",
    opacity: 1,
    locked: false,
    visible: true,
  };
}
