import { AnchorNode, GarmentShape } from "./sketchTypes";
import { ContextMenuActionId, RulerUnitId } from "./contextMenuResolver";
import { PathOperationKind } from "./vectorPathOps";
import {
  ArrangeDirection,
  expandSelectionWithGroups,
} from "./groupLayerOps";
import { SelectSameAttribute } from "./clipboardAndSelectionOps";
import { getShapeBounds } from "./smartAlignAndShapeOps";

export type TransformOpKind =
  | "MOVE"
  | "ROTATE_15"
  | "REFLECT_H"
  | "REFLECT_V"
  | "SCALE_110"
  | "SHEAR"
  | "TRANSFORM_EACH"
  | "RESET_BOUNDING_BOX";

export interface ExecuteContextMenuDeps {
  shapes: GarmentShape[];
  selectedIds: string[];
  previousSelectionIds: string[];
  selectedShape: GarmentShape | null;
  menuShape: GarmentShape | null;
  activeArtboard: { id: string; width: number; height: number };
  styleGraph: any;
  seamAllowanceCmById: Record<string, number>;
  isolatedId: string | null;
  lastTransformAction: TransformOpKind | null;
  setShapes: React.Dispatch<React.SetStateAction<GarmentShape[]>>;
  setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  updateSelection: (nextIds: string[]) => void;
  setIsolatedId: React.Dispatch<React.SetStateAction<string | null>>;
  setZoomPct: React.Dispatch<React.SetStateAction<number>>;
  setShowRulers: React.Dispatch<React.SetStateAction<boolean>>;
  setShowGuides: React.Dispatch<React.SetStateAction<boolean>>;
  setGuidesLocked: React.Dispatch<React.SetStateAction<boolean>>;
  setShowGrid: React.Dispatch<React.SetStateAction<boolean>>;
  setSmartGuidesEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  setLastTransformAction: React.Dispatch<
    React.SetStateAction<TransformOpKind | null>
  >;
  setLastStampedBlock: React.Dispatch<React.SetStateAction<string>>;
  recordUndoableState: (
    nextShapes: GarmentShape[],
    nextSelectedIds: string[],
    nextSeams: Record<string, number>,
    nextGraph: any
  ) => void;
  handleUndo: () => void;
  handleRedo: () => void;
  handleSelectInverse: () => void;
  handleSelectSame: (attr: SelectSameAttribute) => void;
  handleArrangeSelected: (
    dir: ArrangeDirection,
    overrideShape?: GarmentShape | null
  ) => void;
  handleGroupSelected: (overrideShape?: GarmentShape | null) => void;
  handleUngroupSelected: (overrideShape?: GarmentShape | null) => void;
  handleDuplicateSelected: (overrideShape?: GarmentShape | null) => void;
  handleDeleteSelected: (overrideShape?: GarmentShape | null) => void;
  handlePathOp: (op: PathOperationKind, targetShapeId?: string) => void;
  handleRefineSelectedSoftCopy: () => void;
  handleExportSvg: () => void;
}

export function getContextTargetIds(
  selectedIds: string[],
  menuShape: GarmentShape | null,
  shapes?: GarmentShape[]
): string[] {
  const base =
    selectedIds.length > 0
      ? selectedIds
      : menuShape
      ? [menuShape.id]
      : [];
  if (!shapes || shapes.length === 0) return base;
  return expandSelectionWithGroups(shapes, base);
}

function getAnchorXY(a: AnchorNode): { x: number; y: number } {
  const anyA = a as unknown as Record<string, unknown>;
  const x =
    typeof anyA.x === "number"
      ? anyA.x
      : typeof (anyA.pt as { x?: unknown } | undefined)?.x === "number"
      ? ((anyA.pt as { x: number }).x)
      : 0;
  const y =
    typeof anyA.y === "number"
      ? anyA.y
      : typeof (anyA.pt as { y?: unknown } | undefined)?.y === "number"
      ? ((anyA.pt as { y: number }).y)
      : 0;
  return { x, y };
}

function mapAnchors(
  anchors: AnchorNode[] | undefined,
  fn: (pt: { x: number; y: number }) => { x: number; y: number }
): AnchorNode[] | undefined {
  if (!anchors || anchors.length === 0) return anchors;
  return anchors.map((a) => {
    const cur = getAnchorXY(a);
    const next = fn(cur);
    const anyA = a as unknown as Record<string, unknown>;
    return {
      ...a,
      x: next.x,
      y: next.y,
      inHandle:
        anyA.inHandle && typeof (anyA.inHandle as { x?: unknown }).x === "number"
          ? {
              x: (anyA.inHandle as { x: number; y: number }).x + (next.x - cur.x),
              y: (anyA.inHandle as { x: number; y: number }).y + (next.y - cur.y),
            }
          : anyA.inHandle,
      outHandle:
        anyA.outHandle && typeof (anyA.outHandle as { x?: unknown }).x === "number"
          ? {
              x: (anyA.outHandle as { x: number; y: number }).x + (next.x - cur.x),
              y: (anyA.outHandle as { x: number; y: number }).y + (next.y - cur.y),
            }
          : anyA.outHandle,
    } as AnchorNode;
  });
}

function applyTransformKind(
  kind: TransformOpKind,
  targetIds: string[],
  shapes: GarmentShape[]
): GarmentShape[] {
  const idSet = new Set(targetIds);
  return shapes.map((sh) => {
    if (!idSet.has(sh.id)) return sh;
    const b = getShapeBounds(sh);
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    const baseX = sh.x ?? 0;
    const baseY = sh.y ?? 0;
    const baseW = sh.w ?? b.w;
    const baseH = sh.h ?? b.h;
    const anySh = sh as unknown as Record<string, unknown>;

    if (kind === "MOVE") {
      return {
        ...sh,
        x: baseX + 12,
        y: baseY + 12,
        anchors: mapAnchors(sh.anchors, (p) => ({ x: p.x + 12, y: p.y + 12 })),
      };
    }

    if (kind === "ROTATE_15") {
      const rad = (15 * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      return {
        ...sh,
        rotation: (typeof anySh.rotation === "number" ? anySh.rotation : 0) + 15,
        anchors: mapAnchors(sh.anchors, (p) => {
          const dx = p.x - cx;
          const dy = p.y - cy;
          return {
            x: cx + dx * cos - dy * sin,
            y: cy + dx * sin + dy * cos,
          };
        }),
      } as GarmentShape;
    }

    if (kind === "REFLECT_H") {
      return {
        ...sh,
        scaleY: (typeof anySh.scaleY === "number" ? anySh.scaleY : 1) * -1,
        anchors: mapAnchors(sh.anchors, (p) => ({ x: p.x, y: cy - (p.y - cy) })),
      } as GarmentShape;
    }

    if (kind === "REFLECT_V") {
      return {
        ...sh,
        scaleX: (typeof anySh.scaleX === "number" ? anySh.scaleX : 1) * -1,
        anchors: mapAnchors(sh.anchors, (p) => ({ x: cx - (p.x - cx), y: p.y })),
      } as GarmentShape;
    }

    if (kind === "SCALE_110") {
      return {
        ...sh,
        w: baseW * 1.1,
        h: baseH * 1.1,
        anchors: mapAnchors(sh.anchors, (p) => ({
          x: cx + (p.x - cx) * 1.1,
          y: cy + (p.y - cy) * 1.1,
        })),
      };
    }

    if (kind === "SHEAR") {
      return {
        ...sh,
        anchors: mapAnchors(sh.anchors, (p) => ({
          x: p.x + (p.y - cy) * 0.2,
          y: p.y,
        })),
      };
    }

    if (kind === "TRANSFORM_EACH") {
      const rad = (8 * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      return {
        ...sh,
        rotation: (typeof anySh.rotation === "number" ? anySh.rotation : 0) + 8,
        w: baseW * 1.05,
        h: baseH * 1.05,
        anchors: mapAnchors(sh.anchors, (p) => {
          const dx = (p.x - cx) * 1.05;
          const dy = (p.y - cy) * 1.05;
          return {
            x: cx + dx * cos - dy * sin,
            y: cy + dx * sin + dy * cos,
          };
        }),
      } as GarmentShape;
    }

    return sh;
  });
}

function averageAnchorsOnShapes(
  targetIds: string[],
  shapes: GarmentShape[],
  axis: "HORIZONTAL" | "VERTICAL" | "BOTH"
): GarmentShape[] {
  const idSet = new Set(targetIds);
  const selected = shapes.filter((s) => idSet.has(s.id));
  const coords = selected.flatMap((s) => (s.anchors ?? []).map(getAnchorXY));
  if (coords.length === 0) return shapes;

  const avgX = coords.reduce((acc, p) => acc + p.x, 0) / coords.length;
  const avgY = coords.reduce((acc, p) => acc + p.y, 0) / coords.length;

  return shapes.map((sh) => {
    if (!idSet.has(sh.id) || !sh.anchors?.length) return sh;
    return {
      ...sh,
      anchors: sh.anchors.map((a) => {
        const cur = getAnchorXY(a);
        return {
          ...a,
          x: axis === "HORIZONTAL" || axis === "BOTH" ? avgX : cur.x,
          y: axis === "VERTICAL" || axis === "BOTH" ? avgY : cur.y,
        } as AnchorNode;
      }),
    };
  });
}

function convertAnchorModeOnShapes(
  targetIds: string[],
  shapes: GarmentShape[],
  mode: "CORNER" | "SMOOTH"
): GarmentShape[] {
  const idSet = new Set(targetIds);
  return shapes.map((sh) => {
    if (!idSet.has(sh.id)) return sh;
    return {
      ...sh,
      closed: mode === "SMOOTH" ? true : sh.closed,
      anchors: sh.anchors?.map(
        (a) =>
          ({
            ...a,
            cornerMode: mode === "CORNER" ? "corner" : "smooth",
            inHandle: mode === "CORNER" ? null : (a as unknown as Record<string, unknown>).inHandle ?? null,
            outHandle: mode === "CORNER" ? null : (a as unknown as Record<string, unknown>).outHandle ?? null,
          }) as AnchorNode
      ),
    };
  });
}

function makeClippingMaskOnShapes(
  targetIds: string[],
  shapes: GarmentShape[]
): GarmentShape[] {
  if (targetIds.length < 2) return shapes;
  const maskGroupId = `clip-${Date.now()}`;
  const idSet = new Set(targetIds);
  const clipperId = targetIds[targetIds.length - 1];
  return shapes.map((sh) => {
    if (!idSet.has(sh.id)) return sh;
    const isClipper = sh.id === clipperId;
    return {
      ...sh,
      groupId: maskGroupId,
      opacity: isClipper ? Math.min(sh.opacity ?? 1, 0.35) : sh.opacity,
    };
  });
}

function releaseClippingMaskOnShapes(
  targetIds: string[],
  shapes: GarmentShape[]
): GarmentShape[] {
  const selectedGroups = new Set(
    shapes
      .filter((s) => targetIds.includes(s.id) && s.groupId?.startsWith("clip-"))
      .map((s) => s.groupId as string)
  );
  const idSet = new Set(targetIds);
  return shapes.map((sh) => {
    const inClipGroup = sh.groupId ? selectedGroups.has(sh.groupId) : false;
    if (!idSet.has(sh.id) && !inClipGroup) return sh;
    return {
      ...sh,
      groupId: sh.groupId?.startsWith("clip-") ? undefined : sh.groupId,
      opacity: sh.opacity !== undefined && sh.opacity < 0.4 ? 1 : sh.opacity,
    };
  });
}

function makeCompoundPathOnShapes(
  targetIds: string[],
  shapes: GarmentShape[]
): GarmentShape[] {
  if (targetIds.length < 2) return shapes;
  const compoundId = `compound-${Date.now()}`;
  const idSet = new Set(targetIds);
  const leadId = targetIds[0];
  return shapes.map((sh, idx) => {
    if (!idSet.has(sh.id)) return sh;
    const isInnerCutout = sh.id !== leadId || idx % 2 === 1;
    return {
      ...sh,
      groupId: compoundId,
      closed: true,
      fill: isInnerCutout ? "transparent" : sh.fill,
    };
  });
}

function releaseCompoundPathOnShapes(
  targetIds: string[],
  shapes: GarmentShape[]
): GarmentShape[] {
  const selectedCompounds = new Set(
    shapes
      .filter(
        (s) => targetIds.includes(s.id) && s.groupId?.startsWith("compound-")
      )
      .map((s) => s.groupId as string)
  );
  const idSet = new Set(targetIds);
  return shapes.map((sh) => {
    const inCompound = sh.groupId ? selectedCompounds.has(sh.groupId) : false;
    if (!idSet.has(sh.id) && !inCompound) return sh;
    return {
      ...sh,
      groupId: sh.groupId?.startsWith("compound-") ? undefined : sh.groupId,
      fill: sh.fill === "transparent" ? "#dbeafe" : sh.fill,
    };
  });
}

function rulerUnitActionToLabel(action: ContextMenuActionId): {
  unitId: RulerUnitId;
  label: string;
} | null {
  switch (action) {
    case "RULER_UNIT_PIXELS":
      return { unitId: "PIXELS", label: "Pixels" };
    case "RULER_UNIT_POINTS":
      return { unitId: "POINTS", label: "Points" };
    case "RULER_UNIT_PICAS":
      return { unitId: "PICAS", label: "Picas" };
    case "RULER_UNIT_INCHES":
      return { unitId: "INCHES", label: "Inches" };
    case "RULER_UNIT_FEET":
      return { unitId: "FEET", label: "Feet" };
    case "RULER_UNIT_FEET_AND_INCHES":
      return { unitId: "FEET_AND_INCHES", label: "Feet & Inches" };
    case "RULER_UNIT_YARDS":
      return { unitId: "YARDS", label: "Yards" };
    case "RULER_UNIT_MILLIMETERS":
      return { unitId: "MILLIMETERS", label: "Millimeters" };
    case "RULER_UNIT_CENTIMETERS":
      return { unitId: "CENTIMETERS", label: "Centimeters" };
    case "RULER_UNIT_METERS":
      return { unitId: "METERS", label: "Meters" };
    default:
      return null;
  }
}

export function executeStudioContextMenuAction(
  action: ContextMenuActionId,
  deps: ExecuteContextMenuDeps
) {
  const {
    shapes,
    selectedIds,
    previousSelectionIds,
    selectedShape,
    menuShape,
    activeArtboard,
    styleGraph,
    seamAllowanceCmById,
    isolatedId,
    lastTransformAction,
    setShapes,
    setSelectedIds,
    updateSelection,
    setIsolatedId,
    setZoomPct,
    setShowRulers,
    setShowGuides,
    setGuidesLocked,
    setShowGrid,
    setSmartGuidesEnabled,
    setLastTransformAction,
    setLastStampedBlock,
    recordUndoableState,
    handleUndo,
    handleRedo,
    handleSelectInverse,
    handleSelectSame,
    handleArrangeSelected,
    handleGroupSelected,
    handleUngroupSelected,
    handleDuplicateSelected,
    handleDeleteSelected,
    handlePathOp,
    handleRefineSelectedSoftCopy,
    handleExportSvg,
  } = deps;

  const targetIds = getContextTargetIds(selectedIds, menuShape, shapes);
  const effectiveShape = menuShape ?? selectedShape;

  const rulerUnitMeta = rulerUnitActionToLabel(action);
  if (rulerUnitMeta) {
    setLastStampedBlock(`Ruler unit: ${rulerUnitMeta.label}`);
    return;
  }

  switch (action) {
    case "UNDO":
      handleUndo();
      return;
    case "REDO":
      handleRedo();
      return;
    case "RULER_SCOPE_ARTBOARD":
      setLastStampedBlock("Ruler scope: Artboard Rulers");
      return;
    case "RULER_SCOPE_GLOBAL":
      setLastStampedBlock("Ruler scope: Global Rulers");
      return;
    case "TOGGLE_RULERS":
      setShowRulers((v) => !v);
      return;
    case "TOGGLE_GUIDES":
      setShowGuides((v) => !v);
      return;
    case "TOGGLE_LOCK_GUIDES":
      setGuidesLocked((v) => !v);
      return;
    case "MAKE_GUIDES": {
      if (targetIds.length === 0) return;
      const idSet = new Set(targetIds);
      const nextShapes = shapes.map((sh) =>
        idSet.has(sh.id) ? { ...sh, locked: true, dashArray: "4 4" } : sh
      );
      setShapes(nextShapes);
      recordUndoableState(nextShapes, selectedIds, seamAllowanceCmById, styleGraph);
      setLastStampedBlock("Converted selection to guides");
      return;
    }
    case "RELEASE_GUIDES": {
      const idSet = new Set(targetIds);
      const nextShapes = shapes.map((sh) =>
        idSet.has(sh.id) || sh.dashArray === "4 4"
          ? { ...sh, locked: false, dashArray: undefined }
          : sh
      );
      setShapes(nextShapes);
      recordUndoableState(nextShapes, selectedIds, seamAllowanceCmById, styleGraph);
      setLastStampedBlock("Released guides to vector paths");
      return;
    }
    case "CLEAR_GUIDES": {
      const nextShapes = shapes.filter((sh) => sh.dashArray !== "4 4");
      setShapes(nextShapes);
      recordUndoableState(nextShapes, selectedIds, seamAllowanceCmById, styleGraph);
      setLastStampedBlock("Cleared guides");
      return;
    }
    case "TOGGLE_GRID":
      setShowGrid((v) => !v);
      return;
    case "TOGGLE_SMART_GUIDES":
      setSmartGuidesEnabled((v) => !v);
      return;
    case "ZOOM_IN":
      setZoomPct((z) => Math.min(400, z + 15));
      return;
    case "ZOOM_OUT":
      setZoomPct((z) => Math.max(25, z - 15));
      return;
    case "ZOOM_100":
      setZoomPct(100);
      return;
    case "SELECT_ALL":
      updateSelection(shapes.map((s) => s.id));
      return;
    case "SELECT_ALL_ON_ARTBOARD": {
      const ids = shapes
        .filter((s) => s.artboardId === activeArtboard.id)
        .map((s) => s.id);
      updateSelection(ids);
      return;
    }
    case "DESELECT_ALL":
      updateSelection([]);
      return;
    case "RESELECT":
      if (previousSelectionIds.length > 0) {
        updateSelection(previousSelectionIds);
      }
      return;
    case "SELECT_INVERSE":
      handleSelectInverse();
      return;
    case "SELECT_SAME_FILL":
      handleSelectSame("FILL");
      return;
    case "SELECT_SAME_STROKE":
      handleSelectSame("STROKE");
      return;
    case "SELECT_SAME_FILL_STROKE":
    case "SELECT_SAME_OPACITY":
    case "SELECT_SAME_STROKE_WIDTH":
    case "SELECT_SAME_APPEARANCE":
    case "SELECT_SAME_APPEARANCE_ATTR":
    case "SELECT_SAME_BLENDING":
    case "SELECT_SAME_STYLE":
    case "SELECT_SAME_SYMBOL":
      handleSelectSame("STITCH_DASH");
      return;
    case "SELECT_OBJ_SAME_LAYER": {
      if (!effectiveShape) return;
      const ids = shapes
        .filter((s) => s.artboardId === effectiveShape.artboardId)
        .map((s) => s.id);
      updateSelection(ids);
      return;
    }
    case "SELECT_OBJ_TEXT": {
      const ids = shapes
        .filter((s) => s.kind === "text")
        .map((s) => s.id);
      updateSelection(ids);
      return;
    }
    case "SELECT_OBJ_DIRECTION_HANDLES":
    case "SELECT_OBJ_BRISTLE_STROKES":
    case "SELECT_OBJ_BRUSH_STROKES":
    case "SELECT_OBJ_CLIPPING_MASKS":
    case "SELECT_OBJ_STRAY_POINTS":
      updateSelection(targetIds);
      setLastStampedBlock(`Selected matching objects (${targetIds.length})`);
      return;
    case "TRANSFORM_AGAIN": {
      if (!lastTransformAction || targetIds.length === 0) return;
      const nextShapes = applyTransformKind(
        lastTransformAction,
        targetIds,
        shapes
      );
      setShapes(nextShapes);
      recordUndoableState(nextShapes, targetIds, seamAllowanceCmById, styleGraph);
      setLastStampedBlock("Transform Again");
      return;
    }
    case "TRANSFORM_MOVE":
    case "TRANSFORM_ROTATE_15":
    case "TRANSFORM_REFLECT_H":
    case "TRANSFORM_REFLECT_V":
    case "TRANSFORM_SCALE_110":
    case "TRANSFORM_SHEAR":
    case "TRANSFORM_EACH": {
      if (targetIds.length === 0) return;
      const opKind = action.replace("TRANSFORM_", "") as TransformOpKind;
      const nextShapes = applyTransformKind(opKind, targetIds, shapes);
      setShapes(nextShapes);
      setLastTransformAction(opKind);
      recordUndoableState(nextShapes, targetIds, seamAllowanceCmById, styleGraph);
      setLastStampedBlock(`Transform: ${opKind}`);
      return;
    }
    case "RESET_BOUNDING_BOX":
      setLastTransformAction(null);
      setLastStampedBlock("Reset bounding box");
      return;
    case "ARRANGE_BRING_TO_FRONT":
      handleArrangeSelected("BRING_TO_FRONT", effectiveShape);
      return;
    case "ARRANGE_BRING_FORWARD":
      handleArrangeSelected("BRING_FORWARD", effectiveShape);
      return;
    case "ARRANGE_SEND_BACKWARD":
      handleArrangeSelected("SEND_BACKWARD", effectiveShape);
      return;
    case "ARRANGE_SEND_TO_BACK":
      handleArrangeSelected("SEND_TO_BACK", effectiveShape);
      return;
    case "ARRANGE_SEND_TO_CURRENT_LAYER": {
      if (targetIds.length === 0) return;
      const idSet = new Set(targetIds);
      const nextShapes = shapes.map((sh) =>
        idSet.has(sh.id) ? { ...sh, artboardId: activeArtboard.id } : sh
      );
      setShapes(nextShapes);
      recordUndoableState(nextShapes, targetIds, seamAllowanceCmById, styleGraph);
      setLastStampedBlock("Sent to active artboard layer");
      return;
    }
    case "GROUP_SELECTED":
      handleGroupSelected(effectiveShape);
      return;
    case "UNGROUP_SELECTED":
      handleUngroupSelected(effectiveShape);
      return;
    case "ISOLATE_SELECTED":
      if (effectiveShape) {
        setIsolatedId(effectiveShape.id);
        setLastStampedBlock(`Isolated: ${effectiveShape.name}`);
      }
      return;
    case "EXIT_ISOLATION":
      setIsolatedId(null);
      setLastStampedBlock("Exited isolation mode");
      return;
    case "TOGGLE_LOCK_SELECTED": {
      if (targetIds.length === 0) return;
      const idSet = new Set(targetIds);
      const anyLocked = shapes.some((s) => idSet.has(s.id) && s.locked);
      const nextShapes = shapes.map((sh) =>
        idSet.has(sh.id) ? { ...sh, locked: !anyLocked } : sh
      );
      setShapes(nextShapes);
      recordUndoableState(
        nextShapes,
        anyLocked ? targetIds : [],
        seamAllowanceCmById,
        styleGraph
      );
      if (!anyLocked) setSelectedIds([]);
      setLastStampedBlock(anyLocked ? "Unlocked selection" : "Locked selection");
      return;
    }
    case "HIDE_SELECTED": {
      if (targetIds.length === 0) return;
      const idSet = new Set(targetIds);
      const nextShapes = shapes.map((sh) =>
        idSet.has(sh.id) ? { ...sh, visible: false } : sh
      );
      setShapes(nextShapes);
      setSelectedIds([]);
      recordUndoableState(nextShapes, [], seamAllowanceCmById, styleGraph);
      setLastStampedBlock("Hidden selection");
      return;
    }
    case "MAKE_CLIPPING_MASK": {
      if (targetIds.length < 2) return;
      const nextShapes = makeClippingMaskOnShapes(targetIds, shapes);
      setShapes(nextShapes);
      recordUndoableState(nextShapes, targetIds, seamAllowanceCmById, styleGraph);
      setLastStampedBlock("Created clipping mask");
      return;
    }
    case "RELEASE_CLIPPING_MASK": {
      if (targetIds.length === 0) return;
      const nextShapes = releaseClippingMaskOnShapes(targetIds, shapes);
      setShapes(nextShapes);
      recordUndoableState(nextShapes, targetIds, seamAllowanceCmById, styleGraph);
      setLastStampedBlock("Released clipping mask");
      return;
    }
    case "MAKE_COMPOUND_PATH": {
      if (targetIds.length < 2) return;
      const nextShapes = makeCompoundPathOnShapes(targetIds, shapes);
      setShapes(nextShapes);
      recordUndoableState(nextShapes, targetIds, seamAllowanceCmById, styleGraph);
      setLastStampedBlock("Created compound path cutout");
      return;
    }
    case "RELEASE_COMPOUND_PATH": {
      if (targetIds.length === 0) return;
      const nextShapes = releaseCompoundPathOnShapes(targetIds, shapes);
      setShapes(nextShapes);
      recordUndoableState(nextShapes, targetIds, seamAllowanceCmById, styleGraph);
      setLastStampedBlock("Released compound path");
      return;
    }
    case "JOIN":
      handlePathOp("JOIN", effectiveShape?.id);
      return;
    case "AVERAGE_HORIZONTAL": {
      if (targetIds.length === 0) return;
      const nextShapes = averageAnchorsOnShapes(targetIds, shapes, "HORIZONTAL");
      setShapes(nextShapes);
      recordUndoableState(nextShapes, targetIds, seamAllowanceCmById, styleGraph);
      setLastStampedBlock("Averaged anchors horizontally");
      return;
    }
    case "AVERAGE_VERTICAL": {
      if (targetIds.length === 0) return;
      const nextShapes = averageAnchorsOnShapes(targetIds, shapes, "VERTICAL");
      setShapes(nextShapes);
      recordUndoableState(nextShapes, targetIds, seamAllowanceCmById, styleGraph);
      setLastStampedBlock("Averaged anchors vertically");
      return;
    }
    case "AVERAGE_BOTH": {
      if (targetIds.length === 0) return;
      const nextShapes = averageAnchorsOnShapes(targetIds, shapes, "BOTH");
      setShapes(nextShapes);
      recordUndoableState(nextShapes, targetIds, seamAllowanceCmById, styleGraph);
      setLastStampedBlock("Averaged anchors on both axes");
      return;
    }
    case "CONVERT_ANCHOR_CORNER": {
      if (targetIds.length === 0) return;
      const nextShapes = convertAnchorModeOnShapes(targetIds, shapes, "CORNER");
      setShapes(nextShapes);
      recordUndoableState(nextShapes, targetIds, seamAllowanceCmById, styleGraph);
      setLastStampedBlock("Converted anchors to Corner");
      return;
    }
    case "CONVERT_ANCHOR_SMOOTH": {
      if (targetIds.length === 0) return;
      const nextShapes = convertAnchorModeOnShapes(targetIds, shapes, "SMOOTH");
      setShapes(nextShapes);
      recordUndoableState(nextShapes, targetIds, seamAllowanceCmById, styleGraph);
      setLastStampedBlock("Converted anchors to Smooth");
      return;
    }
    case "SIMPLIFY_PATH":
    case "SMOOTH_PATH":
      handlePathOp("SIMPLIFY", effectiveShape?.id);
      return;
    case "REFINE_SOFT_COPY":
      handleRefineSelectedSoftCopy();
      return;
    case "DUPLICATE_SELECTED":
      handleDuplicateSelected(effectiveShape);
      return;
    case "EXPORT_SELECTION":
      handleExportSvg();
      return;
    case "DELETE_SELECTED":
      handleDeleteSelected(effectiveShape);
      return;
  }
}
