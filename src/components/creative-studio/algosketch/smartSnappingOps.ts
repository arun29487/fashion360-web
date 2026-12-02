import { GarmentShape, Point2D } from "./sketchTypes";

export type SnapConstraintKind =
  | "TANGENT"
  | "PERPENDICULAR"
  | "MIDPOINT"
  | "BOARD_BOUNDS"
  | "NONE";

export interface SmartSnapResult {
  snappedPoint: Point2D;
  constraint: SnapConstraintKind;
  detail: string;
}

export function clampPointToArtboard(
  pt: Point2D,
  artboardWidth: number,
  artboardHeight: number,
  marginPx = 0
): Point2D {
  const minX = Math.max(0, Math.round(marginPx));
  const minY = Math.max(0, Math.round(marginPx));
  const maxX = Math.max(minX, Math.round(artboardWidth - marginPx));
  const maxY = Math.max(minY, Math.round(artboardHeight - marginPx));
  return {
    x: Math.max(minX, Math.min(maxX, Math.round(pt.x))),
    y: Math.max(minY, Math.min(maxY, Math.round(pt.y))),
  };
}

export function collectShapeMidpoints(shapes: GarmentShape[]): Array<{
  point: Point2D;
  label: string;
}> {
  const out: Array<{ point: Point2D; label: string }> = [];
  for (const sh of shapes) {
    if (!sh.visible) continue;
    const x = sh.x ?? 0;
    const y = sh.y ?? 0;
    const w = Math.abs(sh.w ?? 0);
    const h = Math.abs(sh.h ?? 0);
    out.push(
      { point: { x: x + w / 2, y }, label: `${sh.name} Top Mid` },
      { point: { x: x + w / 2, y: y + h }, label: `${sh.name} Bottom Mid` },
      { point: { x, y: y + h / 2 }, label: `${sh.name} Left Mid` },
      { point: { x: x + w, y: y + h / 2 }, label: `${sh.name} Right Mid` },
      { point: { x: x + w / 2, y: y + h / 2 }, label: `${sh.name} Center` }
    );
  }
  return out;
}

export function snapEndpointPerpendicular(
  anchorStart: Point2D,
  candidateEnd: Point2D,
  referenceLine: { a: Point2D; b: Point2D },
  angleToleranceDeg = 8
): SmartSnapResult | null {
  const refDx = referenceLine.b.x - referenceLine.a.x;
  const refDy = referenceLine.b.y - referenceLine.a.y;
  const refLen = Math.hypot(refDx, refDy);
  if (refLen < 1e-4) return null;

  const perpUx = -refDy / refLen;
  const perpUy = refDx / refLen;

  const segDx = candidateEnd.x - anchorStart.x;
  const segDy = candidateEnd.y - anchorStart.y;
  const segLen = Math.hypot(segDx, segDy);
  if (segLen < 1e-4) return null;

  const dot = Math.abs(
    (segDx / segLen) * perpUx + (segDy / segLen) * perpUy
  );
  const clampedDot = Math.max(-1, Math.min(1, dot));
  const angleDiffDeg = (Math.acos(clampedDot) * 180) / Math.PI;

  if (angleDiffDeg > angleToleranceDeg) return null;

  const signedProj = segDx * perpUx + segDy * perpUy;
  return {
    snappedPoint: {
      x: Math.round(anchorStart.x + signedProj * perpUx),
      y: Math.round(anchorStart.y + signedProj * perpUy),
    },
    constraint: "PERPENDICULAR",
    detail: `90 deg perpendicular (${angleDiffDeg.toFixed(1)} deg tol)`,
  };
}

export function snapEndpointTangentToShape(
  anchorStart: Point2D,
  candidateEnd: Point2D,
  targetShape: GarmentShape,
  tolerancePx = 14
): SmartSnapResult | null {
  const cx = (targetShape.x ?? 0) + Math.abs(targetShape.w ?? 80) / 2;
  const cy = (targetShape.y ?? 0) + Math.abs(targetShape.h ?? 80) / 2;
  const rx = Math.max(8, Math.abs(targetShape.w ?? 80) / 2);
  const ry = Math.max(8, Math.abs(targetShape.h ?? 80) / 2);

  const dx = candidateEnd.x - cx;
  const dy = candidateEnd.y - cy;
  const normDist = Math.hypot(dx / rx, dy / ry);
  if (Math.abs(normDist - 1) > tolerancePx / Math.max(rx, ry)) {
    return null;
  }

  const angle = Math.atan2(dy / ry, dx / rx);
  const boundaryPt: Point2D = {
    x: cx + rx * Math.cos(angle),
    y: cy + ry * Math.sin(angle),
  };

  const tx = -rx * Math.sin(angle);
  const ty = ry * Math.cos(angle);
  const tLen = Math.hypot(tx, ty);
  if (tLen < 1e-4) return null;

  const ux = tx / tLen;
  const uy = ty / tLen;
  const vx = candidateEnd.x - anchorStart.x;
  const vy = candidateEnd.y - anchorStart.y;
  const proj = vx * ux + vy * uy;

  return {
    snappedPoint: {
      x: Math.round(
        Math.abs(proj) > 4
          ? anchorStart.x + proj * ux
          : boundaryPt.x
      ),
      y: Math.round(
        Math.abs(proj) > 4
          ? anchorStart.y + proj * uy
          : boundaryPt.y
      ),
    },
    constraint: "TANGENT",
    detail: `Tangent to ${targetShape.name}`,
  };
}

export function resolveSmartSnap(params: {
  anchorStart: Point2D;
  candidateEnd: Point2D;
  shapes: GarmentShape[];
  artboardWidth: number;
  artboardHeight: number;
  clampToBoard?: boolean;
  boardMarginPx?: number;
  midpointThresholdPx?: number;
  referenceLine?: { a: Point2D; b: Point2D };
}): SmartSnapResult {
  const midTol = params.midpointThresholdPx ?? 10;

  for (const sh of params.shapes) {
    if (!sh.visible) continue;
    const tangent = snapEndpointTangentToShape(
      params.anchorStart,
      params.candidateEnd,
      sh,
      14
    );
    if (tangent) {
      return {
        ...tangent,
        snappedPoint: params.clampToBoard
          ? clampPointToArtboard(
              tangent.snappedPoint,
              params.artboardWidth,
              params.artboardHeight,
              params.boardMarginPx ?? 0
            )
          : tangent.snappedPoint,
      };
    }
  }

  if (params.referenceLine) {
    const perp = snapEndpointPerpendicular(
      params.anchorStart,
      params.candidateEnd,
      params.referenceLine,
      8
    );
    if (perp) {
      return {
        ...perp,
        snappedPoint: params.clampToBoard
          ? clampPointToArtboard(
              perp.snappedPoint,
              params.artboardWidth,
              params.artboardHeight,
              params.boardMarginPx ?? 0
            )
          : perp.snappedPoint,
      };
    }
  }

  const midpoints = collectShapeMidpoints(params.shapes);
  for (const mp of midpoints) {
    if (Math.hypot(params.candidateEnd.x - mp.point.x, params.candidateEnd.y - mp.point.y) <= midTol) {
      const snapped = {
        x: Math.round(mp.point.x),
        y: Math.round(mp.point.y),
      };
      return {
        snappedPoint: params.clampToBoard
          ? clampPointToArtboard(
              snapped,
              params.artboardWidth,
              params.artboardHeight,
              params.boardMarginPx ?? 0
            )
          : snapped,
        constraint: "MIDPOINT",
        detail: `Midpoint: ${mp.label}`,
      };
    }
  }

  if (params.clampToBoard) {
    const clamped = clampPointToArtboard(
      params.candidateEnd,
      params.artboardWidth,
      params.artboardHeight,
      params.boardMarginPx ?? 0
    );
    return {
      snappedPoint: clamped,
      constraint: "BOARD_BOUNDS",
      detail: "Clamped to artboard bounds",
    };
  }

  return {
    snappedPoint: {
      x: Math.round(params.candidateEnd.x),
      y: Math.round(params.candidateEnd.y),
    },
    constraint: "NONE",
    detail: "Free point",
  };
}
