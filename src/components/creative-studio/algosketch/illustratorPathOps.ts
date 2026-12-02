import { GarmentShape, Point2D } from "./sketchTypes";

export interface OffsetPathOptions {
  offsetPx: number;
  join?: "miter" | "round" | "bevel";
  strokeColor?: string;
  dashed?: boolean;
}

export interface TransformOrigin {
  x: number;
  y: number;
}

function rotatePointAround(
  pt: Point2D,
  origin: TransformOrigin,
  angleDeg: number
): Point2D {
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const dx = pt.x - origin.x;
  const dy = pt.y - origin.y;
  return {
    x: Number((origin.x + dx * cos - dy * sin).toFixed(2)),
    y: Number((origin.y + dx * sin + dy * cos).toFixed(2)),
  };
}

function scalePointAround(
  pt: Point2D,
  origin: TransformOrigin,
  scaleX: number,
  scaleY: number
): Point2D {
  return {
    x: Number((origin.x + (pt.x - origin.x) * scaleX).toFixed(2)),
    y: Number((origin.y + (pt.y - origin.y) * scaleY).toFixed(2)),
  };
}

function reflectPointAcrossVerticalAxis(pt: Point2D, axisX: number): Point2D {
  return {
    x: Number((axisX + (axisX - pt.x)).toFixed(2)),
    y: pt.y,
  };
}

export function transformShapeAroundOrigin(
  shape: GarmentShape,
  origin: TransformOrigin,
  opts: {
    rotateDeg?: number;
    scaleX?: number;
    scaleY?: number;
    reflectAxisX?: number;
  }
): GarmentShape {
  const rot = opts.rotateDeg ?? 0;
  const sx = opts.scaleX ?? 1;
  const sy = opts.scaleY ?? 1;
  const axisX = opts.reflectAxisX;

  const mapPt = (pt: Point2D): Point2D => {
    let next = { ...pt };
    if (axisX !== undefined) {
      next = reflectPointAcrossVerticalAxis(next, axisX);
    }
    if (sx !== 1 || sy !== 1) {
      next = scalePointAround(next, origin, sx, sy);
    }
    if (rot !== 0) {
      next = rotatePointAround(next, origin, rot);
    }
    return next;
  };

  const nextAnchors = shape.anchors?.map((anc) => ({
    ...anc,
    point: mapPt(anc.point),
    handleIn: anc.handleIn ? mapPt(anc.handleIn) : undefined,
    handleOut: anc.handleOut ? mapPt(anc.handleOut) : undefined,
  }));

  const topLeft = mapPt({ x: shape.x ?? 0, y: shape.y ?? 0 });
  const nextW = Math.max(4, Number(((shape.w ?? 60) * sx).toFixed(2)));
  const nextH = Math.max(4, Number(((shape.h ?? 60) * sy).toFixed(2)));

  return {
    ...shape,
    id: `${shape.id}_tf_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    name: `${shape.name} (${
      axisX !== undefined
        ? "Reflected"
        : rot !== 0
        ? `Rot ${rot}°`
        : `Scale ${Math.round(sx * 100)}%`
    })`,
    x: topLeft.x,
    y: topLeft.y,
    w: nextW,
    h: nextH,
    anchors: nextAnchors,
  };
}

export function buildOffsetSeamShape(
  shape: GarmentShape,
  options: OffsetPathOptions
): GarmentShape {
  const delta = options.offsetPx;
  const joinMode = options.join ?? "miter";
  const dashSuffix = options.dashed === false ? " / SOLID" : " / STITCH";

  const expandedAnchors = shape.anchors?.map((anc, idx) => {
    const cx = (shape.x ?? 0) + (shape.w ?? 80) / 2;
    const cy = (shape.y ?? 0) + (shape.h ?? 80) / 2;
    const dx = anc.point.x - cx;
    const dy = anc.point.y - cy;
    const len = Math.max(1, Math.hypot(dx, dy));
    const ux = dx / len;
    const uy = dy / len;
    const scaleFactor = joinMode === "miter" ? 1.15 : 1.0;

    return {
      ...anc,
      id: `${anc.id}_off_${idx}`,
      point: {
        x: Number((anc.point.x + ux * delta * scaleFactor).toFixed(2)),
        y: Number((anc.point.y + uy * delta * scaleFactor).toFixed(2)),
      },
      handleIn: anc.handleIn
        ? {
            x: Number((anc.handleIn.x + ux * delta).toFixed(2)),
            y: Number((anc.handleIn.y + uy * delta).toFixed(2)),
          }
        : undefined,
      handleOut: anc.handleOut
        ? {
            x: Number((anc.handleOut.x + ux * delta).toFixed(2)),
            y: Number((anc.handleOut.y + uy * delta).toFixed(2)),
          }
        : undefined,
    };
  });

  return {
    ...shape,
    id: `${shape.id}_sa_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    name: `${shape.name} [SA ${delta > 0 ? "+" : ""}${delta}px / ${joinMode.toUpperCase()}${dashSuffix}]`,
    x: (shape.x ?? 0) - delta,
    y: (shape.y ?? 0) - delta,
    w: Math.max(8, (shape.w ?? 80) + delta * 2),
    h: Math.max(8, (shape.h ?? 80) + delta * 2),
    anchors: expandedAnchors,
    fill: "none",
    stroke: options.strokeColor ?? "#d97706",
  };
}

export function splitOrJoinPathShape(
  shape: GarmentShape,
  mode: "split_open" | "join_close"
): GarmentShape {
  if (!shape.anchors || shape.anchors.length < 2) {
    return {
      ...shape,
      closed: mode === "join_close",
      fill: mode === "join_close" ? shape.fill : "none",
    };
  }

  if (mode === "join_close") {
    return {
      ...shape,
      closed: true,
      name: `${shape.name} (Joined)`,
    };
  }

  const midIdx = Math.max(1, Math.floor(shape.anchors.length / 2));
  return {
    ...shape,
    closed: false,
    fill: "none",
    anchors: shape.anchors.slice(0, midIdx + 1),
    name: `${shape.name} (Split Segment)`,
  };
}