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
  isLightTheme?: boolean;
}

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
    sliceId?: string;
    anchorId?: string;
    anchorPart?: "point" | "handleIn" | "handleOut";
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

  function toBoardPoint(e: React.PointerEvent): Point2D {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return { x: 0, y: 0 };
    return {
      x: snapCoord(((e.clientX - rect.left) / rect.width) * artboard.width, snapEnabled),
      y: snapCoord(((e.clientY - rect.top) / rect.height) * artboard.height, snapEnabled),
    };
  }

  function applyZoomStep(altKey: boolean) {
    if (!onZoomChange) return;
    const delta = altKey ? -15 : 15;
    onZoomChange(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoomPct + delta)));
  }

  function handlePointerDown(e: React.PointerEvent<SVGSVGElement>) {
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
      setDragState({ mode: "PENCIL", startPt: pt, lastPt: pt, pencilPts: [pt] });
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
          ? computeCurvatureAnchors(rawNext.map((n) => n.point), false)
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
        { id: sliceId, label: `Slice ${slices.length + 1}`, x: pt.x, y: pt.y, w: 120, h: 80 },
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
      setDragState({ mode: "LASSO", startPt: pt, lastPt: pt, lassoPts: [pt] });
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
      setDragState({ ...dragState, clientStart: { x: e.clientX, y: e.clientY } });
      return;
    }

    if (dragState.mode === "PENCIL") {
      setDragState({ ...dragState, lastPt: pt, pencilPts: [...(dragState.pencilPts ?? []), pt] });
      return;
    }

    if (dragState.mode === "DRAW" && dragState.shapeId && onUpdateShape) {
      const dx = pt.x - dragState.startPt.x;
      const dy = pt.y - dragState.startPt.y;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        onUpdateShape(
          dragState.shapeId,
          dragState.isLineDraw
            ? { x: dragState.startPt.x, y: dragState.startPt.y, w: dx, h: dy }
            : {
                x: Math.min(dragState.startPt.x, pt.x),
                y: Math.min(dragState.startPt.y, pt.y),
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
      setSlices((prev) => prev.map((sl) => (sl.id === dragState.sliceId ? { ...sl, x, y, w, h } : sl)));
      setDragState({ ...dragState, lastPt: pt });
      return;
    }

    if (dragState.mode === "SLICE_MOVE" && dragState.sliceId) {
      const dx = pt.x - dragState.lastPt.x;
      const dy = pt.y - dragState.lastPt.y;
      setSlices((prev) => prev.map((sl) => (sl.id === dragState.sliceId ? { ...sl, x: sl.x + dx, y: sl.y + dy } : sl)));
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

    if (dragState.mode === "ANCHOR_DRAG" && dragState.shapeId && dragState.anchorId && dragState.anchorPart) {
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
              handleIn: node.handleIn ? { x: node.handleIn.x + dx, y: node.handleIn.y + dy } : undefined,
              handleOut: node.handleOut ? { x: node.handleOut.x + dx, y: node.handleOut.y + dy } : undefined,
            };
          }
          if (dragState.anchorPart === "handleIn" && node.handleIn) {
            return { ...node, handleIn: { x: node.handleIn.x + dx, y: node.handleIn.y + dy } };
          }
          if (dragState.anchorPart === "handleOut" && node.handleOut) {
            return { ...node, handleOut: { x: node.handleOut.x + dx, y: node.handleOut.y + dy } };
          }
          return node;
        });
        onUpdateAnchors?.(targetShape.id, nextAnchors);
      }
      setDragState({ ...dragState, lastPt: pt });
      return;
    }

    if (dragState.mode === "MOVE" && dragState.shapeId) {
      onMoveShape(dragState.shapeId, pt.x - dragState.lastPt.x, pt.y - dragState.lastPt.y);
      setDragState({ ...dragState, lastPt: pt });
      return;
    }

    if (dragState.mode === "LASSO") {
      setDragState({ ...dragState, lastPt: pt, lassoPts: [...(dragState.lassoPts ?? []), pt] });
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
      applySelectionHits(findMarqueeHits(boardShapes, dragState.startPt, dragState.lastPt, isolatedId));
    } else if (dragState.mode === "LASSO") {
      applySelectionHits(findLassoHits(boardShapes, dragState.lassoPts ?? [], isolatedId));
    }
    setDragState(null);
  }

  function handleShapePointerDown(e: React.PointerEvent, sh: GarmentShape) {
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
      sh.fill && sh.fill !== "none" && sh.fill !== "transparent" ? sh.fill : sh.stroke;

    if (activeTool === "eyedropper") {
      if (sampledColor) onSampleColor?.(sampledColor);
      return;
    }

    if (activeTool === "magic_wand_select") {
      const matches = boardShapes
        .filter((item) => {
          if (!item.visible || item.locked) return false;
          const c = item.fill && item.fill !== "none" && item.fill !== "transparent" ? item.fill : item.stroke;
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

    if (activeTool === "add_anchor" && sh.kind === "path" && sh.anchors && sh.anchors.length >= 2) {
      onSelectShape(sh.id, false);
      const pt = toBoardPoint(e);
      const localPt = { x: pt.x - (sh.x ?? 0), y: pt.y - (sh.y ?? 0) };
      const nextAnchors = [...sh.anchors, { id: `anc-add-${Date.now()}`, point: localPt, smooth: true }];
      onUpdateAnchors?.(sh.id, computeCurvatureAnchors(nextAnchors.map((a) => a.point), sh.closed !== false));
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
    setDragState({ mode: "MOVE", shapeId: sh.id, startPt: pt, lastPt: pt });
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
        onUpdateAnchors?.(shapeId, targetShape.anchors.filter((a) => a.id !== anchorId));
      }
      return;
    }

    if (activeTool === "convert_anchor" && anchorPart === "point") {
      onUpdateAnchors?.(
        shapeId,
        targetShape.anchors.map((a) => {
          if (a.id !== anchorId) return a;
          if (a.handleIn || a.handleOut) {
            return { ...a, smooth: false, handleIn: undefined, handleOut: undefined };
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
    setDragState({ mode: "ANCHOR_DRAG", shapeId, anchorId, anchorPart, startPt: pt, lastPt: pt });
  }

  function handleSlicePointerDown(e: React.PointerEvent, sl: SliceRegion) {
    if (activeTool === "pan" || spaceHeld || e.button === 1) return;
    e.stopPropagation();
    setSelectedSliceId(sl.id);
    const pt = toBoardPoint(e);
    setDragState({ mode: "SLICE_MOVE", sliceId: sl.id, startPt: pt, lastPt: pt });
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
  const refScale = Math.max(20, Math.min(200, referenceImage?.scalePct ?? 75)) / 100;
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

  const draftPathD = draftAnchors.length > 0 ? buildSvgPathD(draftAnchors, false) : "";

  const cursorClass =
    dragState?.mode === "PAN" || activeTool === "pan" || spaceHeld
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
        <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] opacity-70">
          <span>0 px</span>
          <span>
            Artboard: {artboard.label} ({artboard.width}×{artboard.height})
            {isolatedId ? " • ISOLATED" : ""}
            {slices.length > 0 ? ` • Slices: ${slices.length}` : ""}
            {draftAnchors.length > 0 ? ` • Path Pts: ${draftAnchors.length} (Enter/click start to finish)` : ""}
            {measureLine ? ` • Measure: ${measureLine.distancePx}px (${measureLine.angleDeg}°)` : ""}
          </span>
          <span>{artboard.width} px</span>
        </div>
      )}

      <div className="mx-auto my-auto" style={{ width: `${Math.max(40, zoomPct)}%`, minWidth: "320px" }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${artboard.width} ${artboard.height}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className={`w-full rounded-lg border border-slate-500/30 shadow-sm ${cursorClass}`}
          style={{ backgroundColor: boardFill }}
        >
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
              <path d={draftPathD} fill="none" stroke="#0ea5e9" strokeWidth={1.6} strokeDasharray="4 2" />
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
            <polyline points={pencilPointsAttr} fill="none" stroke="#0ea5e9" strokeWidth={1.5} pointerEvents="none" />
          )}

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