import {
  boxesIntersect,
  computeCurvatureAnchors,
  getShapeBox,
  pointInPolygon,
  ShapeBox,
  simplifyPencilPoints,
} from "./canvasGeometry";
import { AnchorNode, GarmentShape, Point2D } from "./sketchTypes";

export function buildCommittedPathShape(params: {
  draftAnchors: AnchorNode[];
  draftMode: "pen" | "curvature" | null;
  closePath: boolean;
  artboardId: string;
  isLightTheme: boolean;
}): GarmentShape | null {
  const { draftAnchors, draftMode, closePath, artboardId, isLightTheme } = params;
  if (draftAnchors.length < 2) return null;

  const finalAnchors =
    draftMode === "curvature"
      ? computeCurvatureAnchors(
          draftAnchors.map((a) => a.point),
          closePath
        )
      : draftAnchors;

  const xs = finalAnchors.map((a) => a.point.x);
  const ys = finalAnchors.map((a) => a.point.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const maxX = Math.max(...xs);
  const maxY = Math.max(...ys);

  return {
    id: `sh-path-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    artboardId,
    layerId: "layer-main",
    name: draftMode === "curvature" ? "Curvature Path" : "Pen Bezier Path",
    kind: "path",
    x: 0,
    y: 0,
    w: Math.max(10, maxX - minX),
    h: Math.max(10, maxY - minY),
    anchors: finalAnchors,
    closed: closePath,
    fill: closePath ? "rgba(15, 76, 129, 0.08)" : "none",
    stroke: isLightTheme ? "#1d211e" : "#e2e8f0",
    strokeWidth: 1.5,
    opacity: 1,
    locked: false,
    visible: true,
  };
}

export function buildPencilShape(params: {
  pencilPts: Point2D[];
  artboardId: string;
  isLightTheme: boolean;
}): GarmentShape | null {
  const { pencilPts, artboardId, isLightTheme } = params;
  const simplified = simplifyPencilPoints(pencilPts);
  if (simplified.length < 2) return null;

  const anchors = computeCurvatureAnchors(simplified, false);
  const xs = simplified.map((p) => p.x);
  const ys = simplified.map((p) => p.y);

  return {
    id: `sh-pencil-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    artboardId,
    layerId: "layer-main",
    name: "Freehand Pencil Path",
    kind: "path",
    x: 0,
    y: 0,
    w: Math.max(10, Math.max(...xs) - Math.min(...xs)),
    h: Math.max(10, Math.max(...ys) - Math.min(...ys)),
    anchors,
    closed: false,
    fill: "none",
    stroke: isLightTheme ? "#1d211e" : "#e2e8f0",
    strokeWidth: 1.5,
    opacity: 1,
    locked: false,
    visible: true,
  };
}

export function findMarqueeHits(
  boardShapes: GarmentShape[],
  startPt: Point2D,
  lastPt: Point2D,
  isolatedId: string | null
): string[] {
  const x1 = Math.min(startPt.x, lastPt.x);
  const x2 = Math.max(startPt.x, lastPt.x);
  const y1 = Math.min(startPt.y, lastPt.y);
  const y2 = Math.max(startPt.y, lastPt.y);
  if (Math.abs(x2 - x1) <= 3 && Math.abs(y2 - y1) <= 3) return [];

  const marqueeBox: ShapeBox = {
    left: x1,
    right: x2,
    top: y1,
    bottom: y2,
    cx: (x1 + x2) / 2,
    cy: (y1 + y2) / 2,
  };

  return boardShapes
    .filter((sh) => {
      if (!sh.visible || sh.locked) return false;
      if (isolatedId && sh.id !== isolatedId) return false;
      return boxesIntersect(marqueeBox, getShapeBox(sh));
    })
    .map((sh) => sh.id);
}

export function findLassoHits(
  boardShapes: GarmentShape[],
  lassoPts: Point2D[],
  isolatedId: string | null
): string[] {
  if (lassoPts.length < 3) return [];
  return boardShapes
    .filter((sh) => {
      if (!sh.visible || sh.locked) return false;
      if (isolatedId && sh.id !== isolatedId) return false;
      const box = getShapeBox(sh);
      return pointInPolygon({ x: box.cx, y: box.cy }, lassoPts);
    })
    .map((sh) => sh.id);
}