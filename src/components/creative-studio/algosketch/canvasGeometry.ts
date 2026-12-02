import { AnchorNode, GarmentShape, Point2D } from "./sketchTypes";

export interface ShapeBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
  cx: number;
  cy: number;
}

export interface MeasureReadout {
  start: Point2D;
  end: Point2D;
  distancePx: number;
  angleDeg: number;
}

export function snapCoord(val: number, enabled: boolean, step = 10): number {
  if (!enabled) return Math.round(val);
  return Math.round(val / step) * step;
}

export function getShapeBox(sh: GarmentShape): ShapeBox {
  const x = sh.x ?? 120;
  const y = sh.y ?? 100;
  const w = sh.w ?? 160;
  const h = sh.h ?? 120;
  const left = Math.min(x, x + w);
  const right = Math.max(x, x + w);
  const top = Math.min(y, y + h);
  const bottom = Math.max(y, y + h);
  return {
    left,
    top,
    right,
    bottom,
    cx: (left + right) / 2,
    cy: (top + bottom) / 2,
  };
}

export function boxesIntersect(a: ShapeBox, b: ShapeBox): boolean {
  return (
    a.left <= b.right &&
    a.right >= b.left &&
    a.top <= b.bottom &&
    a.bottom >= b.top
  );
}

export function pointInPolygon(pt: Point2D, poly: Point2D[]): boolean {
  if (poly.length < 3) return false;
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect =
      yi > pt.y !== yj > pt.y &&
      pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi || 1) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function buildPolygonPoints(
  x: number,
  y: number,
  w: number,
  h: number,
  sides = 6
): string {
  const count = Math.max(3, Math.round(sides));
  const cx = x + w / 2;
  const cy = y + h / 2;
  const rx = Math.max(6, Math.abs(w / 2));
  const ry = Math.max(6, Math.abs(h / 2));
  const pts: string[] = [];
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
    pts.push(
      `${Math.round(cx + rx * Math.cos(angle))},${Math.round(
        cy + ry * Math.sin(angle)
      )}`
    );
  }
  return pts.join(" ");
}

export function buildStarPoints(
  x: number,
  y: number,
  w: number,
  h: number,
  pointsCount = 5,
  innerRatio = 0.45
): string {
  const spikes = Math.max(3, Math.round(pointsCount));
  const cx = x + w / 2;
  const cy = y + h / 2;
  const outerRx = Math.max(8, Math.abs(w / 2));
  const outerRy = Math.max(8, Math.abs(h / 2));
  const innerRx = outerRx * Math.max(0.15, Math.min(0.85, innerRatio));
  const innerRy = outerRy * Math.max(0.15, Math.min(0.85, innerRatio));
  const pts: string[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / spikes;
    const rx = i % 2 === 0 ? outerRx : innerRx;
    const ry = i % 2 === 0 ? outerRy : innerRy;
    pts.push(
      `${Math.round(cx + rx * Math.cos(angle))},${Math.round(
        cy + ry * Math.sin(angle)
      )}`
    );
  }
  return pts.join(" ");
}

export function buildArcPathD(
  x: number,
  y: number,
  w: number,
  h: number,
  startDeg = 0,
  endDeg = 180
): string {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const rx = Math.max(6, Math.abs(w / 2));
  const ry = Math.max(6, Math.abs(h / 2));
  const rad1 = (startDeg * Math.PI) / 180;
  const rad2 = (endDeg * Math.PI) / 180;
  const x1 = Math.round(cx + rx * Math.cos(rad1));
  const y1 = Math.round(cy + ry * Math.sin(rad1));
  const x2 = Math.round(cx + rx * Math.cos(rad2));
  const y2 = Math.round(cy + ry * Math.sin(rad2));
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${rx} ${ry} 0 ${largeArc} 1 ${x2} ${y2}`;
}

export function computeCurvatureAnchors(
  pts: Point2D[],
  closed: boolean
): AnchorNode[] {
  return pts.map((pt, idx) => {
    const prev = pts[idx - 1] ?? (closed ? pts[pts.length - 1] : undefined);
    const next = pts[idx + 1] ?? (closed ? pts[0] : undefined);
    let handleIn: Point2D | undefined;
    let handleOut: Point2D | undefined;

    if (prev && next) {
      const vx = next.x - prev.x;
      const vy = next.y - prev.y;
      const len = Math.hypot(vx, vy) || 1;
      const t = Math.min(28, len * 0.22);
      const ux = (vx / len) * t;
      const uy = (vy / len) * t;
      handleIn = { x: Math.round(pt.x - ux), y: Math.round(pt.y - uy) };
      handleOut = { x: Math.round(pt.x + ux), y: Math.round(pt.y + uy) };
    } else if (next) {
      handleOut = {
        x: Math.round(pt.x + (next.x - pt.x) * 0.25),
        y: Math.round(pt.y + (next.y - pt.y) * 0.25),
      };
    } else if (prev) {
      handleIn = {
        x: Math.round(pt.x + (prev.x - pt.x) * 0.25),
        y: Math.round(pt.y + (prev.y - pt.y) * 0.25),
      };
    }

    return {
      id: `anc-cv-${idx}-${Date.now()}`,
      point: pt,
      handleIn,
      handleOut,
      smooth: true,
    };
  });
}

export function buildSpiralAnchors(
  x: number,
  y: number,
  w: number,
  h: number
): AnchorNode[] {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const maxR = Math.max(16, Math.min(Math.abs(w), Math.abs(h)) / 2);
  const steps = 28;
  const pts: Point2D[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * Math.PI * 5;
    const r = maxR * t;
    pts.push({
      x: Math.round(cx + r * Math.cos(angle)),
      y: Math.round(cy + r * Math.sin(angle)),
    });
  }
  return computeCurvatureAnchors(pts, false);
}

export function simplifyPencilPoints(pts: Point2D[], minStep = 14): Point2D[] {
  if (pts.length <= 2) return pts;
  const out: Point2D[] = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const last = out[out.length - 1];
    if (Math.hypot(pts[i].x - last.x, pts[i].y - last.y) >= minStep) {
      out.push(pts[i]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

export function buildSvgPathD(anchors: AnchorNode[], closed = true): string {
  if (anchors.length === 0) return "";
  const cmds: string[] = [`M ${anchors[0].point.x} ${anchors[0].point.y}`];
  for (let i = 1; i < anchors.length; i++) {
    const prev = anchors[i - 1];
    const curr = anchors[i];
    if (prev.handleOut || curr.handleIn) {
      const c1 = prev.handleOut ?? prev.point;
      const c2 = curr.handleIn ?? curr.point;
      cmds.push(
        `C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${curr.point.x} ${curr.point.y}`
      );
    } else {
      cmds.push(`L ${curr.point.x} ${curr.point.y}`);
    }
  }
  if (closed && anchors.length > 2) {
    const last = anchors[anchors.length - 1];
    const first = anchors[0];
    if (last.handleOut || first.handleIn) {
      const c1 = last.handleOut ?? last.point;
      const c2 = first.handleIn ?? first.point;
      cmds.push(
        `C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${first.point.x} ${first.point.y}`
      );
    }
    cmds.push("Z");
  }
  return cmds.join(" ");
}

export function computeMeasure(start: Point2D, end: Point2D): MeasureReadout {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const distancePx = Math.round(Math.hypot(dx, dy) * 10) / 10;
  const angleDeg =
    Math.round(((Math.atan2(dy, dx) * 180) / Math.PI) * 10) / 10;
  return { start, end, distancePx, angleDeg };
}