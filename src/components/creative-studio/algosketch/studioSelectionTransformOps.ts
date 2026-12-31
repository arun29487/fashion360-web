import {
  applyNumericTransform,
  applyRoundCorners,
  applyWarpPreset,
  createApparelPatternMark,
  FlipAxis,
  flipShapeAcrossAxis,
  PatternMarkKind,
  WarpPreset,
} from "./apparelCadMarks";
import {
  cloneShapesForClipboard,
  cutSelectedShapes,
  findAndReplaceAcrossStudio,
  pasteClipboardShapes,
  PastePlacementMode,
  SavedSelectionSet,
  SelectSameAttribute,
  selectInverseOnArtboard,
  selectSameAttributeOnArtboard,
} from "./clipboardAndSelectionOps";
import { getContextTargetIds } from "./contextMenuExecutor";
import {
  ArrangeDirection,
  arrangeShapesOrder,
  expandSelectionWithGroups,
  groupSelectedShapes,
  ungroupSelectedShapes,
} from "./groupLayerOps";
import { GarmentShape, Point2D, SketchArtboard, StyleGraph } from "./sketchTypes";
import { convertTextShapeToOutlines } from "./typographyAndBrandOps";

export interface StudioSelectionTransformDeps {
  shapes: GarmentShape[];
  selectedIds: string[];
  selectedShape: GarmentShape | null;
  clipboardShapes: GarmentShape[];
  savedSelections: SavedSelectionSet[];
  findText: string;
  replaceText: string;
  angleInputDeg: number;
  cornerRadiusInputPx: number;
  activeArtboard: SketchArtboard;
  styleGraph: StyleGraph;
  seamAllowanceCmById: Record<string, number>;
  isolatedId: string | null;
  cursorPt: Point2D | null;
  isLightTheme: boolean;
  setShapes: React.Dispatch<React.SetStateAction<GarmentShape[]>>;
  setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  updateSelection: (nextIds: string[]) => void;
  setIsolatedId: React.Dispatch<React.SetStateAction<string | null>>;
  setStyleGraph: React.Dispatch<React.SetStateAction<StyleGraph>>;
  setClipboardShapes: React.Dispatch<React.SetStateAction<GarmentShape[]>>;
  setSavedSelections: React.Dispatch<React.SetStateAction<SavedSelectionSet[]>>;
  setLastStampedBlock: (msg: string) => void;
  recordUndoableState: (
    nextShapes: GarmentShape[],
    nextSelectedIds: string[],
    nextSeams: Record<string, number>,
    nextGraph: StyleGraph
  ) => void;
}

export function copyStudioSelected(deps: StudioSelectionTransformDeps): void {
  if (deps.selectedIds.length === 0) return;
  const copied = cloneShapesForClipboard(deps.shapes, deps.selectedIds);
  deps.setClipboardShapes(copied);
  deps.setLastStampedBlock(`Copied ${copied.length} piece(s)`);
}

export function cutStudioSelected(deps: StudioSelectionTransformDeps): void {
  if (deps.selectedIds.length === 0) return;
  const { clipboard, nextShapes } = cutSelectedShapes(
    deps.shapes,
    deps.selectedIds
  );
  deps.setClipboardShapes(clipboard);
  deps.setShapes(nextShapes);
  deps.setSelectedIds([]);
  deps.recordUndoableState(nextShapes, [], deps.seamAllowanceCmById, deps.styleGraph);
  deps.setLastStampedBlock(`Cut ${clipboard.length} piece(s)`);
}

export function pasteStudioClipboard(
  mode: PastePlacementMode = "OFFSET",
  deps: StudioSelectionTransformDeps
): void {
  if (deps.clipboardShapes.length === 0) return;
  const { nextShapes, pastedIds } = pasteClipboardShapes({
    shapes: deps.shapes,
    clipboard: deps.clipboardShapes,
    activeArtboardId: deps.activeArtboard.id,
    allArtboards: deps.styleGraph.artboards,
    mode,
  });
  deps.setShapes(nextShapes);
  deps.setSelectedIds(pastedIds);
  deps.recordUndoableState(
    nextShapes,
    pastedIds,
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
  deps.setLastStampedBlock(
    `Pasted ${pastedIds.length} piece(s) (${mode.toLowerCase()})`
  );
}

export function duplicateStudioSelected(
  overrideShape: GarmentShape | null | undefined,
  deps: StudioSelectionTransformDeps
): void {
  const targetIds = getContextTargetIds(deps.selectedIds, overrideShape ?? null);
  if (targetIds.length === 0) return;
  const cloned = cloneShapesForClipboard(deps.shapes, targetIds);
  deps.setClipboardShapes(cloned);
  const { nextShapes, pastedIds } = pasteClipboardShapes({
    shapes: deps.shapes,
    clipboard: cloned,
    activeArtboardId: deps.activeArtboard.id,
    allArtboards: deps.styleGraph.artboards,
    mode: "OFFSET",
  });
  deps.setShapes(nextShapes);
  deps.setSelectedIds(pastedIds);
  deps.recordUndoableState(
    nextShapes,
    pastedIds,
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
  deps.setLastStampedBlock(`Duplicated ${pastedIds.length} piece(s)`);
}

export function selectStudioInverse(deps: StudioSelectionTransformDeps): void {
  const inv = selectInverseOnArtboard(
    deps.shapes,
    deps.activeArtboard.id,
    deps.selectedIds
  );
  deps.updateSelection(inv);
  deps.setLastStampedBlock(`Inverse selected ${inv.length} piece(s)`);
}

export function selectStudioSame(
  attr: SelectSameAttribute,
  deps: StudioSelectionTransformDeps
): void {
  if (!deps.selectedShape) return;
  const matches = selectSameAttributeOnArtboard(
    deps.shapes,
    deps.activeArtboard.id,
    deps.selectedShape,
    attr
  );
  deps.updateSelection(matches);
  deps.setLastStampedBlock(`Select Same (${attr}): ${matches.length} piece(s)`);
}

export function saveStudioCurrentSelection(
  deps: StudioSelectionTransformDeps
): void {
  if (deps.selectedIds.length === 0) return;
  const entry: SavedSelectionSet = {
    id: `sel-${Date.now()}`,
    label: `Set ${deps.savedSelections.length + 1} (${deps.selectedIds.length})`,
    artboardId: deps.activeArtboard.id,
    shapeIds: [...deps.selectedIds],
  };
  deps.setSavedSelections((prev) => [entry, ...prev].slice(0, 8));
  deps.setLastStampedBlock(`Saved ${entry.label}`);
}

export function applyStudioFindReplace(deps: StudioSelectionTransformDeps): void {
  const res = findAndReplaceAcrossStudio({
    shapes: deps.shapes,
    pomTable: deps.styleGraph.pomTable,
    findQuery: deps.findText,
    replaceWith: deps.replaceText,
  });
  if (res.replacedCount === 0) {
    deps.setLastStampedBlock(`No matches for "${deps.findText}"`);
    return;
  }
  const nextGraph: StyleGraph = {
    ...deps.styleGraph,
    pomTable: res.nextPomTable,
  };
  deps.setShapes(res.nextShapes);
  deps.setStyleGraph(nextGraph);
  deps.recordUndoableState(
    res.nextShapes,
    deps.selectedIds,
    deps.seamAllowanceCmById,
    nextGraph
  );
  deps.setLastStampedBlock(`Replaced ${res.replacedCount} occurrence(s)`);
}

export function flipStudioSelected(
  axis: FlipAxis,
  deps: StudioSelectionTransformDeps
): void {
  if (deps.selectedIds.length === 0) return;
  const targetSet = new Set(deps.selectedIds);
  const nextShapes = deps.shapes.map((sh) =>
    targetSet.has(sh.id) ? flipShapeAcrossAxis(sh, axis) : sh
  );
  deps.setShapes(nextShapes);
  deps.recordUndoableState(
    nextShapes,
    deps.selectedIds,
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
  deps.setLastStampedBlock(
    `Flipped ${axis === "HORIZONTAL" ? "Horizontal" : "Vertical"}`
  );
}

export function applyStudioRotationDeg(deps: StudioSelectionTransformDeps): void {
  if (deps.selectedIds.length === 0) return;
  const targetSet = new Set(deps.selectedIds);
  const nextShapes = deps.shapes.map((sh) =>
    targetSet.has(sh.id)
      ? applyNumericTransform(sh, { rotationDeg: deps.angleInputDeg })
      : sh
  );
  deps.setShapes(nextShapes);
  deps.recordUndoableState(
    nextShapes,
    deps.selectedIds,
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
  deps.setLastStampedBlock(`Rotated to ${deps.angleInputDeg}°`);
}

export function applyStudioCornerRadius(
  deps: StudioSelectionTransformDeps
): void {
  if (deps.selectedIds.length === 0) return;
  const targetSet = new Set(deps.selectedIds);
  const nextShapes = deps.shapes.map((sh) =>
    targetSet.has(sh.id)
      ? applyRoundCorners(sh, deps.cornerRadiusInputPx)
      : sh
  );
  deps.setShapes(nextShapes);
  deps.recordUndoableState(
    nextShapes,
    deps.selectedIds,
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
  deps.setLastStampedBlock(`Corner radius ${deps.cornerRadiusInputPx}px`);
}

export function applyStudioWarp(
  preset: WarpPreset,
  deps: StudioSelectionTransformDeps
): void {
  if (deps.selectedIds.length === 0) return;
  const targetSet = new Set(deps.selectedIds);
  const nextShapes = deps.shapes.map((sh) =>
    targetSet.has(sh.id) ? applyWarpPreset(sh, preset, 18) : sh
  );
  deps.setShapes(nextShapes);
  deps.recordUndoableState(
    nextShapes,
    deps.selectedIds,
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
  deps.setLastStampedBlock(
    `Warp: ${preset.toLowerCase().replaceAll("_", " ")}`
  );
}

export function insertStudioPatternMark(
  kind: PatternMarkKind,
  deps: StudioSelectionTransformDeps
): void {
  const anchorX = deps.cursorPt?.x ?? Math.round(deps.activeArtboard.width / 2);
  const anchorY = deps.cursorPt?.y ?? Math.round(deps.activeArtboard.height / 2);
  const mark = createApparelPatternMark({
    kind,
    artboardId: deps.activeArtboard.id,
    x: anchorX,
    y: anchorY,
    strokeHex: deps.isLightTheme ? "#1d211e" : "#e2e8f0",
  });
  const nextShapes = [...deps.shapes, mark];
  deps.setShapes(nextShapes);
  deps.updateSelection([mark.id]);
  deps.recordUndoableState(
    nextShapes,
    [mark.id],
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
  deps.setLastStampedBlock(`Added ${mark.name}`);
}

export function groupStudioSelected(
  overrideShape: GarmentShape | null | undefined,
  deps: StudioSelectionTransformDeps
): void {
  const targetIds = getContextTargetIds(deps.selectedIds, overrideShape ?? null);
  const res = groupSelectedShapes(deps.shapes, targetIds);
  if (!res.groupId) return;
  deps.setShapes(res.nextShapes);
  deps.recordUndoableState(
    res.nextShapes,
    targetIds,
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
  deps.setLastStampedBlock(`Grouped ${targetIds.length} pieces`);
}

export function ungroupStudioSelected(
  overrideShape: GarmentShape | null | undefined,
  deps: StudioSelectionTransformDeps
): void {
  const targetIds = getContextTargetIds(deps.selectedIds, overrideShape ?? null);
  const res = ungroupSelectedShapes(deps.shapes, targetIds);
  if (res.ungroupedIds.length === 0) return;
  deps.setShapes(res.nextShapes);
  deps.recordUndoableState(
    res.nextShapes,
    targetIds,
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
  deps.setLastStampedBlock(`Ungrouped ${res.ungroupedIds.length} piece(s)`);
}

export function arrangeStudioSelected(
  direction: ArrangeDirection,
  overrideShape: GarmentShape | null | undefined,
  deps: StudioSelectionTransformDeps
): void {
  const targetIds = getContextTargetIds(deps.selectedIds, overrideShape ?? null);
  const nextShapes = arrangeShapesOrder(deps.shapes, targetIds, direction);
  if (nextShapes === deps.shapes) return;
  deps.setShapes(nextShapes);
  deps.recordUndoableState(
    nextShapes,
    targetIds,
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
  deps.setLastStampedBlock(
    `Arranged: ${direction.toLowerCase().replaceAll("_", " ")}`
  );
}

export function convertStudioTextToOutlines(
  deps: StudioSelectionTransformDeps
): void {
  if (!deps.selectedShape) return;
  const outlined = convertTextShapeToOutlines(deps.selectedShape);
  const nextShapes = [...deps.shapes, outlined];
  deps.setShapes(nextShapes);
  deps.updateSelection([outlined.id]);
  deps.recordUndoableState(
    nextShapes,
    [outlined.id],
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
  deps.setLastStampedBlock(`Converted "${deps.selectedShape.name}" to outlines`);
}

export function nudgeStudioSelected(
  dx: number,
  dy: number,
  deps: StudioSelectionTransformDeps
): void {
  if (deps.selectedIds.length === 0) return;
  const effectiveIds = expandSelectionWithGroups(deps.shapes, deps.selectedIds);
  const movingSet = new Set(effectiveIds);
  const nextShapes = deps.shapes.map((sh) =>
    movingSet.has(sh.id) && !sh.locked
      ? { ...sh, x: (sh.x ?? 0) + dx, y: (sh.y ?? 0) + dy }
      : sh
  );
  deps.setShapes(nextShapes);
  deps.recordUndoableState(
    nextShapes,
    deps.selectedIds,
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
  deps.setLastStampedBlock(
    `Nudged (${dx > 0 ? `+${dx}` : dx}, ${dy > 0 ? `+${dy}` : dy}) px`
  );
}

export function deleteStudioSelected(
  overrideShape: GarmentShape | null | undefined,
  deps: StudioSelectionTransformDeps
): void {
  const targetIds = getContextTargetIds(deps.selectedIds, overrideShape ?? null);
  if (targetIds.length === 0) return;
  const targetSet = new Set(targetIds);
  const removedCount = targetIds.length;
  const nextShapes = deps.shapes.filter((s) => !targetSet.has(s.id));
  deps.setShapes(nextShapes);
  if (deps.isolatedId && targetSet.has(deps.isolatedId)) {
    deps.setIsolatedId(null);
  }
  deps.setSelectedIds((prev) => prev.filter((id) => !targetSet.has(id)));
  deps.recordUndoableState(nextShapes, [], deps.seamAllowanceCmById, deps.styleGraph);
  deps.setLastStampedBlock(`Deleted ${removedCount} selected object(s)`);
}
