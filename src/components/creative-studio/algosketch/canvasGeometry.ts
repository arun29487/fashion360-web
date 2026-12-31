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

export function snapCoord(val: number, snapEnabled: boolean): number {
  if (!snapEnabled) return Math.round(val);
  return Math.round(val / 10) * 10;
}

export function getShapeBox(sh: GarmentShape): ShapeBox {
  if (sh.kind === "path" && sh.anchors && sh.anchors.length > 0) {
    const ox = sh.x ?? 0;
    const oy = sh.y ?? 0;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const a of sh.anchors) {
      const px = a.point.x + ox;
      const py = a.point.y + oy;
      if (px < minX) minX = px;
      if (py < minY) minY = py;
      if (px > maxX) maxX = px;
      if (py > maxY) maxY = py;
    }
    if (Number.isFinite(minX) && Number.isFinite(minY)) {
      return {
        left: minX,
        top: minY,
        right: maxX,
        bottom: maxY,
        cx: (minX + maxX) / 2,
        cy: (minY + maxY) / 2,
      };
    }
  }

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
    const angle = (i * 2 * Math.PI) / count - Math.PI / 2;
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
  const count = Math.max(3, Math.round(pointsCount));
  const cx = x + w / 2;
  const cy = y + h / 2;
  const rxOuter = Math.max(8, Math.abs(w / 2));
  const ryOuter = Math.max(8, Math.abs(h / 2));
  const rxInner = Math.max(3, rxOuter * innerRatio);
  const ryInner = Math.max(3, ryOuter * innerRatio);
  const pts: string[] = [];
  for (let i = 0; i < count * 2; i++) {
    const isOuter = i % 2 === 0;
    const rx = isOuter ? rxOuter : rxInner;
    const ry = isOuter ? ryOuter : ryInner;
    const angle = (i * Math.PI) / count - Math.PI / 2;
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
  startAngleDeg = 0,
  endAngleDeg = 180
): string {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const rx = Math.max(8, Math.abs(w / 2));
  const ry = Math.max(8, Math.abs(h / 2));
  const startRad = (startAngleDeg * Math.PI) / 180;
  const endRad = (endAngleDeg * Math.PI) / 180;
  const x1 = cx + rx * Math.cos(startRad);
  const y1 = cy + ry * Math.sin(startRad);
  const x2 = cx + rx * Math.cos(endRad);
  const y2 = cy + ry * Math.sin(endRad);
  const deltaDeg = endAngleDeg - startAngleDeg;
  const largeArc = Math.abs(deltaDeg) > 180 ? 1 : 0;
  const sweep = deltaDeg >= 0 ? 1 : 0;
  return `M ${Math.round(x1)} ${Math.round(y1)} A ${Math.round(rx)} ${Math.round(
    ry
  )} 0 ${largeArc} ${sweep} ${Math.round(x2)} ${Math.round(y2)}`;
}

export function buildSpiralAnchors(
  cx: number,
  cy: number,
  radius = 48,
  turns = 3,
  stepsPerTurn = 12
): AnchorNode[] {
  const totalSteps = Math.max(8, Math.round(turns * stepsPerTurn));
  const points: Point2D[] = [];
  for (let i = 0; i <= totalSteps; i++) {
    const t = i / totalSteps;
    const angle = t * turns * Math.PI * 2;
    const r = Math.max(2, t * radius);
    points.push({
      x: Math.round(cx + Math.cos(angle) * r),
      y: Math.round(cy + Math.sin(angle) * r),
    });
  }
  return computeCurvatureAnchors(points, false);
}

export function buildSvgPathD(anchors: AnchorNode[], closed = true): string {
  if (!anchors || anchors.length === 0) return "";
  const parts: string[] = [];
  let subStartIdx = 0;

  for (let i = 0; i < anchors.length; i++) {
    const cur = anchors[i] as AnchorNode & { subPathBreak?: boolean };
    if (i === 0 || cur.subPathBreak) {
      if (i > 0 && closed) parts.push("Z");
      subStartIdx = i;
      parts.push(`M ${cur.point.x} ${cur.point.y}`);
      continue;
    }
    const prev = anchors[i - 1];
    if (prev.handleOut || cur.handleIn) {
      const c1 = prev.handleOut ?? prev.point;
      const c2 = cur.handleIn ?? cur.point;
      parts.push(`C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${cur.point.x} ${cur.point.y}`);
    } else {
      parts.push(`L ${cur.point.x} ${cur.point.y}`);
    }
  }

  if (closed && anchors.length > subStartIdx + 1) {
    parts.push("Z");
  }
  return parts.join(" ");
}

export function computeCurvatureAnchors(
  points: Point2D[],
  closed = false
): AnchorNode[] {
  if (points.length === 0) return [];
  if (points.length === 1) {
    return [{ id: "anc-0", point: points[0], smooth: true }];
  }

  return points.map((pt, idx) => {
    const prev =
      points[(idx - 1 + points.length) % points.length] ?? points[idx];
    const next = points[(idx + 1) % points.length] ?? points[idx];
    const isEnd = !closed && (idx === 0 || idx === points.length - 1);

    if (isEnd) {
      const neighbor = idx === 0 ? next : prev;
      const dx = (neighbor.x - pt.x) * 0.25;
      const dy = (neighbor.y - pt.y) * 0.25;
      return {
        id: `anc-${idx}`,
        point: pt,
        smooth: true,
        handleIn: idx === points.length - 1 ? { x: pt.x + dx, y: pt.y + dy } : undefined,
        handleOut: idx === 0 ? { x: pt.x + dx, y: pt.y + dy } : undefined,
      };
    }

    const vx = next.x - prev.x;
    const vy = next.y - prev.y;
    const len = Math.hypot(vx, vy) || 1;
    const ux = vx / len;
    const uy = vy / len;
    const dPrev = Math.hypot(pt.x - prev.x, pt.y - prev.y) * 0.3;
    const dNext = Math.hypot(next.x - pt.x, next.y - pt.y) * 0.3;

    return {
      id: `anc-${idx}`,
      point: pt,
      smooth: true,
      handleIn: { x: pt.x - ux * dPrev, y: pt.y - uy * dPrev },
      handleOut: { x: pt.x + ux * dNext, y: pt.y + uy * dNext },
    };
  });
}

export function simplifyPencilPoints(pts: Point2D[]): Point2D[] {
  if (pts.length <= 2) return pts;
  const out: Point2D[] = [pts[0]];
  let last = pts[0];
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i];
    if (Math.hypot(p.x - last.x, p.y - last.y) >= 8) {
      out.push(p);
      last = p;
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

export function computeMeasure(start: Point2D, end: Point2D): MeasureReadout {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const distancePx = Math.round(Math.hypot(dx, dy));
  const rawDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  const angleDeg = Math.round(((rawDeg % 360) + 360) % 360);
  return { start, end, distancePx, angleDeg };
}