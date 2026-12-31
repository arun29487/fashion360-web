"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  buildSvgPathD,
  computeCurvatureAnchors,
  computeMeasure,
  MeasureReadout,
  snapCoord,
} from "./canvasGeometry";
import {
  buildCommittedPathShape,
  buildPencilShape,
  findLassoHits,
  findMarqueeHits,
} from "./canvasPathHelpers";
import { buildCanvasToolShape } from "./canvasShapeBuilders";
import AlgoSketchAnchorOverlay from "./AlgoSketchAnchorOverlay";
import { renderGarmentNode } from "./AlgoSketchNodeRenderer";
import AlgoSketchSliceOverlay, { SliceRegion } from "./AlgoSketchSliceOverlay";
import AlgoSketchViewportGuides from "./AlgoSketchViewportGuides";
import {
  AnchorNode,
  GarmentShape,
  MAX_ZOOM,
  MIN_ZOOM,
  Point2D,
  SketchArtboard,
  SketchToolId,
} from "./sketchTypes";
import {
  DEFAULT_PRINT_REPEAT_CONFIG,
  FabricPatternDefs,
  PrintRepeatConfig,
} from "./patternFillAndBrushes";
import { PathOperationKind } from "./vectorPathOps";

export type { MeasureReadout, SliceRegion };

export interface ReferenceOverlay {
  dataUrl: string;
  opacity: number;
  scalePct: number;
}

interface AlgoSketchCanvasProps {
  artboard: SketchArtboard;
  shapes: GarmentShape[];
  selectedIds: string[];
  isolatedId?: string | null;
  activeTool: SketchToolId;
  zoomPct: number;
  onZoomChange?: (nextZoomPct: number) => void;
  showGrid: boolean;
  showRulers: boolean;
  snapEnabled: boolean;
  mirrorEnabled: boolean;
  showPrintTiles?: boolean;
  seamAllowanceCmById?: Record<string, number>;
  referenceImage?: ReferenceOverlay | null;
  printRepeatConfig?: PrintRepeatConfig;
  onSelectShape: (id: string | null, additive?: boolean) => void;
  onSelectMany?: (ids: string[]) => void;
  onIsolateShape?: (id: string | null) => void;
  onCreateShape: (shape: GarmentShape) => void;
  onUpdateShape?: (id: string, patch: Partial<GarmentShape>) => void;
  onMoveShape: (id: string, dx: number, dy: number) => void;
  onUpdateAnchors?: (shapeId: string, anchors: AnchorNode[]) => void;
  onPathOp?: (op: PathOperationKind, targetShapeId?: string) => void;
  onSampleColor?: (color: string) => void;
  onMeasureChange?: (readout: MeasureReadout | null) => void;
  onCursorMove?: (pt: Point2D | null) => void;
  onContextMenuShape?: (
    e: React.MouseEvent,
    shape: GarmentShape | null,
    hoverZone?: "RULER" | "GUIDE" | "TEXT" | "OBJECT" | "CANVAS" | "TOOL_RAIL" | "DOCK_TAB"
  ) => void;
  isLightTheme?: boolean;
}

type ResizeHandleId = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

const PASSIVE_CLICK_TOOLS = new Set<SketchToolId>([
  "direct_select",
  "add_anchor",
  "delete_anchor",
  "convert_anchor",
  "scissors",
  "knife",
  "path_eraser",
  "eyedropper",
  "magic_wand_select",
  "artboard_tool",
]);

function isProtectedGarmentBase(sh: GarmentShape): boolean {
  if (sh.locked) return true;
  if (sh.layerId === "layer-garment") return true;
  return /^(garment|tee|silhouette|base|master)-/i.test(sh.id);
}

function getNormalizedBounds(sh: GarmentShape): {
  x: number;
  y: number;
  w: number;
  h: number;
} {
  const rawX = sh.x ?? 0;
  const rawY = sh.y ?? 0;
  const rawW = sh.w ?? 80;
  const rawH = sh.h ?? 80;
  return {
    x: rawW < 0 ? rawX + rawW : rawX,
    y: rawH < 0 ? rawY + rawH : rawY,
    w: Math.max(12, Math.abs(rawW)),
    h: Math.max(12, Math.abs(rawH)),
  };
}

function toLocalRotatedPoint(
  pt: Point2D,
  center: Point2D,
  rotationDeg: number
): Point2D {
  if (!rotationDeg) return pt;
  const rad = (-rotationDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const dx = pt.x - center.x;
  const dy = pt.y - center.y;
  return {
    x: center.x + dx * cos - dy * sin,
    y: center.y + dx * sin + dy * cos,
  };
}

function toWorldRotatedPoint(
  pt: Point2D,
  center: Point2D,
  rotationDeg: number
): Point2D {
  if (!rotationDeg) return pt;
  const rad = (rotationDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const dx = pt.x - center.x;
  const dy = pt.y - center.y;
  return {
    x: center.x + dx * cos - dy * sin,
    y: center.y + dx * sin + dy * cos,
  };
}

export default function AlgoSketchCanvas({
  artboard,
  shapes,
  selectedIds,
  isolatedId = null,
  activeTool,
  zoomPct,
  onZoomChange,
  showGrid,
  showRulers,
  snapEnabled,
  mirrorEnabled,
  showPrintTiles = false,
  seamAllowanceCmById = {},
  referenceImage = null,
  printRepeatConfig,
  onSelectShape,
  onSelectMany,
  onIsolateShape,
  onCreateShape,
  onUpdateShape,
  onMoveShape,
  onUpdateAnchors,
  onPathOp,
  onSampleColor,
  onMeasureChange,
  onCursorMove,
  onContextMenuShape,
  isLightTheme = false,
}: AlgoSketchCanvasProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [spaceHeld, setSpaceHeld] = useState<boolean>(false);
  const [selectedAnchorId, setSelectedAnchorId] = useState<string | null>(null);
  const [measureLine, setMeasureLine] = useState<MeasureReadout | null>(null);
  const [slices, setSlices] = useState<SliceRegion[]>([]);
  const [selectedSliceId, setSelectedSliceId] = useState<string | null>(null);
  const [draftAnchors, setDraftAnchors] = useState<AnchorNode[]>([]);
  const [draftMode, setDraftMode] = useState<"pen" | "curvature" | null>(null);

  const [dragState, setDragState] = useState<{
    mode:
      | "DRAW"
      | "MOVE"
      | "RESIZE"
      | "ROTATE"
      | "MARQUEE"
      | "LASSO"
      | "PENCIL"
      | "PAN"
      | "ANCHOR_DRAG"
      | "MEASURE"
      | "SLICE_DRAW"
      | "SLICE_MOVE"
      | "PEN_HANDLE";
    shapeId?: string;
    isLineDraw?: boolean;
    altDuplicated?: boolean;
    sliceId?: string;
    anchorId?: string;
    anchorPart?: "point" | "handleIn" | "handleOut";
    resizeHandle?: ResizeHandleId;
    origBox?: { x: number; y: number; w: number; h: number };
    origAnchors?: AnchorNode[];
    origRotationDeg?: number;
    rotateCenter?: Point2D;
    rotateStartAngleDeg?: number;
    startPt: Point2D;
    lastPt: Point2D;
    clientStart?: Point2D;
    lassoPts?: Point2D[];
    pencilPts?: Point2D[];
  } | null>(null);

  function commitPathDraft(closePath: boolean) {
    const created = buildCommittedPathShape({
      draftAnchors,
      draftMode,
      closePath,
      artboardId: artboard.id,
      isLightTheme,
    });
    if (created) onCreateShape(created);
    setDraftAnchors([]);
    setDraftMode(null);
  }

  useEffect(() => {
    if (
      activeTool !== "pen" &&
      activeTool !== "curvature" &&
      draftAnchors.length > 0
    ) {
      commitPathDraft(false);
    }
  }, [activeTool]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (!isTyping && e.code === "Space") setSpaceHeld(true);
      if (!isTyping && e.key === "Enter" && draftAnchors.length >= 2) {
        e.preventDefault();
        commitPathDraft(false);
      }
      if (e.key === "Escape" && draftAnchors.length > 0) {
        setDraftAnchors([]);
        setDraftMode(null);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") setSpaceHeld(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [draftAnchors, draftMode]);

  const boardShapes = useMemo(
    () => shapes.filter((s) => s.artboardId === artboard.id),
    [shapes, artboard.id]
  );

  const isAnchorEditMode =
    activeTool === "direct_select" ||
    activeTool === "add_anchor" ||
    activeTool === "delete_anchor" ||
    activeTool === "convert_anchor";

  const directEditShapes = useMemo(
    () =>
      isAnchorEditMode
        ? boardShapes.filter(
            (s) =>
              selectedIds.includes(s.id) &&
              s.kind === "path" &&
              s.anchors &&
              s.anchors.length > 0 &&
              !s.locked
          )
        : [],
    [isAnchorEditMode, boardShapes, selectedIds]
  );

  function toBoardPoint(e: React.PointerEvent, useSnap = snapEnabled): Point2D {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return { x: 0, y: 0 };
    return {
      x: snapCoord(
        ((e.clientX - rect.left) / rect.width) * artboard.width,
        useSnap
      ),
      y: snapCoord(
        ((e.clientY - rect.top) / rect.height) * artboard.height,
        useSnap
      ),
    };
  }

  function applyZoomStep(altKey: boolean) {
    if (!onZoomChange) return;
    const delta = altKey ? -15 : 15;
    onZoomChange(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoomPct + delta)));
  }

  function handlePointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (e.button === 2) return;

    if (activeTool === "pan" || spaceHeld || e.button === 1) {
      e.preventDefault();
      setDragState({
        mode: "PAN",
        startPt: { x: 0, y: 0 },
        lastPt: { x: 0, y: 0 },
        clientStart: { x: e.clientX, y: e.clientY },
      });
      return;
    }

    if (activeTool === "zoom") {
      applyZoomStep(e.altKey);
      return;
    }

    const pt = toBoardPoint(e);

    if (activeTool === "pencil") {
      setDragState({
        mode: "PENCIL",
        startPt: pt,
        lastPt: pt,
        pencilPts: [pt],
      });
      return;
    }

    if (activeTool === "pen" || activeTool === "curvature") {
      if (draftAnchors.length >= 3) {
        const firstPt = draftAnchors[0].point;
        if (Math.hypot(pt.x - firstPt.x, pt.y - firstPt.y) <= 14) {
          commitPathDraft(true);
          return;
        }
      }
      const newAnchor: AnchorNode = {
        id: `anc-${Date.now()}-${draftAnchors.length}`,
        point: pt,
        smooth: activeTool === "curvature",
      };
      const rawNext = [...draftAnchors, newAnchor];
      setDraftAnchors(
        activeTool === "curvature"
          ? computeCurvatureAnchors(
              rawNext.map((n) => n.point),
              false
            )
          : rawNext
      );
      setDraftMode(activeTool);
      if (activeTool === "pen") {
        setDragState({
          mode: "PEN_HANDLE",
          anchorId: newAnchor.id,
          startPt: pt,
          lastPt: pt,
        });
      }
      return;
    }

    if (activeTool === "slice_tool") {
      const sliceId = `sl-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      setSlices((prev) => [
        ...prev,
        {
          id: sliceId,
          label: `Slice ${slices.length + 1}`,
          x: pt.x,
          y: pt.y,
          w: 120,
          h: 80,
        },
      ]);
      setSelectedSliceId(sliceId);
      setDragState({ mode: "SLICE_DRAW", sliceId, startPt: pt, lastPt: pt });
      return;
    }

    if (activeTool === "measure_tool") {
      const nextMeasure = computeMeasure(pt, pt);
      setMeasureLine(nextMeasure);
      onMeasureChange?.(nextMeasure);
      setDragState({ mode: "MEASURE", startPt: pt, lastPt: pt });
      return;
    }

    if (activeTool === "lasso_select") {
      setDragState({
        mode: "LASSO",
        startPt: pt,
        lastPt: pt,
        lassoPts: [pt],
      });
      return;
    }

    if (activeTool === "select") {
      if (e.target === svgRef.current && !e.shiftKey) {
        onSelectShape(null);
        setSelectedSliceId(null);
        if (isolatedId) onIsolateShape?.(null);
      }
      if (e.target === svgRef.current) {
        setDragState({ mode: "MARQUEE", startPt: pt, lastPt: pt });
      }
      return;
    }

    if (e.target === svgRef.current) {
      onSelectShape(null);
      setSelectedAnchorId(null);
      setSelectedSliceId(null);
      if (isolatedId) onIsolateShape?.(null);
    }

    if (PASSIVE_CLICK_TOOLS.has(activeTool)) return;

    const built = buildCanvasToolShape({
      activeTool,
      artboardId: artboard.id,
      pt,
      isLightTheme,
    });
    onCreateShape(built.shape);
    if (!built.isInstantStamp) {
      setDragState({
        mode: "DRAW",
        shapeId: built.shape.id,
        isLineDraw: built.isLineDraw,
        startPt: pt,
        lastPt: pt,
      });
    }
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    const pt = toBoardPoint(e);
    onCursorMove?.(pt);
    if (!dragState) return;

    if (dragState.mode === "PAN" && scrollRef.current && dragState.clientStart) {
      scrollRef.current.scrollLeft -= e.clientX - dragState.clientStart.x;
      scrollRef.current.scrollTop -= e.clientY - dragState.clientStart.y;
      setDragState({
        ...dragState,
        clientStart: { x: e.clientX, y: e.clientY },
      });
      return;
    }

    if (dragState.mode === "PENCIL") {
      setDragState({
        ...dragState,
        lastPt: pt,
        pencilPts: [...(dragState.pencilPts ?? []), pt],
      });
      return;
    }

    if (dragState.mode === "DRAW" && dragState.shapeId && onUpdateShape) {
      let dx = pt.x - dragState.startPt.x;
      let dy = pt.y - dragState.startPt.y;
      if (e.shiftKey) {
        const mag = Math.max(Math.abs(dx), Math.abs(dy));
        dx = (dx < 0 ? -1 : 1) * mag;
        dy = (dy < 0 ? -1 : 1) * mag;
      }
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        onUpdateShape(
          dragState.shapeId,
          dragState.isLineDraw
            ? { x: dragState.startPt.x, y: dragState.startPt.y, w: dx, h: dy }
            : {
                x: dx < 0 ? dragState.startPt.x + dx : dragState.startPt.x,
                y: dy < 0 ? dragState.startPt.y + dy : dragState.startPt.y,
                w: Math.max(8, Math.abs(dx)),
                h: Math.max(8, Math.abs(dy)),
              }
        );
      }
      setDragState({ ...dragState, lastPt: pt });
      return;
    }

    if (dragState.mode === "PEN_HANDLE" && dragState.anchorId) {
      const dx = pt.x - dragState.startPt.x;
      const dy = pt.y - dragState.startPt.y;
      if (Math.hypot(dx, dy) > 2) {
        setDraftAnchors((prev) =>
          prev.map((node) =>
            node.id === dragState.anchorId
              ? {
                  ...node,
                  smooth: true,
                  handleOut: { x: node.point.x + dx, y: node.point.y + dy },
                  handleIn: { x: node.point.x - dx, y: node.point.y - dy },
                }
              : node
          )
        );
      }
      setDragState({ ...dragState, lastPt: pt });
      return;
    }

    if (dragState.mode === "SLICE_DRAW" && dragState.sliceId) {
      const x = Math.min(dragState.startPt.x, pt.x);
      const y = Math.min(dragState.startPt.y, pt.y);
      const w = Math.max(20, Math.abs(pt.x - dragState.startPt.x));
      const h = Math.max(20, Math.abs(pt.y - dragState.startPt.y));
      setSlices((prev) =>
        prev.map((sl) =>
          sl.id === dragState.sliceId ? { ...sl, x, y, w, h } : sl
        )
      );
      setDragState({ ...dragState, lastPt: pt });
      return;
    }

    if (dragState.mode === "SLICE_MOVE" && dragState.sliceId) {
      const dx = pt.x - dragState.lastPt.x;
      const dy = pt.y - dragState.lastPt.y;
      setSlices((prev) =>
        prev.map((sl) =>
          sl.id === dragState.sliceId
            ? { ...sl, x: sl.x + dx, y: sl.y + dy }
            : sl
        )
      );
      setDragState({ ...dragState, lastPt: pt });
      return;
    }

    if (dragState.mode === "MEASURE") {
      const nextMeasure = computeMeasure(dragState.startPt, pt);
      setMeasureLine(nextMeasure);
      onMeasureChange?.(nextMeasure);
      setDragState({ ...dragState, lastPt: pt });
      return;
    }

    if (
      dragState.mode === "ROTATE" &&
      dragState.shapeId &&
      dragState.rotateCenter &&
      onUpdateShape
    ) {
      const rawPt = toBoardPoint(e, false);
      const curAngle =
        (Math.atan2(
          rawPt.y - dragState.rotateCenter.y,
          rawPt.x - dragState.rotateCenter.x
        ) *
          180) /
        Math.PI;
      const startAngle = dragState.rotateStartAngleDeg ?? curAngle;
      const baseRot = dragState.origRotationDeg ?? 0;
      let nextDeg = baseRot + (curAngle - startAngle);
      if (e.shiftKey) {
        nextDeg = Math.round(nextDeg / 15) * 15;
      } else {
        nextDeg = Math.round(nextDeg * 10) / 10;
      }
      nextDeg = ((nextDeg % 360) + 360) % 360;
      if (nextDeg > 180) nextDeg -= 360;
      onUpdateShape(dragState.shapeId, { rotationDeg: Number(nextDeg.toFixed(1)) });
      setDragState({ ...dragState, lastPt: rawPt });
      return;
    }

    if (
      dragState.mode === "RESIZE" &&
      dragState.shapeId &&
      dragState.resizeHandle &&
      dragState.origBox &&
      onUpdateShape
    ) {
      const target = boardShapes.find((s) => s.id === dragState.shapeId);
      const { x: ox, y: oy, w: ow, h: oh } = dragState.origBox;
      const rotDeg = dragState.origRotationDeg ?? target?.rotationDeg ?? 0;
      const origCenter = { x: ox + ow / 2, y: oy + oh / 2 };
      const localPt = toLocalRotatedPoint(pt, origCenter, rotDeg);

      let localLeft = ox;
      let localTop = oy;
      let localRight = ox + ow;
      let localBottom = oy + oh;
      const hdl = dragState.resizeHandle;

      if (hdl.includes("e")) localRight = Math.max(localLeft + 12, localPt.x);
      if (hdl.includes("s")) localBottom = Math.max(localTop + 12, localPt.y);
      if (hdl.includes("w")) localLeft = Math.min(localPt.x, localRight - 12);
      if (hdl.includes("n")) localTop = Math.min(localPt.y, localBottom - 12);

      let nw = Math.max(12, localRight - localLeft);
      let nh = Math.max(12, localBottom - localTop);

      if (e.shiftKey) {
        const ratio = Math.max(0.1, ow / Math.max(1, oh));
        if (hdl === "n" || hdl === "s") {
          nw = Math.max(12, nh * ratio);
          if (hdl === "n") localTop = localBottom - nh;
        } else {
          nh = Math.max(12, nw / ratio);
          if (hdl.includes("n")) localTop = localBottom - nh;
          if (hdl.includes("w")) localLeft = localRight - nw;
        }
      }

      const localNewCenter = {
        x: localLeft + nw / 2,
        y: localTop + nh / 2,
      };
      const worldNewCenter = toWorldRotatedPoint(
        localNewCenter,
        origCenter,
        rotDeg
      );
      const nx = Number((worldNewCenter.x - nw / 2).toFixed(2));
      const ny = Number((worldNewCenter.y - nh / 2).toFixed(2));
      const finalW = Number(nw.toFixed(2));
      const finalH = Number(nh.toFixed(2));

      const baseAnchors = dragState.origAnchors ?? target?.anchors;
      if (
        target?.kind === "path" &&
        baseAnchors &&
        baseAnchors.length > 0 &&
        ow > 0 &&
        oh > 0
      ) {
        const sx = finalW / ow;
        const sy = finalH / oh;
        const scaledAnchors = baseAnchors.map((a) => ({
          ...a,
          point: {
            x: Number((a.point.x * sx).toFixed(2)),
            y: Number((a.point.y * sy).toFixed(2)),
          },
          handleIn: a.handleIn
            ? {
                x: Number((a.handleIn.x * sx).toFixed(2)),
                y: Number((a.handleIn.y * sy).toFixed(2)),
              }
            : undefined,
          handleOut: a.handleOut
            ? {
                x: Number((a.handleOut.x * sx).toFixed(2)),
                y: Number((a.handleOut.y * sy).toFixed(2)),
              }
            : undefined,
        }));
        onUpdateShape(target.id, {
          x: nx,
          y: ny,
          w: finalW,
          h: finalH,
          anchors: scaledAnchors,
        });
      } else {
        onUpdateShape(dragState.shapeId, {
          x: nx,
          y: ny,
          w: finalW,
          h: finalH,
        });
      }

      setDragState({ ...dragState, lastPt: pt });
      return;
    }

    if (
      dragState.mode === "ANCHOR_DRAG" &&
      dragState.shapeId &&
      dragState.anchorId &&
      dragState.anchorPart
    ) {
      const targetShape = boardShapes.find((s) => s.id === dragState.shapeId);
      if (targetShape?.anchors) {
        const dx = pt.x - dragState.lastPt.x;
        const dy = pt.y - dragState.lastPt.y;
        const nextAnchors = targetShape.anchors.map((node) => {
          if (node.id !== dragState.anchorId) return node;
          if (dragState.anchorPart === "point") {
            return {
              ...node,
              point: { x: node.point.x + dx, y: node.point.y + dy },
              handleIn: node.handleIn
                ? { x: node.handleIn.x + dx, y: node.handleIn.y + dy }
                : undefined,
              handleOut: node.handleOut
                ? { x: node.handleOut.x + dx, y: node.handleOut.y + dy }
                : undefined,
            };
          }
          if (dragState.anchorPart === "handleIn" && node.handleIn) {
            return {
              ...node,
              handleIn: { x: node.handleIn.x + dx, y: node.handleIn.y + dy },
            };
          }
          if (dragState.anchorPart === "handleOut" && node.handleOut) {
            return {
              ...node,
              handleOut: {
                x: node.handleOut.x + dx,
                y: node.handleOut.y + dy,
              },
            };
          }
          return node;
        });
        onUpdateAnchors?.(targetShape.id, nextAnchors);
      }
      setDragState({ ...dragState, lastPt: pt });
      return;
    }

    if (dragState.mode === "MOVE" && dragState.shapeId) {
      let nextDragId = dragState.shapeId;
      let altDuplicated = Boolean(dragState.altDuplicated);

      if (e.altKey && !altDuplicated) {
        const source = boardShapes.find((s) => s.id === dragState.shapeId);
        if (source) {
          const clone: GarmentShape = {
            ...source,
            id: `${source.id}-alt-${Date.now()}`,
            name: `${source.name} Copy`,
            x: (source.x ?? 0) + 12,
            y: (source.y ?? 0) + 12,
          };
          onCreateShape(clone);
          nextDragId = clone.id;
          altDuplicated = true;
        }
      }

      let dx = pt.x - dragState.lastPt.x;
      let dy = pt.y - dragState.lastPt.y;
      if (e.shiftKey) {
        if (Math.abs(dx) >= Math.abs(dy)) dy = 0;
        else dx = 0;
      }

      onMoveShape(nextDragId, dx, dy);
      setDragState({
        ...dragState,
        shapeId: nextDragId,
        altDuplicated,
        lastPt: pt,
      });
      return;
    }

    if (dragState.mode === "LASSO") {
      setDragState({
        ...dragState,
        lastPt: pt,
        lassoPts: [...(dragState.lassoPts ?? []), pt],
      });
      return;
    }

    setDragState({ ...dragState, lastPt: pt });
  }

  function applySelectionHits(hits: string[]) {
    if (onSelectMany) {
      onSelectMany(hits);
    } else if (hits.length > 0) {
      onSelectShape(hits[0], false);
    }
  }

  function handlePointerUp() {
    if (!dragState) return;
    if (dragState.mode === "PENCIL") {
      const created = buildPencilShape({
        pencilPts: dragState.pencilPts ?? [],
        artboardId: artboard.id,
        isLightTheme,
      });
      if (created) onCreateShape(created);
    } else if (dragState.mode === "MARQUEE") {
      applySelectionHits(
        findMarqueeHits(
          boardShapes,
          dragState.startPt,
          dragState.lastPt,
          isolatedId
        )
      );
    } else if (dragState.mode === "LASSO") {
      applySelectionHits(
        findLassoHits(boardShapes, dragState.lassoPts ?? [], isolatedId)
      );
    }
    setDragState(null);
  }

  function handleShapePointerDown(e: React.PointerEvent, sh: GarmentShape) {
    if (e.button === 2) {
      e.stopPropagation();
      return;
    }
    if (
      activeTool === "pan" ||
      activeTool === "measure_tool" ||
      activeTool === "slice_tool" ||
      activeTool === "pen" ||
      activeTool === "curvature" ||
      activeTool === "pencil" ||
      spaceHeld ||
      e.button === 1
    ) {
      return;
    }
    e.stopPropagation();
    if (sh.locked || (isolatedId && sh.id !== isolatedId)) return;

    if (activeTool === "zoom") {
      applyZoomStep(e.altKey);
      return;
    }

    const sampledColor =
      sh.fill && sh.fill !== "none" && sh.fill !== "transparent"
        ? sh.fill
        : sh.stroke;

    if (activeTool === "eyedropper") {
      if (sampledColor) onSampleColor?.(sampledColor);
      return;
    }

    if (activeTool === "magic_wand_select") {
      const matches = boardShapes
        .filter((item) => {
          if (!item.visible || item.locked) return false;
          const c =
            item.fill && item.fill !== "none" && item.fill !== "transparent"
              ? item.fill
              : item.stroke;
          return c === sampledColor;
        })
        .map((item) => item.id);
      if (onSelectMany) {
        onSelectMany(matches.length > 0 ? matches : [sh.id]);
      } else {
        onSelectShape(sh.id, e.shiftKey);
      }
      return;
    }

    if (
      activeTool === "add_anchor" &&
      sh.kind === "path" &&
      sh.anchors &&
      sh.anchors.length >= 2
    ) {
      onSelectShape(sh.id, false);
      const pt = toBoardPoint(e);
      const localPt = { x: pt.x - (sh.x ?? 0), y: pt.y - (sh.y ?? 0) };
      const nextAnchors = [
        ...sh.anchors,
        { id: `anc-add-${Date.now()}`, point: localPt, smooth: true },
      ];
      onUpdateAnchors?.(
        sh.id,
        computeCurvatureAnchors(
          nextAnchors.map((a) => a.point),
          sh.closed !== false
        )
      );
      return;
    }

    if (activeTool === "knife") {
      onSelectShape(sh.id, false);
      onPathOp?.(e.shiftKey ? "KNIFE_SPLIT_V" : "KNIFE_SPLIT_H", sh.id);
      return;
    }

    if (
      (activeTool === "scissors" || activeTool === "path_eraser") &&
      sh.kind === "path" &&
      sh.anchors
    ) {
      onSelectShape(sh.id, false);
      if (sh.closed !== false) {
        onUpdateShape?.(sh.id, { closed: false, fill: "none" });
      } else if (sh.anchors.length > 2) {
        onUpdateAnchors?.(sh.id, sh.anchors.slice(0, -1));
      }
      return;
    }

    onSelectShape(sh.id, e.shiftKey);
    if (isAnchorEditMode) return;

    const pt = toBoardPoint(e);
    setDragState({
      mode: "MOVE",
      shapeId: sh.id,
      altDuplicated: false,
      startPt: pt,
      lastPt: pt,
    });
  }

  function handleAnchorPointerDown(
    e: React.PointerEvent,
    shapeId: string,
    anchorId: string,
    anchorPart: "point" | "handleIn" | "handleOut"
  ) {
    e.stopPropagation();
    const targetShape = boardShapes.find((s) => s.id === shapeId);
    if (!targetShape?.anchors) return;

    if (activeTool === "delete_anchor" && anchorPart === "point") {
      if (targetShape.anchors.length > 2) {
        onUpdateAnchors?.(
          shapeId,
          targetShape.anchors.filter((a) => a.id !== anchorId)
        );
      }
      return;
    }

    if (activeTool === "convert_anchor" && anchorPart === "point") {
      onUpdateAnchors?.(
        shapeId,
        targetShape.anchors.map((a) => {
          if (a.id !== anchorId) return a;
          if (a.handleIn || a.handleOut) {
            return {
              ...a,
              smooth: false,
              handleIn: undefined,
              handleOut: undefined,
            };
          }
          return {
            ...a,
            smooth: true,
            handleIn: { x: a.point.x - 20, y: a.point.y },
            handleOut: { x: a.point.x + 20, y: a.point.y },
          };
        })
      );
      return;
    }

    setSelectedAnchorId(anchorId);
    const pt = toBoardPoint(e);
    setDragState({
      mode: "ANCHOR_DRAG",
      shapeId,
      anchorId,
      anchorPart,
      startPt: pt,
      lastPt: pt,
    });
  }

  function handleSlicePointerDown(e: React.PointerEvent, sl: SliceRegion) {
    if (activeTool === "pan" || spaceHeld || e.button === 1) return;
    e.stopPropagation();
    setSelectedSliceId(sl.id);
    const pt = toBoardPoint(e);
    setDragState({
      mode: "SLICE_MOVE",
      sliceId: sl.id,
      startPt: pt,
      lastPt: pt,
    });
  }

  function handleShapeDoubleClick(e: React.MouseEvent, sh: GarmentShape) {
    e.stopPropagation();
    if (sh.locked) return;
    onIsolateShape?.(isolatedId === sh.id ? null : sh.id);
    onSelectShape(sh.id, false);
  }

  const stageBg = isLightTheme ? "bg-[#ece6da]" : "bg-slate-950";
  const boardFill = isLightTheme ? "#ffffff" : "#0f172a";
  const gridStroke = isLightTheme ? "#e5dec9" : "#1e293b";
  const refScale =
    Math.max(20, Math.min(200, referenceImage?.scalePct ?? 75)) / 100;
  const refW = artboard.width * 0.45 * refScale;
  const refH = artboard.height * 0.78 * refScale;

  const marqueeRect =
    dragState?.mode === "MARQUEE"
      ? {
          x: Math.min(dragState.startPt.x, dragState.lastPt.x),
          y: Math.min(dragState.startPt.y, dragState.lastPt.y),
          w: Math.abs(dragState.lastPt.x - dragState.startPt.x),
          h: Math.abs(dragState.lastPt.y - dragState.startPt.y),
        }
      : null;

  const lassoPointsAttr =
    dragState?.mode === "LASSO" && dragState.lassoPts
      ? dragState.lassoPts.map((p) => `${p.x},${p.y}`).join(" ")
      : "";

  const pencilPointsAttr =
    dragState?.mode === "PENCIL" && dragState.pencilPts
      ? dragState.pencilPts.map((p) => `${p.x},${p.y}`).join(" ")
      : "";

  const draftPathD =
    draftAnchors.length > 0 ? buildSvgPathD(draftAnchors, false) : "";

  const cursorClass =
    dragState?.mode === "ROTATE"
      ? "cursor-grabbing"
      : dragState?.mode === "PAN" || activeTool === "pan" || spaceHeld
      ? "cursor-grab active:cursor-grabbing"
      : activeTool === "zoom"
      ? "cursor-zoom-in"
      : activeTool === "measure_tool" ||
        activeTool === "slice_tool" ||
        activeTool === "pen" ||
        activeTool === "curvature" ||
        activeTool === "pencil" ||
        activeTool === "knife"
      ? "cursor-crosshair"
      : "cursor-default";

  return (
    <div
      ref={scrollRef}
      className={`flex min-h-0 flex-1 flex-col overflow-auto p-4 ${stageBg}`}
      onPointerLeave={() => onCursorMove?.(null)}
    >
      {showRulers && (
        <div
          onContextMenu={(e) => {
            e.preventDefault();
            onContextMenuShape?.(e, null, "RULER");
          }}
          className="mb-1.5 flex cursor-context-menu items-center justify-between font-mono text-[10px] opacity-70"
        >
          <span>0 px</span>
          <span>
            Artboard: {artboard.label} ({artboard.width}×{artboard.height})
            {isolatedId ? " • ISOLATED" : ""}
            {slices.length > 0 ? ` • Slices: ${slices.length}` : ""}
            {draftAnchors.length > 0
              ? ` • Path Pts: ${draftAnchors.length} (Enter/click start to finish)`
              : ""}
            {measureLine
              ? ` • Measure: ${measureLine.distancePx}px (${measureLine.angleDeg}°)`
              : ""}
          </span>
          <span>{artboard.width} px</span>
        </div>
      )}

      <div
        className="mx-auto my-auto"
        style={{ width: `${Math.max(40, zoomPct)}%`, minWidth: "320px" }}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${artboard.width} ${artboard.height}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onContextMenu={(e) => {
            e.preventDefault();
            onContextMenuShape?.(e, null);
          }}
          className={`w-full rounded-lg border border-slate-500/30 shadow-sm ${cursorClass}`}
          style={{ backgroundColor: boardFill }}
        >
          <defs>
            <FabricPatternDefs
              baseHex={boardFill}
              kind={printRepeatConfig?.patternKind ?? "NONE"}
              repeatConfig={printRepeatConfig ?? DEFAULT_PRINT_REPEAT_CONFIG}
            />
            {boardShapes
              .filter((s) => s.isClipMask)
              .map((maskSh) => {
                if (maskSh.kind === "ellipse") {
                  const cx = (maskSh.x ?? 0) + (maskSh.w ?? 60) / 2;
                  const cy = (maskSh.y ?? 0) + (maskSh.h ?? 60) / 2;
                  const rx = Math.max(2, Math.abs(maskSh.w ?? 60) / 2);
                  const ry = Math.max(2, Math.abs(maskSh.h ?? 60) / 2);
                  return (
                    <clipPath key={`clip-${maskSh.id}`} id={`clip-${maskSh.id}`}>
                      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
                    </clipPath>
                  );
                }
                if (maskSh.kind === "path" && maskSh.anchors && maskSh.anchors.length > 0) {
                  const d = buildSvgPathD(maskSh.anchors, maskSh.closed !== false);
                  return (
                    <clipPath key={`clip-${maskSh.id}`} id={`clip-${maskSh.id}`}>
                      <path
                        d={d}
                        transform={
                          maskSh.x || maskSh.y
                            ? `translate(${maskSh.x ?? 0}, ${maskSh.y ?? 0})`
                            : undefined
                        }
                      />
                    </clipPath>
                  );
                }
                return (
                  <clipPath key={`clip-${maskSh.id}`} id={`clip-${maskSh.id}`}>
                    <rect
                      x={maskSh.x ?? 0}
                      y={maskSh.y ?? 0}
                      width={Math.max(4, Math.abs(maskSh.w ?? 80))}
                      height={Math.max(4, Math.abs(maskSh.h ?? 80))}
                      rx={maskSh.cornerRadius ?? 0}
                    />
                  </clipPath>
                );
              })}
          </defs>

          <AlgoSketchViewportGuides
            artboardWidth={artboard.width}
            artboardHeight={artboard.height}
            showGrid={showGrid}
            gridStroke={gridStroke}
            showPrintTiles={showPrintTiles}
            marqueeRect={marqueeRect}
            lassoPointsAttr={lassoPointsAttr}
            measureLine={measureLine}
          />

          {referenceImage && (
            <image
              href={referenceImage.dataUrl}
              x={(artboard.width - refW) / 2}
              y={(artboard.height - refH) / 2}
              width={refW}
              height={refH}
              preserveAspectRatio="xMidYMid meet"
              opacity={referenceImage.opacity}
              style={{ pointerEvents: "none" }}
            />
          )}

          {(artboard.showCenterAxis || mirrorEnabled) && (
            <line
              x1={artboard.width / 2}
              y1={0}
              x2={artboard.width / 2}
              y2={artboard.height}
              stroke="#0ea5e9"
              strokeWidth={1}
              strokeDasharray="6 4"
              opacity={0.65}
              pointerEvents="none"
            />
          )}

          {boardShapes.map((sh) =>
            renderGarmentNode(
              sh,
              selectedIds.includes(sh.id),
              isolatedId === sh.id,
              Boolean(isolatedId && isolatedId !== sh.id),
              seamAllowanceCmById[sh.id],
              handleShapePointerDown,
              handleShapeDoubleClick
            )
          )}

          {draftPathD && (
            <g pointerEvents="none">
              <path
                d={draftPathD}
                fill="none"
                stroke="#0ea5e9"
                strokeWidth={1.6}
                strokeDasharray="4 2"
              />
              {draftAnchors.map((anc, idx) => (
                <circle
                  key={anc.id}
                  cx={anc.point.x}
                  cy={anc.point.y}
                  r={idx === 0 ? 5 : 3.5}
                  fill={idx === 0 ? "#f59e0b" : "#0ea5e9"}
                  stroke="#ffffff"
                  strokeWidth={1}
                />
              ))}
            </g>
          )}

          {pencilPointsAttr && (
            <polyline
              points={pencilPointsAttr}
              fill="none"
              stroke="#0ea5e9"
              strokeWidth={1.5}
              pointerEvents="none"
            />
          )}

          {selectedIds.length === 1 && !isAnchorEditMode && (() => {
            const sel = boardShapes.find((s) => s.id === selectedIds[0]);
            if (!sel || isProtectedGarmentBase(sel)) return null;
            const { x: bx, y: by, w: bw, h: bh } = getNormalizedBounds(sel);
            const rotDeg = sel.rotationDeg ?? 0;
            const cx = bx + bw / 2;
            const cy = by + bh / 2;
            const rotHandleY = by - 22;
            const handles: Array<{
              id: ResizeHandleId;
              cx: number;
              cy: number;
              cursor: string;
            }> = [
              { id: "nw", cx: bx, cy: by, cursor: "nwse-resize" },
              { id: "n", cx: bx + bw / 2, cy: by, cursor: "ns-resize" },
              { id: "ne", cx: bx + bw, cy: by, cursor: "nesw-resize" },
              { id: "e", cx: bx + bw, cy: by + bh / 2, cursor: "ew-resize" },
              { id: "se", cx: bx + bw, cy: by + bh, cursor: "nwse-resize" },
              { id: "s", cx: bx + bw / 2, cy: by + bh, cursor: "ns-resize" },
              { id: "sw", cx: bx, cy: by + bh, cursor: "nesw-resize" },
              { id: "w", cx: bx, cy: by + bh / 2, cursor: "ew-resize" },
            ];
            return (
              <g transform={rotDeg ? `rotate(${rotDeg} ${cx} ${cy})` : undefined}>
                <rect
                  x={bx}
                  y={by}
                  width={bw}
                  height={bh}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth={1}
                  strokeDasharray="3 2"
                  pointerEvents="none"
                />
                <line
                  x1={cx}
                  y1={by}
                  x2={cx}
                  y2={rotHandleY}
                  stroke="#0ea5e9"
                  strokeWidth={1.2}
                  pointerEvents="none"
                />
                <circle
                  cx={cx}
                  cy={rotHandleY}
                  r={5.5}
                  fill="#0ea5e9"
                  stroke="#ffffff"
                  strokeWidth={1.5}
                  style={{ cursor: "grab" }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    const rawPt = toBoardPoint(e, false);
                    const startAngle =
                      (Math.atan2(rawPt.y - cy, rawPt.x - cx) * 180) / Math.PI;
                    setDragState({
                      mode: "ROTATE",
                      shapeId: sel.id,
                      origRotationDeg: rotDeg,
                      rotateCenter: { x: cx, y: cy },
                      rotateStartAngleDeg: startAngle,
                      startPt: rawPt,
                      lastPt: rawPt,
                    });
                  }}
                />
                {dragState?.mode === "ROTATE" && dragState.shapeId === sel.id && (
                  <text
                    x={cx + 12}
                    y={rotHandleY + 3}
                    fill="#0284c7"
                    fontSize={10}
                    fontWeight={700}
                    pointerEvents="none"
                  >
                    {Math.round(rotDeg)}°
                  </text>
                )}
                {handles.map((h) => (
                  <rect
                    key={h.id}
                    x={h.cx - 4.5}
                    y={h.cy - 4.5}
                    width={9}
                    height={9}
                    rx={1.5}
                    fill="#ffffff"
                    stroke="#f59e0b"
                    strokeWidth={1.5}
                    style={{ cursor: h.cursor }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      const pt = toBoardPoint(e);
                      setDragState({
                        mode: "RESIZE",
                        shapeId: sel.id,
                        resizeHandle: h.id,
                        origBox: { x: bx, y: by, w: bw, h: bh },
                        origAnchors: sel.anchors
                          ? sel.anchors.map((a) => ({
                              ...a,
                              point: { ...a.point },
                              handleIn: a.handleIn ? { ...a.handleIn } : undefined,
                              handleOut: a.handleOut ? { ...a.handleOut } : undefined,
                            }))
                          : undefined,
                        origRotationDeg: rotDeg,
                        startPt: pt,
                        lastPt: pt,
                      });
                    }}
                  />
                ))}
              </g>
            );
          })()}

          {selectedIds.length > 0 && (() => {
            const firstSel = boardShapes.find((s) => s.id === selectedIds[0]);
            if (!firstSel) return null;
            const fx = Math.max(8, Math.min(artboard.width - 230, firstSel.x ?? 40));
            const fy = Math.max(8, (firstSel.y ?? 40) - 52);
            return (
              <foreignObject
                x={fx}
                y={fy}
                width={224}
                height={28}
                className="overflow-visible pointer-events-none"
              >
                <div
                  data-testid="floating-selection-bar"
                  onPointerDown={(e) => e.stopPropagation()}
                  className="pointer-events-auto inline-flex items-center gap-1 rounded-md border border-slate-500/40 bg-slate-900/95 px-2 py-0.5 text-[10px] font-medium text-slate-100 shadow-md"
                >
                  <span className="truncate max-w-[76px] font-mono text-amber-300">
                    {selectedIds.length > 1 ? `${selectedIds.length} sel` : firstSel.name}
                  </span>
                  {onUpdateShape && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateShape(firstSel.id, { isClipMask: !firstSel.isClipMask })
                      }
                      className="rounded border border-slate-700 px-1.5 py-0.5 hover:border-amber-400"
                    >
                      {firstSel.isClipMask ? "Unmask" : "Mask"}
                    </button>
                  )}
                  {onUpdateShape && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateShape(firstSel.id, {
                          isCompoundPath: !firstSel.isCompoundPath,
                        })
                      }
                      className="rounded border border-slate-700 px-1.5 py-0.5 hover:border-amber-400"
                    >
                      {firstSel.isCompoundPath ? "Flat" : "Cmpd"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onCreateShape({
                        ...firstSel,
                        id: `${firstSel.id}-dup-${Date.now()}`,
                        name: `${firstSel.name} Copy`,
                        x: (firstSel.x ?? 0) + 14,
                        y: (firstSel.y ?? 0) + 14,
                      });
                    }}
                    className="rounded border border-slate-700 px-1.5 py-0.5 hover:border-emerald-400"
                  >
                    Dup
                  </button>
                </div>
              </foreignObject>
            );
          })()}

          <AlgoSketchAnchorOverlay
            directEditShapes={directEditShapes}
            selectedAnchorId={selectedAnchorId}
            onAnchorPointerDown={handleAnchorPointerDown}
          />

          <AlgoSketchSliceOverlay
            slices={slices}
            selectedSliceId={selectedSliceId}
            onSlicePointerDown={handleSlicePointerDown}
          />
        </svg>
      </div>
    </div>
  );
}