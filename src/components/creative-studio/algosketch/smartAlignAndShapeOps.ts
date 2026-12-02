import { GarmentShape } from "./sketchTypes";

export type AlignEdgeMode =
  | "ALIGN_LEFT"
  | "ALIGN_CENTER_H"
  | "ALIGN_RIGHT"
  | "ALIGN_TOP"
  | "ALIGN_MIDDLE_V"
  | "ALIGN_BOTTOM";

export type DistributeAxisMode = "DISTRIBUTE_H" | "DISTRIBUTE_V";

export interface ShapeBounds {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SmartGuideLine {
  axis: "X" | "Y";
  pos: number;
  label: string;
}

export function getShapeBounds(shape: GarmentShape): ShapeBounds {
  const x = shape.x ?? 0;
  const y = shape.y ?? 0;
  const w = Math.max(1, Math.abs(shape.w ?? 80));
  const h = Math.max(1, Math.abs(shape.h ?? 80));
  return { x, y, w, h };
}

export function computeSmartGuides(
  targetBounds: ShapeBounds,
  otherShapes: GarmentShape[],
  artboardWidth: number,
  artboardHeight: number,
  thresholdPx = 6
): SmartGuideLine[] {
  const guides: SmartGuideLine[] = [];
  const tCenterX = targetBounds.x + targetBounds.w / 2;
  const tRight = targetBounds.x + targetBounds.w;
  const tCenterY = targetBounds.y + targetBounds.h / 2;
  const tBottom = targetBounds.y + targetBounds.h;

  const xCandidates: Array<{ pos: number; label: string }> = [
    { pos: artboardWidth / 2, label: "Board Center X" },
  ];
  const yCandidates: Array<{ pos: number; label: string }> = [
    { pos: artboardHeight / 2, label: "Board Center Y" },
  ];

  for (const sh of otherShapes) {
    if (!sh.visible) continue;
    const b = getShapeBounds(sh);
    xCandidates.push(
      { pos: b.x, label: `${sh.name} Left` },
      { pos: b.x + b.w / 2, label: `${sh.name} Center X` },
      { pos: b.x + b.w, label: `${sh.name} Right` }
    );
    yCandidates.push(
      { pos: b.y, label: `${sh.name} Top` },
      { pos: b.y + b.h / 2, label: `${sh.name} Center Y` },
      { pos: b.y + b.h, label: `${sh.name} Bottom` }
    );
  }

  for (const c of xCandidates) {
    if (
      Math.abs(targetBounds.x - c.pos) <= thresholdPx ||
      Math.abs(tCenterX - c.pos) <= thresholdPx ||
      Math.abs(tRight - c.pos) <= thresholdPx
    ) {
      guides.push({ axis: "X", pos: Math.round(c.pos), label: c.label });
    }
  }

  for (const c of yCandidates) {
    if (
      Math.abs(targetBounds.y - c.pos) <= thresholdPx ||
      Math.abs(tCenterY - c.pos) <= thresholdPx ||
      Math.abs(tBottom - c.pos) <= thresholdPx
    ) {
      guides.push({ axis: "Y", pos: Math.round(c.pos), label: c.label });
    }
  }

  return guides;
}

export function alignSelectedShapes6Way(
  shapes: GarmentShape[],
  selectedIds: string[],
  mode: AlignEdgeMode
): GarmentShape[] {
  if (selectedIds.length < 2) return shapes;
  const selectedSet = new Set(selectedIds);
  const targets = shapes.filter((s) => selectedSet.has(s.id) && !s.locked);
  if (targets.length < 2) return shapes;

  const boundsList = targets.map((t) => ({ id: t.id, b: getShapeBounds(t) }));
  const minX = Math.min(...boundsList.map((item) => item.b.x));
  const maxRight = Math.max(...boundsList.map((item) => item.b.x + item.b.w));
  const centerX = (minX + maxRight) / 2;

  const minY = Math.min(...boundsList.map((item) => item.b.y));
  const maxBottom = Math.max(...boundsList.map((item) => item.b.y + item.b.h));
  const centerY = (minY + maxBottom) / 2;

  return shapes.map((sh) => {
    if (!selectedSet.has(sh.id) || sh.locked) return sh;
    const b = getShapeBounds(sh);
    switch (mode) {
      case "ALIGN_LEFT":
        return { ...sh, x: minX };
      case "ALIGN_CENTER_H":
        return { ...sh, x: Math.round(centerX - b.w / 2) };
      case "ALIGN_RIGHT":
        return { ...sh, x: Math.round(maxRight - b.w) };
      case "ALIGN_TOP":
        return { ...sh, y: minY };
      case "ALIGN_MIDDLE_V":
        return { ...sh, y: Math.round(centerY - b.h / 2) };
      case "ALIGN_BOTTOM":
        return { ...sh, y: Math.round(maxBottom - b.h) };
      default:
        return sh;
    }
  });
}

export function distributeSelectedShapes(
  shapes: GarmentShape[],
  selectedIds: string[],
  mode: DistributeAxisMode
): GarmentShape[] {
  if (selectedIds.length < 3) return shapes;
  const selectedSet = new Set(selectedIds);
  const targets = shapes.filter((s) => selectedSet.has(s.id) && !s.locked);
  if (targets.length < 3) return shapes;

  if (mode === "DISTRIBUTE_H") {
    const sorted = [...targets].sort(
      (a, b) => getShapeBounds(a).x - getShapeBounds(b).x
    );
    const first = getShapeBounds(sorted[0]);
    const last = getShapeBounds(sorted[sorted.length - 1]);
    const totalSpan = last.x + last.w - first.x;
    const sumWidths = sorted.reduce((acc, s) => acc + getShapeBounds(s).w, 0);
    const gap = (totalSpan - sumWidths) / (sorted.length - 1);

    const posMap = new Map<string, number>();
    let cursor = first.x;
    for (const item of sorted) {
      posMap.set(item.id, Math.round(cursor));
      cursor += getShapeBounds(item).w + gap;
    }

    return shapes.map((sh) =>
      posMap.has(sh.id) ? { ...sh, x: posMap.get(sh.id)! } : sh
    );
  }

  const sorted = [...targets].sort(
    (a, b) => getShapeBounds(a).y - getShapeBounds(b).y
  );
  const first = getShapeBounds(sorted[0]);
  const last = getShapeBounds(sorted[sorted.length - 1]);
  const totalSpan = last.y + last.h - first.y;
  const sumHeights = sorted.reduce((acc, s) => acc + getShapeBounds(s).h, 0);
  const gap = (totalSpan - sumHeights) / (sorted.length - 1);

  const posMap = new Map<string, number>();
  let cursor = first.y;
  for (const item of sorted) {
    posMap.set(item.id, Math.round(cursor));
    cursor += getShapeBounds(item).h + gap;
  }

  return shapes.map((sh) =>
    posMap.has(sh.id) ? { ...sh, y: posMap.get(sh.id)! } : sh
  );
}

export function applyLiveCornerRadiusWidget(
  shape: GarmentShape,
  radiusPx: number
): GarmentShape {
  const b = getShapeBounds(shape);
  const maxAllowed = Math.max(0, Math.floor(Math.min(b.w, b.h) / 2));
  const clamped = Math.max(0, Math.min(maxAllowed, Math.round(radiusPx)));
  return {
    ...shape,
    cornerRadius: clamped,
  };
}
