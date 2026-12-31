import { AnchorNode, GarmentShape, Point2D } from "./sketchTypes";

function shapeBounds(sh: GarmentShape): { left: number; top: number; right: number; bottom: number } {
  if (sh.anchors && sh.anchors.length > 0) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const a of sh.anchors) {
      if (a.point.x < minX) minX = a.point.x;
      if (a.point.y < minY) minY = a.point.y;
      if (a.point.x > maxX) maxX = a.point.x;
      if (a.point.y > maxY) maxY = a.point.y;
    }
    if (Number.isFinite(minX)) {
      return { left: minX, top: minY, right: maxX, bottom: maxY };
    }
  }
  const x = sh.x ?? 0;
  const y = sh.y ?? 0;
  const w = sh.w ?? 0;
  const h = sh.h ?? 0;
  return { left: x, top: y, right: x + w, bottom: y + h };
}

function isStitchShape(sh: GarmentShape): boolean {
  return (
    sh.kind === "stitch" ||
    Boolean(sh.stitchPreset && sh.stitchPreset !== "SOLID_SEAM") ||
    /stitch|hem|seam/i.test(sh.name || "")
  );
}

export function groupSelectedShapes(
  shapes: GarmentShape[],
  selectedIds: string[]
): { nextShapes: GarmentShape[]; groupId: string | null } {
  if (selectedIds.length < 2) {
    return { nextShapes: shapes, groupId: null };
  }
  const idSet = new Set(selectedIds);
  const selectedBounds = shapes
    .filter((s) => idSet.has(s.id))
    .map(shapeBounds);

  const boxLeft = Math.min(...selectedBounds.map((b) => b.left)) - 12;
  const boxTop = Math.min(...selectedBounds.map((b) => b.top)) - 12;
  const boxRight = Math.max(...selectedBounds.map((b) => b.right)) + 12;
  const boxBottom = Math.max(...selectedBounds.map((b) => b.bottom)) + 12;

  for (const sh of shapes) {
    if (idSet.has(sh.id)) continue;
    if (!isStitchShape(sh)) continue;
    const sb = shapeBounds(sh);
    const overlaps =
      sb.right >= boxLeft &&
      sb.left <= boxRight &&
      sb.bottom >= boxTop &&
      sb.top <= boxBottom;
    if (overlaps) {
      idSet.add(sh.id);
    }
  }

  const groupId = `grp-${Date.now()}`;
  const nextShapes = shapes.map((sh) => {
    if (!idSet.has(sh.id)) return sh;
    const prevChain = sh.groupId ? sh.groupId.split("::") : [];
    const nestedId = prevChain.length > 0 ? `${prevChain[prevChain.length - 1]}>${groupId}` : groupId;
    return { ...sh, groupId: nestedId };
  });
  return { nextShapes, groupId };
}

export function ungroupSelectedShapes(
  shapes: GarmentShape[],
  selectedIds: string[]
): { nextShapes: GarmentShape[]; ungroupedIds: string[] } {
  if (selectedIds.length === 0) {
    return { nextShapes: shapes, ungroupedIds: [] };
  }
  const groupIdsToClear = new Set<string>();
  const directIdsToClear = new Set<string>(selectedIds);

  for (const sh of shapes) {
    if (directIdsToClear.has(sh.id) && sh.groupId) {
      groupIdsToClear.add(sh.groupId);
    }
  }

  const ungroupedIds: string[] = [];
  const nextShapes = shapes.map((sh) => {
    const inTargetGroup = Boolean(sh.groupId && groupIdsToClear.has(sh.groupId));
    if (inTargetGroup || directIdsToClear.has(sh.id)) {
      ungroupedIds.push(sh.id);
      if (sh.groupId && sh.groupId.includes(">")) {
        const parts = sh.groupId.split(">");
        parts.pop();
        return { ...sh, groupId: parts.join(">") };
      }
      return { ...sh, groupId: undefined };
    }
    return sh;
  });

  return { nextShapes, ungroupedIds };
}

export function ungroupAllShapes(
  shapes: GarmentShape[],
  targetIds?: string[]
): { nextShapes: GarmentShape[]; ungroupedIds: string[] } {
  const targetSet = targetIds && targetIds.length > 0 ? new Set(targetIds) : null;
  const activeGroupIds = new Set<string>();

  for (const sh of shapes) {
    if ((!targetSet || targetSet.has(sh.id)) && sh.groupId) {
      activeGroupIds.add(sh.groupId);
    }
  }

  if (activeGroupIds.size === 0 && !targetSet) {
    for (const sh of shapes) {
      if (sh.groupId) activeGroupIds.add(sh.groupId);
    }
  }

  const ungroupedIds: string[] = [];
  const nextShapes = shapes.map((sh) => {
    const matchesGroup = Boolean(sh.groupId && activeGroupIds.has(sh.groupId));
    const matchesDirect = Boolean(targetSet && targetSet.has(sh.id) && sh.groupId);
    if (matchesGroup || matchesDirect) {
      ungroupedIds.push(sh.id);
      return {
        ...sh,
        groupId: undefined,
        parentGroupId: undefined,
      };
    }
    return sh;
  });

  return { nextShapes, ungroupedIds };
}

export function applyColorwayTintToShapes(
  shapes: GarmentShape[],
  selectedIds: string[],
  tintHex: string
): { nextShapes: GarmentShape[]; updatedCount: number } {
  if (selectedIds.length === 0) {
    return { nextShapes: shapes, updatedCount: 0 };
  }
  const idSet = new Set(selectedIds);
  let updatedCount = 0;
  const nextShapes = shapes.map((sh) => {
    if (!idSet.has(sh.id) || sh.locked) return sh;
    updatedCount++;
    const hasFill = sh.fill && sh.fill !== "none" && sh.fill !== "transparent";
    return {
      ...sh,
      fill: hasFill ? tintHex : sh.fill,
      stroke: hasFill ? sh.stroke : tintHex,
    };
  });
  return { nextShapes, updatedCount };
}
export function expandSelectionWithGroups(
  shapes: GarmentShape[],
  ids: string[]
): string[] {
  if (ids.length === 0) return [];
  const initialSet = new Set(ids);
  const activeGroups = new Set<string>();

  for (const sh of shapes) {
    if (initialSet.has(sh.id) && sh.groupId) {
      activeGroups.add(sh.groupId);
    }
  }

  if (activeGroups.size === 0) return Array.from(initialSet);

  const expanded: string[] = [];
  const seen = new Set<string>();
  for (const sh of shapes) {
    if (
      (initialSet.has(sh.id) || (sh.groupId && activeGroups.has(sh.groupId))) &&
      !seen.has(sh.id)
    ) {
      seen.add(sh.id);
      expanded.push(sh.id);
    }
  }
  return expanded;
}

export type ArrangeDirection =
  | "BRING_TO_FRONT"
  | "BRING_FORWARD"
  | "SEND_BACKWARD"
  | "SEND_TO_BACK";

export function arrangeShapesOrder(
  shapes: GarmentShape[],
  selectedIds: string[],
  direction: ArrangeDirection
): GarmentShape[] {
  if (selectedIds.length === 0 || shapes.length < 2) return shapes;
  const targetSet = new Set(selectedIds);
  const list = [...shapes];

  if (direction === "BRING_TO_FRONT") {
    const moving = list.filter((s) => targetSet.has(s.id));
    const rest = list.filter((s) => !targetSet.has(s.id));
    return [...rest, ...moving];
  }

  if (direction === "SEND_TO_BACK") {
    const moving = list.filter((s) => targetSet.has(s.id));
    const rest = list.filter((s) => !targetSet.has(s.id));
    return [...moving, ...rest];
  }

  if (direction === "BRING_FORWARD") {
    for (let i = list.length - 2; i >= 0; i--) {
      if (targetSet.has(list[i].id) && !targetSet.has(list[i + 1].id)) {
        const tmp = list[i];
        list[i] = list[i + 1];
        list[i + 1] = tmp;
      }
    }
    return list;
  }

  for (let i = 1; i < list.length; i++) {
    if (targetSet.has(list[i].id) && !targetSet.has(list[i - 1].id)) {
      const tmp = list[i];
      list[i] = list[i - 1];
      list[i - 1] = tmp;
    }
  }
  return list;
}

export function getIsolatedGroupIds(
  shapes: GarmentShape[],
  isolatedGroupId: string | null
): GarmentShape[] {
  if (!isolatedGroupId) return shapes;
  return shapes.filter((sh) => sh.groupId === isolatedGroupId);
}

function signedPolygonArea(pts: Point2D[]): number {
  let sum = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    sum += a.x * b.y - b.x * a.y;
  }
  return sum / 2;
}

export function buildCompoundKnockoutShape(
  shapes: GarmentShape[],
  selectedIds: string[],
  artboardId: string
): GarmentShape | null {
  const picked = shapes.filter((s) => selectedIds.includes(s.id));
  if (picked.length < 2) return null;

  const toBox = (sh: GarmentShape) => {
    const x = sh.x ?? 0;
    const y = sh.y ?? 0;
    const rawW = sh.w ?? 80;
    const rawH = sh.h ?? 80;
    const left = Math.min(x, x + rawW);
    const top = Math.min(y, y + rawH);
    const right = Math.max(x + 16, Math.max(x, x + rawW));
    const bottom = Math.max(y + 16, Math.max(y, y + rawH));
    return { left, top, right, bottom, w: right - left, h: bottom - top };
  };

  const first = toBox(picked[0]);
  const second = toBox(picked[1]);
  const originX = first.left;
  const originY = first.top;
  const tag = Date.now();
  const k = 0.5522847498;

  const buildAnchorsForShape = (
    sh: GarmentShape,
    box: { left: number; top: number; right: number; bottom: number; w: number; h: number },
    prefix: string
  ): Array<AnchorNode & { subPathBreak?: boolean }> => {
    const ox = box.left - originX;
    const oy = box.top - originY;
    const bw = box.w;
    const bh = box.h;

    if (sh.kind === "path" && sh.anchors && sh.anchors.length > 1) {
      return sh.anchors.map((a, i) => ({
        ...a,
        id: `${prefix}-${tag}-${i}`,
        point: {
          x: Number((a.point.x + ox).toFixed(2)),
          y: Number((a.point.y + oy).toFixed(2)),
        },
        handleIn: a.handleIn
          ? { x: Number((a.handleIn.x + ox).toFixed(2)), y: Number((a.handleIn.y + oy).toFixed(2)) }
          : undefined,
        handleOut: a.handleOut
          ? { x: Number((a.handleOut.x + ox).toFixed(2)), y: Number((a.handleOut.y + oy).toFixed(2)) }
          : undefined,
        subPathBreak: i === 0,
      }));
    }

    if (sh.kind === "ellipse") {
      const cx = ox + bw / 2;
      const cy = oy + bh / 2;
      const rx = bw / 2;
      const ry = bh / 2;
      const nodes = [
        { x: cx, y: oy, inX: cx - rx * k, inY: oy, outX: cx + rx * k, outY: oy },
        { x: ox + bw, y: cy, inX: ox + bw, inY: cy - ry * k, outX: ox + bw, outY: cy + ry * k },
        { x: cx, y: oy + bh, inX: cx + rx * k, inY: oy + bh, outX: cx - rx * k, outY: oy + bh },
        { x: ox, y: cy, inX: ox, inY: cy + ry * k, outX: ox, outY: cy - ry * k },
      ];
      return nodes.map((n, i) => ({
        id: `${prefix}-${tag}-${i}`,
        point: { x: Number(n.x.toFixed(2)), y: Number(n.y.toFixed(2)) },
        handleIn: { x: Number(n.inX.toFixed(2)), y: Number(n.inY.toFixed(2)) },
        handleOut: { x: Number(n.outX.toFixed(2)), y: Number(n.outY.toFixed(2)) },
        kind: "SMOOTH" as const,
        smooth: true,
        subPathBreak: i === 0,
      }));
    }

    if (sh.kind === "polygon" || sh.kind === "star") {
      const isStar = sh.kind === "star";
      const sides = Math.max(3, sh.sides ?? (isStar ? 5 : 6));
      const stepCount = isStar ? sides * 2 : sides;
      const innerRatio = sh.starInnerRatio ?? 0.45;
      const cx = ox + bw / 2;
      const cy = oy + bh / 2;
      const rx = bw / 2;
      const ry = bh / 2;
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < stepCount; i++) {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / stepCount;
        const scale = isStar && i % 2 === 1 ? innerRatio : 1;
        pts.push({
          x: Number((cx + rx * scale * Math.cos(angle)).toFixed(2)),
          y: Number((cy + ry * scale * Math.sin(angle)).toFixed(2)),
        });
      }
      return pts.map((pt, i) => ({
        id: `${prefix}-${tag}-${i}`,
        point: pt,
        kind: "CORNER" as const,
        smooth: false,
        subPathBreak: i === 0,
      }));
    }

    if (sh.kind === "notch") {
      const notchPts = [
        { x: Number(ox.toFixed(2)), y: Number(oy.toFixed(2)) },
        { x: Number((ox + bw / 2).toFixed(2)), y: Number((oy + bh).toFixed(2)) },
        { x: Number((ox + bw).toFixed(2)), y: Number(oy.toFixed(2)) },
      ];
      return notchPts.map((pt, i) => ({
        id: `${prefix}-${tag}-${i}`,
        point: pt,
        kind: "CORNER" as const,
        smooth: false,
        subPathBreak: i === 0,
      }));
    }

    if (sh.kind === "line" || sh.kind === "stitch" || sh.kind === "grainline") {
      const sx = (sh.x ?? box.left) - originX;
      const sy = (sh.y ?? box.top) - originY;
      const ex = sx + (sh.w ?? bw);
      const ey = sy + (sh.h ?? 0);
      const bandHalf = 6;
      const linePts = [
        { x: Number(sx.toFixed(2)), y: Number((sy - bandHalf).toFixed(2)) },
        { x: Number(ex.toFixed(2)), y: Number((ey - bandHalf).toFixed(2)) },
        { x: Number(ex.toFixed(2)), y: Number((ey + bandHalf).toFixed(2)) },
        { x: Number(sx.toFixed(2)), y: Number((sy + bandHalf).toFixed(2)) },
      ];
      return linePts.map((pt, i) => ({
        id: `${prefix}-${tag}-${i}`,
        point: pt,
        kind: "CORNER" as const,
        smooth: false,
        subPathBreak: i === 0,
      }));
    }

    const rectPts = [
      { x: Number(ox.toFixed(2)), y: Number(oy.toFixed(2)) },
      { x: Number((ox + bw).toFixed(2)), y: Number(oy.toFixed(2)) },
      { x: Number((ox + bw).toFixed(2)), y: Number((oy + bh).toFixed(2)) },
      { x: Number(ox.toFixed(2)), y: Number((oy + bh).toFixed(2)) },
    ];
    return rectPts.map((pt, i) => ({
      id: `${prefix}-${tag}-${i}`,
      point: pt,
      kind: "CORNER" as const,
      smooth: false,
      subPathBreak: i === 0,
    }));
  };

  const outerAnchors = buildAnchorsForShape(picked[0], first, "ko-out");

  const ovLeft = Math.max(first.left, second.left);
  const ovTop = Math.max(first.top, second.top);
  const ovRight = Math.min(first.right, second.right);
  const ovBottom = Math.min(first.bottom, second.bottom);

  let innerAnchors: Array<AnchorNode & { subPathBreak?: boolean }> = [];
  if (ovRight > ovLeft + 8 && ovBottom > ovTop + 8) {
    const padX = Math.min(8, Math.max(2, (ovRight - ovLeft) * 0.12));
    const padY = Math.min(8, Math.max(2, (ovBottom - ovTop) * 0.12));
    const holeBox = {
      left: ovLeft + padX,
      top: ovTop + padY,
      right: Math.max(ovLeft + padX + 8, ovRight - padX),
      bottom: Math.max(ovTop + padY + 8, ovBottom - padY),
      w: Math.max(8, ovRight - ovLeft - padX * 2),
      h: Math.max(8, ovBottom - ovTop - padY * 2),
    };
    innerAnchors = buildAnchorsForShape(picked[1], holeBox, "ko-in");
  }

  return {
    ...picked[0],
    id: `compound-${tag}`,
    artboardId,
    name: `${picked[0].name} Knockout`,
    kind: "path",
    x: originX,
    y: originY,
    w: first.w,
    h: first.h,
    closed: true,
    isCompoundPath: true,
    anchors: [...outerAnchors, ...innerAnchors],
  };
}
export function syncSymbolInstanceShapes(
  shapes: GarmentShape[],
  sourceShapeId: string
): GarmentShape[] {
  const source = shapes.find((s) => s.id === sourceShapeId);
  if (!source) return shapes;
  return shapes.map((sh) => {
    if (sh.id === sourceShapeId) return sh;
    if (sh.kind === source.kind && sh.name === source.name) {
      return {
        ...sh,
        w: source.w,
        h: source.h,
        fill: source.fill,
        stroke: source.stroke,
        strokeWidth: source.strokeWidth,
        stitchPreset: source.stitchPreset,
        dashArray: source.dashArray,
        cornerRadius: source.cornerRadius,
      };
    }
    return sh;
  });
}
