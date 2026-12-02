import { AnchorNode, BooleanOp, GarmentShape, Point2D } from "./sketchTypes";

export type PathOperationKind =
  | "JOIN"
  | "SIMPLIFY"
  | "OFFSET_IN"
  | "OFFSET_OUT"
  | "KNIFE_SPLIT_H"
  | "KNIFE_SPLIT_V"
  | BooleanOp;

export function addAnchorBetweenPoints(
  anchors: AnchorNode[],
  insertAfterIndex = 0
): AnchorNode[] {
  if (anchors.length < 2) return anchors;
  const idx = Math.max(0, Math.min(anchors.length - 1, insertAfterIndex));
  const a = anchors[idx];
  const b = anchors[(idx + 1) % anchors.length];
  const mid: Point2D = {
    x: Number(((a.point.x + b.point.x) / 2).toFixed(1)),
    y: Number(((a.point.y + b.point.y) / 2).toFixed(1)),
  };
  const newNode: AnchorNode = {
    id: `anc-mid-${Date.now()}-${idx}`,
    point: mid,
    smooth: true,
    handleIn: { x: mid.x - 14, y: mid.y },
    handleOut: { x: mid.x + 14, y: mid.y },
  };
  const next = [...anchors];
  next.splice(idx + 1, 0, newNode);
  return next;
}

export function deleteAnchorById(
  anchors: AnchorNode[],
  anchorId: string
): AnchorNode[] {
  if (anchors.length <= 2) return anchors;
  return anchors.filter((n) => n.id !== anchorId);
}

export function convertAnchorNode(
  node: AnchorNode,
  forceSmooth?: boolean
): AnchorNode {
  const nextSmooth =
    typeof forceSmooth === "boolean" ? forceSmooth : !node.smooth;
  if (!nextSmooth) {
    return {
      ...node,
      smooth: false,
      handleIn: undefined,
      handleOut: undefined,
    };
  }
  return {
    ...node,
    smooth: true,
    handleIn: node.handleIn ?? { x: node.point.x - 18, y: node.point.y },
    handleOut: node.handleOut ?? { x: node.point.x + 18, y: node.point.y },
  };
}

export function simplifyAnchorsList(
  anchors: AnchorNode[],
  minSegmentPx = 18
): AnchorNode[] {
  if (anchors.length <= 3) return anchors;
  const kept: AnchorNode[] = [anchors[0]];
  for (let i = 1; i < anchors.length - 1; i++) {
    const prev = kept[kept.length - 1];
    const curr = anchors[i];
    const dist = Math.hypot(curr.point.x - prev.point.x, curr.point.y - prev.point.y);
    if (dist >= minSegmentPx || !curr.smooth) {
      kept.push(curr);
    }
  }
  kept.push(anchors[anchors.length - 1]);
  return kept;
}

export function joinTwoOpenPaths(
  first: GarmentShape,
  second: GarmentShape
): GarmentShape | null {
  const aAnchors = first.anchors ?? [];
  const bAnchors = second.anchors ?? [];
  if (aAnchors.length < 2 || bAnchors.length < 2) return null;

  const oxA = first.x ?? 0;
  const oyA = first.y ?? 0;
  const oxB = second.x ?? 0;
  const oyB = second.y ?? 0;

  const shiftedB: AnchorNode[] = bAnchors.map((n, idx) => ({
    ...n,
    id: `${n.id}-j${idx}`,
    point: { x: n.point.x + oxB - oxA, y: n.point.y + oyB - oyA },
    handleIn: n.handleIn
      ? { x: n.handleIn.x + oxB - oxA, y: n.handleIn.y + oyB - oyA }
      : undefined,
    handleOut: n.handleOut
      ? { x: n.handleOut.x + oxB - oxA, y: n.handleOut.y + oyB - oyA }
      : undefined,
  }));

  return {
    ...first,
    id: `sh-joined-${Date.now()}`,
    name: `${first.name} + ${second.name}`,
    closed: false,
    fill: "none",
    anchors: [...aAnchors, ...shiftedB],
  };
}

export function offsetShapeGeometry(
  shape: GarmentShape,
  deltaPx: number
): GarmentShape {
  const w = Math.abs(shape.w ?? 60);
  const h = Math.abs(shape.h ?? 60);
  const nextW = Math.max(12, w + deltaPx * 2);
  const nextH = Math.max(12, h + deltaPx * 2);
  const actualDx = (w - nextW) / 2;
  const actualDy = (h - nextH) / 2;

  return {
    ...shape,
    x: Number(((shape.x ?? 0) + actualDx).toFixed(1)),
    y: Number(((shape.y ?? 0) + actualDy).toFixed(1)),
    w: Number(nextW.toFixed(1)),
    h: Number(nextH.toFixed(1)),
  };
}

export function splitShapeWithKnife(
  shape: GarmentShape,
  axis: "HORIZONTAL" | "VERTICAL"
): [GarmentShape, GarmentShape] | null {
  const x = shape.x ?? 0;
  const y = shape.y ?? 0;
  const w = Math.max(24, Math.abs(shape.w ?? 100));
  const h = Math.max(24, Math.abs(shape.h ?? 100));
  const stamp = Date.now();

  if (axis === "HORIZONTAL") {
    const halfH = Math.max(10, Number((h / 2).toFixed(1)));
    const topPiece: GarmentShape = {
      ...shape,
      id: `sh-top-${stamp}`,
      name: `${shape.name} (Upper / Yoke)`,
      y,
      h: halfH,
      anchors: undefined,
    };
    const bottomPiece: GarmentShape = {
      ...shape,
      id: `sh-bot-${stamp + 1}`,
      name: `${shape.name} (Lower Panel)`,
      y: Number((y + halfH).toFixed(1)),
      h: Math.max(10, Number((h - halfH).toFixed(1))),
      anchors: undefined,
    };
    return [topPiece, bottomPiece];
  }

  const halfW = Math.max(10, Number((w / 2).toFixed(1)));
  const leftPiece: GarmentShape = {
    ...shape,
    id: `sh-left-${stamp}`,
    name: `${shape.name} (Left Half)`,
    x,
    w: halfW,
    anchors: undefined,
  };
  const rightPiece: GarmentShape = {
    ...shape,
    id: `sh-right-${stamp + 1}`,
    name: `${shape.name} (Right Half)`,
    x: Number((x + halfW).toFixed(1)),
    w: Math.max(10, Number((w - halfW).toFixed(1))),
    anchors: undefined,
  };
  return [leftPiece, rightPiece];
}

export function applyBooleanOperation(
  targets: GarmentShape[],
  op: BooleanOp
): GarmentShape[] {
  if (targets.length < 2) return targets;
  const a = targets[0];
  const b = targets[1];
  const stamp = Date.now();

  const ax1 = a.x ?? 0;
  const ay1 = a.y ?? 0;
  const ax2 = ax1 + Math.max(8, Math.abs(a.w ?? 60));
  const ay2 = ay1 + Math.max(8, Math.abs(a.h ?? 60));

  const bx1 = b.x ?? 0;
  const by1 = b.y ?? 0;
  const bx2 = bx1 + Math.max(8, Math.abs(b.w ?? 60));
  const by2 = by1 + Math.max(8, Math.abs(b.h ?? 60));

  if (op === "UNION") {
    const minX = Math.min(ax1, bx1);
    const minY = Math.min(ay1, by1);
    const maxX = Math.max(ax2, bx2);
    const maxY = Math.max(ay2, by2);
    return [
      {
        ...a,
        id: `sh-union-${stamp}`,
        name: `${a.name} ∪ ${b.name}`,
        x: minX,
        y: minY,
        w: Math.max(16, maxX - minX),
        h: Math.max(16, maxY - minY),
        anchors: undefined,
      },
    ];
  }

  const ix1 = Math.max(ax1, bx1);
  const iy1 = Math.max(ay1, by1);
  const ix2 = Math.min(ax2, bx2);
  const iy2 = Math.min(ay2, by2);
  const hasOverlap = ix2 > ix1 && iy2 > iy1;

  if (op === "INTERSECT") {
    if (!hasOverlap) return [a];
    return [
      {
        ...a,
        id: `sh-intersect-${stamp}`,
        name: `${a.name} ∩ ${b.name}`,
        x: ix1,
        y: iy1,
        w: Math.max(8, ix2 - ix1),
        h: Math.max(8, iy2 - iy1),
        anchors: undefined,
      },
    ];
  }

  if (op === "SUBTRACT") {
    if (!hasOverlap) return [a];
    const pieces: GarmentShape[] = [];
    if (ax1 < ix1) {
      pieces.push({
        ...a,
        id: `sh-sub-l-${stamp}`,
        name: `${a.name} (Left Cut)`,
        x: ax1,
        y: ay1,
        w: ix1 - ax1,
        h: ay2 - ay1,
        anchors: undefined,
      });
    }
    if (ix2 < ax2) {
      pieces.push({
        ...a,
        id: `sh-sub-r-${stamp + 1}`,
        name: `${a.name} (Right Cut)`,
        x: ix2,
        y: ay1,
        w: ax2 - ix2,
        h: ay2 - ay1,
        anchors: undefined,
      });
    }
    return pieces.length > 0 ? pieces : [a];
  }

  if (!hasOverlap) return [a, b];
  const divided: GarmentShape[] = [
    {
      ...a,
      id: `sh-div-core-${stamp}`,
      name: `${a.name} / ${b.name} Overlap`,
      x: ix1,
      y: iy1,
      w: ix2 - ix1,
      h: iy2 - iy1,
      anchors: undefined,
    },
  ];
  if (ax1 < ix1) {
    divided.push({
      ...a,
      id: `sh-div-a-${stamp + 1}`,
      name: `${a.name} (Part A)`,
      x: ax1,
      y: ay1,
      w: ix1 - ax1,
      h: ay2 - ay1,
      anchors: undefined,
    });
  }
  if (bx2 > ix2) {
    divided.push({
      ...b,
      id: `sh-div-b-${stamp + 2}`,
      name: `${b.name} (Part B)`,
      x: ix2,
      y: by1,
      w: bx2 - ix2,
      h: by2 - by1,
      anchors: undefined,
    });
  }
  return divided;
}
