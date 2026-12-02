import { GarmentShape } from "./sketchTypes";

export type AlignMode =
  | "ALIGN_LEFT"
  | "ALIGN_CENTER_X"
  | "ALIGN_RIGHT"
  | "ALIGN_TOP"
  | "ALIGN_MIDDLE_Y"
  | "ALIGN_BOTTOM";

export type DistributeAxis = "HORIZONTAL" | "VERTICAL";

function getShapeBounds(shape: GarmentShape): {
  x: number;
  y: number;
  w: number;
  h: number;
} {
  return {
    x: shape.x ?? 0,
    y: shape.y ?? 0,
    w: Math.max(4, Math.abs(shape.w ?? 60)),
    h: Math.max(4, Math.abs(shape.h ?? 60)),
  };
}

function shiftShapeBy(
  shape: GarmentShape,
  dx: number,
  dy: number
): GarmentShape {
  if (dx === 0 && dy === 0) return shape;
  return {
    ...shape,
    x: Number(((shape.x ?? 0) + dx).toFixed(2)),
    y: Number(((shape.y ?? 0) + dy).toFixed(2)),
    anchors: shape.anchors?.map((anc) => ({
      ...anc,
      point: {
        x: Number((anc.point.x + dx).toFixed(2)),
        y: Number((anc.point.y + dy).toFixed(2)),
      },
      handleIn: anc.handleIn
        ? {
            x: Number((anc.handleIn.x + dx).toFixed(2)),
            y: Number((anc.handleIn.y + dy).toFixed(2)),
          }
        : undefined,
      handleOut: anc.handleOut
        ? {
            x: Number((anc.handleOut.x + dx).toFixed(2)),
            y: Number((anc.handleOut.y + dy).toFixed(2)),
          }
        : undefined,
    })),
  };
}

export function alignSelectedShapes(
  shapes: GarmentShape[],
  selectedIds: string[],
  mode: AlignMode,
  artboardWidth: number,
  artboardHeight: number
): GarmentShape[] {
  if (selectedIds.length === 0) return shapes;
  const selectedSet = new Set(selectedIds);
  const targets = shapes.filter((s) => selectedSet.has(s.id));
  if (targets.length === 0) return shapes;

  const isMulti = targets.length > 1;
  const boundsList = targets.map(getShapeBounds);
  const groupLeft = Math.min(...boundsList.map((b) => b.x));
  const groupRight = Math.max(...boundsList.map((b) => b.x + b.w));
  const groupTop = Math.min(...boundsList.map((b) => b.y));
  const groupBottom = Math.max(...boundsList.map((b) => b.y + b.h));
  const groupCenterX = (groupLeft + groupRight) / 2;
  const groupMiddleY = (groupTop + groupBottom) / 2;

  const refLeft = isMulti ? groupLeft : 0;
  const refRight = isMulti ? groupRight : artboardWidth;
  const refCenterX = isMulti ? groupCenterX : artboardWidth / 2;
  const refTop = isMulti ? groupTop : 0;
  const refBottom = isMulti ? groupBottom : artboardHeight;
  const refMiddleY = isMulti ? groupMiddleY : artboardHeight / 2;

  return shapes.map((sh) => {
    if (!selectedSet.has(sh.id)) return sh;
    const b = getShapeBounds(sh);
    let dx = 0;
    let dy = 0;

    if (mode === "ALIGN_LEFT") dx = refLeft - b.x;
    else if (mode === "ALIGN_CENTER_X") dx = refCenterX - (b.x + b.w / 2);
    else if (mode === "ALIGN_RIGHT") dx = refRight - (b.x + b.w);
    else if (mode === "ALIGN_TOP") dy = refTop - b.y;
    else if (mode === "ALIGN_MIDDLE_Y") dy = refMiddleY - (b.y + b.h / 2);
    else if (mode === "ALIGN_BOTTOM") dy = refBottom - (b.y + b.h);

    return shiftShapeBy(sh, dx, dy);
  });
}

export function distributeSelectedShapes(
  shapes: GarmentShape[],
  selectedIds: string[],
  axis: DistributeAxis
): GarmentShape[] {
  if (selectedIds.length < 3) return shapes;
  const selectedSet = new Set(selectedIds);
  const targets = shapes.filter((s) => selectedSet.has(s.id));
  if (targets.length < 3) return shapes;

  const entries = targets
    .map((sh) => ({ id: sh.id, bounds: getShapeBounds(sh) }))
    .sort((a, b) =>
      axis === "HORIZONTAL"
        ? a.bounds.x + a.bounds.w / 2 - (b.bounds.x + b.bounds.w / 2)
        : a.bounds.y + a.bounds.h / 2 - (b.bounds.y + b.bounds.h / 2)
    );

  const first = entries[0].bounds;
  const last = entries[entries.length - 1].bounds;

  const deltaById = new Map<string, { dx: number; dy: number }>();

  if (axis === "HORIZONTAL") {
    const startCenter = first.x + first.w / 2;
    const endCenter = last.x + last.w / 2;
    const step = (endCenter - startCenter) / (entries.length - 1);
    entries.forEach((item, idx) => {
      const targetCenter = startCenter + step * idx;
      const currentCenter = item.bounds.x + item.bounds.w / 2;
      deltaById.set(item.id, { dx: targetCenter - currentCenter, dy: 0 });
    });
  } else {
    const startMiddle = first.y + first.h / 2;
    const endMiddle = last.y + last.h / 2;
    const step = (endMiddle - startMiddle) / (entries.length - 1);
    entries.forEach((item, idx) => {
      const targetMiddle = startMiddle + step * idx;
      const currentMiddle = item.bounds.y + item.bounds.h / 2;
      deltaById.set(item.id, { dx: 0, dy: targetMiddle - currentMiddle });
    });
  }

  return shapes.map((sh) => {
    const delta = deltaById.get(sh.id);
    if (!delta) return sh;
    return shiftShapeBy(sh, delta.dx, delta.dy);
  });
}