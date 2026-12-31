import type { BomLineItem } from "./sketchTypes";
import {
  applyVisualStyleToIds,
  extractVisualStyle,
  findMagicWandMatches,
} from "./batchColorStitchOps";
import {
  buildPresetSheetForCatalogItem,
  deriveBackMeasurements,
  displayUnitToCm,
  generateFrontAndBackBlocks,
  MeasurementUnit,
  SILHOUETTE_CATALOG,
  SilhouetteCatalogItem,
  UserMeasurementSheet,
} from "./blockGenerator";
import { getContextTargetIds } from "./contextMenuExecutor";
import { expandSelectionWithGroups } from "./groupLayerOps";
import {
  FabricPatternKind,
  inferFabricPatternKind,
  resolveStitchBrushDash,
} from "./patternFillAndBrushes";
import { executeInstantToolAction } from "./shellToolActions";
import {
  AnchorNode,
  BooleanOp,
  FabricSwatchSpec,
  GarmentShape,
  PomGradeRow,
  SketchArtboard,
  SketchToolId,
  StyleGraph,
} from "./sketchTypes";
import {
  AlignEdgeMode,
  alignSelectedShapes6Way,
  applyLiveCornerRadiusWidget,
  DistributeAxisMode,
  distributeSelectedShapes,
} from "./smartAlignAndShapeOps";
import { refineSoftCopyShape } from "./softCopyRefinementOps";
import {
  buildDynamicGradedSizes,
  syncSeamAllowanceToStyleGraph,
  syncToolActionToStyleGraph,
} from "./techPackSync";
import {
  applyBooleanOperation,
  joinTwoOpenPaths,
  offsetShapeGeometry,
  PathOperationKind,
  simplifyAnchorsList,
  splitShapeWithKnife,
} from "./vectorPathOps";

export interface StudioSavedBlockEntry {
  id: string;
  label: string;
  sheet: UserMeasurementSheet;
}

export interface StudioBlockPathDeps {
  shapes: GarmentShape[];
  selectedIds: string[];
  activeArtboard: SketchArtboard;
  styleGraph: StyleGraph;
  seamAllowanceCmById: Record<string, number>;
  isolatedId: string | null;
  activeTool: SketchToolId;
  draftSheet: UserMeasurementSheet;
  unit: MeasurementUnit;
  parsedSizeKeys: string[];
  gradeStepCm: number;
  setShapes: React.Dispatch<React.SetStateAction<GarmentShape[]>>;
  setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  setPreviousSelectionIds: React.Dispatch<React.SetStateAction<string[]>>;
  updateSelection: (nextIds: string[]) => void;
  setIsolatedId: React.Dispatch<React.SetStateAction<string | null>>;
  setActiveTool: (tool: SketchToolId) => void;
  setStyleGraph: React.Dispatch<React.SetStateAction<StyleGraph>>;
  setDraftSheet: React.Dispatch<React.SetStateAction<UserMeasurementSheet>>;
  setSilhouetteQuery: React.Dispatch<React.SetStateAction<string>>;
  setSavedBlocks: React.Dispatch<React.SetStateAction<StudioSavedBlockEntry[]>>;
  setContextMenu: (val: null) => void;
  setActivePatternKind: React.Dispatch<
    React.SetStateAction<FabricPatternKind>
  >;
  setSeamAllowanceCmById: React.Dispatch<
    React.SetStateAction<Record<string, number>>
  >;
  setSnapEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  setMirrorEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  setLastStampedBlock: (msg: string) => void;
  recordUndoableState: (
    nextShapes: GarmentShape[],
    nextSelectedIds: string[],
    nextSeams: Record<string, number>,
    nextGraph: StyleGraph
  ) => void;
}

export function applyStudioFrontAndBackBlock(
  sheet: UserMeasurementSheet,
  replaceBothBoards = true,
  deps: StudioBlockPathDeps
): void {
  const derived = deriveBackMeasurements(sheet);
  deps.setDraftSheet(derived);
  const built = generateFrontAndBackBlocks(derived, "ab-front", "ab-back");

  const kept = replaceBothBoards
    ? deps.shapes.filter(
        (s) => s.artboardId !== "ab-front" && s.artboardId !== "ab-back"
      )
    : deps.shapes;
  const nextShapes = [...kept, ...built.shapes];
  deps.setShapes(nextShapes);

  const activeBoardShapeIds = built.shapes
    .filter((s) => s.artboardId === deps.activeArtboard.id)
    .map((s) => s.id);
  deps.updateSelection(activeBoardShapeIds);
  deps.setIsolatedId(null);
  deps.setActiveTool("select");
  deps.setLastStampedBlock(`${derived.blockName} (Front + Auto Back)`);

  const regradedRows = built.pomRows.map((row) => ({
    ...row,
    gradedSizesCm: buildDynamicGradedSizes(deps.styleGraph, {
      baseSizeCm: row.baseSizeCm,
      sizeKeys: deps.parsedSizeKeys,
      stepCm: deps.gradeStepCm,
    }),
  }));
  const existingCodes = new Set(regradedRows.map((r) => r.pomCode));
  const nextGraph: StyleGraph = {
    ...deps.styleGraph,
    pomTable: [
      ...regradedRows,
      ...deps.styleGraph.pomTable.filter((r) => !existingCodes.has(r.pomCode)),
    ],
  };
  deps.setStyleGraph(nextGraph);
  deps.recordUndoableState(
    nextShapes,
    activeBoardShapeIds,
    deps.seamAllowanceCmById,
    nextGraph
  );
}

export function selectStudioCatalogSilhouette(
  item: SilhouetteCatalogItem,
  deps: StudioBlockPathDeps
): void {
  const preset = buildPresetSheetForCatalogItem(item);
  deps.setSilhouetteQuery(item.name);
  applyStudioFrontAndBackBlock(preset, true, deps);
}

export function handleStudioSearchInputChange(
  value: string,
  deps: StudioBlockPathDeps
): void {
  deps.setSilhouetteQuery(value);
  const exactMatch = SILHOUETTE_CATALOG.find(
    (s) => s.name.toLowerCase() === value.trim().toLowerCase()
  );
  if (exactMatch) {
    const preset = buildPresetSheetForCatalogItem(exactMatch);
    applyStudioFrontAndBackBlock(preset, true, deps);
  }
}

export function saveStudioCustomBlock(deps: StudioBlockPathDeps): void {
  const cleanName =
    deps.draftSheet.blockName.trim() || "Custom Measurement Block";
  const derived = deriveBackMeasurements({
    ...deps.draftSheet,
    blockName: cleanName,
  });
  const entry: StudioSavedBlockEntry = {
    id: `custom-blk-${Date.now()}`,
    label: cleanName,
    sheet: derived,
  };
  deps.setSavedBlocks((prev) => [entry, ...prev]);
  deps.setLastStampedBlock(`Saved: ${cleanName}`);
}

export function refineStudioSelectedSoftCopy(
  deps: StudioBlockPathDeps
): void {
  if (deps.selectedIds.length === 0) return;
  const targetSet = new Set(deps.selectedIds);
  const nextShapes = deps.shapes.map((sh) =>
    targetSet.has(sh.id)
      ? refineSoftCopyShape(sh, {
          smoothPasses: 2,
          maxAnchors: 32,
          symmetrizeHorizontal: true,
        })
      : sh
  );
  deps.setShapes(nextShapes);
  deps.recordUndoableState(
    nextShapes,
    deps.selectedIds,
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
  deps.setLastStampedBlock("Refined soft-copy vector anchors");
}

export function updateStudioMetricField(
  field: keyof UserMeasurementSheet,
  rawInputValue: number,
  deps: StudioBlockPathDeps
): void {
  const safeVal = Number.isNaN(rawInputValue) ? 0 : Math.max(0, rawInputValue);
  const nextCm = displayUnitToCm(safeVal, deps.unit);
  const updated = deriveBackMeasurements({
    ...deps.draftSheet,
    [field]: nextCm,
  });
  deps.setDraftSheet(updated);
  const built = generateFrontAndBackBlocks(updated, "ab-front", "ab-back");
  const nextShapes = [
    ...deps.shapes.filter(
      (s) => s.artboardId !== "ab-front" && s.artboardId !== "ab-back"
    ),
    ...built.shapes,
  ];
  deps.setShapes(nextShapes);
  deps.recordUndoableState(
    nextShapes,
    deps.selectedIds,
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
  deps.setLastStampedBlock(`${updated.blockName} (Front + Auto Back Updated)`);
}

export function clearStudioArtboard(deps: StudioBlockPathDeps): void {
  const nextShapes = deps.shapes.filter(
    (s) => s.artboardId !== deps.activeArtboard.id
  );
  deps.setShapes(nextShapes);
  deps.updateSelection([]);
  deps.setIsolatedId(null);
  deps.recordUndoableState(nextShapes, [], deps.seamAllowanceCmById, deps.styleGraph);
}

export function selectStudioShape(
  id: string | null,
  additive = false,
  deps: StudioBlockPathDeps
): void {
  deps.setContextMenu(null);
  if (!id) {
    deps.updateSelection([]);
    return;
  }

  if (deps.activeTool === "eyedropper") {
    const clicked = deps.shapes.find((s) => s.id === id);
    if (clicked) {
      const sampled = extractVisualStyle(clicked);
      const recipients =
        deps.selectedIds.length > 0 && !deps.selectedIds.includes(id)
          ? deps.selectedIds
          : [id];
      const nextShapes = applyVisualStyleToIds(
        deps.shapes,
        recipients,
        sampled
      );
      const nextSel = expandSelectionWithGroups(nextShapes, recipients);
      deps.setShapes(nextShapes);
      deps.updateSelection(nextSel);
      deps.setActiveTool("select");
      deps.recordUndoableState(
        nextShapes,
        nextSel,
        deps.seamAllowanceCmById,
        deps.styleGraph
      );
      deps.setLastStampedBlock(
        `Eyedropper applied (${sampled.fill}${
          sampled.dashArray ? ` • dash ${sampled.dashArray}` : ""
        }) to ${recipients.length} piece(s)`
      );
      return;
    }
  }

  if (deps.activeTool === "magic_wand_select") {
    const clicked = deps.shapes.find((s) => s.id === id);
    if (clicked) {
      const boardList = deps.shapes.filter(
        (s) => s.artboardId === deps.activeArtboard.id
      );
      const matches = findMagicWandMatches(boardList, clicked);
      const matchedIds = expandSelectionWithGroups(
        deps.shapes,
        matches.map((m) => m.id)
      );
      deps.updateSelection(matchedIds);
      deps.setLastStampedBlock(
        `Magic Wand selected ${matchedIds.length} matching piece(s)`
      );
      return;
    }
  }

  const groupMembers =
    deps.activeTool === "direct_select"
      ? [id]
      : expandSelectionWithGroups(deps.shapes, [id]);

  deps.setSelectedIds((prev) => {
    if (prev.length > 0) {
      deps.setPreviousSelectionIds(prev);
    }
    if (!additive) return groupMembers;
    const allPresent = groupMembers.every((gid) => prev.includes(gid));
    if (allPresent) {
      const dropSet = new Set(groupMembers);
      return prev.filter((item) => !dropSet.has(item));
    }
    return Array.from(new Set([...prev, ...groupMembers]));
  });
}

export function selectStudioMany(
  ids: string[],
  deps: StudioBlockPathDeps
): void {
  deps.updateSelection(
    deps.activeTool === "direct_select"
      ? ids
      : expandSelectionWithGroups(deps.shapes, ids)
  );
}

export function createStudioShape(
  newShape: GarmentShape,
  deps: StudioBlockPathDeps
): void {
  const nextShapes = [...deps.shapes, newShape];
  deps.setShapes(nextShapes);
  deps.updateSelection([newShape.id]);
  deps.setActiveTool("select");
  deps.recordUndoableState(
    nextShapes,
    [newShape.id],
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
}

export function moveStudioShape(
  id: string,
  dx: number,
  dy: number,
  deps: StudioBlockPathDeps
): void {
  const effectiveIds = expandSelectionWithGroups(
    deps.shapes,
    deps.selectedIds.includes(id) ? deps.selectedIds : [id]
  );
  const movingGroup = new Set(effectiveIds);
  deps.setShapes((prev) =>
    prev.map((sh) =>
      movingGroup.has(sh.id) && !sh.locked
        ? { ...sh, x: (sh.x ?? 0) + dx, y: (sh.y ?? 0) + dy }
        : sh
    )
  );
}

export function updateStudioAnchors(
  shapeId: string,
  anchors: AnchorNode[],
  deps: StudioBlockPathDeps
): void {
  const nextShapes = deps.shapes.map((sh) =>
    sh.id === shapeId ? { ...sh, anchors } : sh
  );
  deps.setShapes(nextShapes);
  deps.recordUndoableState(
    nextShapes,
    deps.selectedIds,
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
}

export function updateStudioShapeById(
  id: string,
  patch: Partial<GarmentShape>,
  deps: StudioBlockPathDeps
): void {
  const nextShapes = deps.shapes.map((sh) =>
    sh.id === id ? { ...sh, ...patch } : sh
  );
  deps.setShapes(nextShapes);
  deps.recordUndoableState(
    nextShapes,
    deps.selectedIds,
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
}

export function updateStudioSelectedPatch(
  patch: Partial<GarmentShape>,
  deps: StudioBlockPathDeps
): void {
  if (deps.selectedIds.length === 0) return;
  const nextShapes = deps.shapes.map((sh) =>
    deps.selectedIds.includes(sh.id) ? { ...sh, ...patch } : sh
  );
  deps.setShapes(nextShapes);
  deps.recordUndoableState(
    nextShapes,
    deps.selectedIds,
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
}

export function sampleStudioColor(
  color: string,
  deps: StudioBlockPathDeps
): void {
  updateStudioSelectedPatch({ fill: color }, deps);
  deps.setActiveTool("select");
}

export function applyStudioSwatch(
  swatch: FabricSwatchSpec,
  deps: StudioBlockPathDeps
): void {
  if (deps.selectedIds.length === 0) return;
  const inferredKind = inferFabricPatternKind(
    swatch.id,
    `${swatch.name} ${swatch.fabricQuality}`
  );
  deps.setActivePatternKind(inferredKind);
  const nextShapes = deps.shapes.map((sh) =>
    deps.selectedIds.includes(sh.id)
      ? {
          ...sh,
          fill: swatch.hex,
          swatchId: swatch.id,
          dashArray: resolveStitchBrushDash(sh.stitchPreset, sh.dashArray),
        }
      : sh
  );
  deps.setShapes(nextShapes);
  deps.recordUndoableState(
    nextShapes,
    deps.selectedIds,
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
}

export function addStudioPomRow(
  row: PomGradeRow,
  deps: StudioBlockPathDeps
): void {
  const nextGraph: StyleGraph = {
    ...deps.styleGraph,
    pomTable: [
      {
        ...row,
        gradedSizesCm:
          Object.keys(row.gradedSizesCm).length > 0
            ? row.gradedSizesCm
            : buildDynamicGradedSizes(deps.styleGraph, {
                baseSizeCm: row.baseSizeCm,
                sizeKeys: deps.parsedSizeKeys,
                stepCm: deps.gradeStepCm,
              }),
      },
      ...deps.styleGraph.pomTable.filter((r) => r.pomCode !== row.pomCode),
    ],
  };
  deps.setStyleGraph(nextGraph);
  deps.recordUndoableState(
    deps.shapes,
    deps.selectedIds,
    deps.seamAllowanceCmById,
    nextGraph
  );
}

export function executeStudioPathOp(
  op: PathOperationKind,
  targetShapeId: string | undefined,
  deps: StudioBlockPathDeps
): void {
  if (op === "KNIFE_SPLIT_H" || op === "KNIFE_SPLIT_V") {
    const targetId = targetShapeId ?? deps.selectedIds[0];
    const target = deps.shapes.find((s) => s.id === targetId);
    if (!target) return;
    const splitPair = splitShapeWithKnife(
      target,
      op === "KNIFE_SPLIT_H" ? "HORIZONTAL" : "VERTICAL"
    );
    if (!splitPair) return;
    const nextShapes = [
      ...deps.shapes.filter((s) => s.id !== target.id),
      ...splitPair,
    ];
    const nextIds = splitPair.map((p) => p.id);
    deps.setShapes(nextShapes);
    deps.updateSelection(nextIds);
    deps.recordUndoableState(
      nextShapes,
      nextIds,
      deps.seamAllowanceCmById,
      deps.styleGraph
    );
    deps.setLastStampedBlock(`Knife split ${target.name}`);
    return;
  }

  if (op === "OFFSET_IN" || op === "OFFSET_OUT") {
    if (deps.selectedIds.length === 0) return;
    const delta = op === "OFFSET_OUT" ? 8 : -8;
    const targetSet = new Set(deps.selectedIds);
    const nextShapes = deps.shapes.map((s) =>
      targetSet.has(s.id) ? offsetShapeGeometry(s, delta) : s
    );
    deps.setShapes(nextShapes);
    deps.recordUndoableState(
      nextShapes,
      deps.selectedIds,
      deps.seamAllowanceCmById,
      deps.styleGraph
    );
    deps.setLastStampedBlock(
      `${op === "OFFSET_OUT" ? "Offset +8px" : "Offset -8px"}`
    );
    return;
  }

  if (op === "SIMPLIFY") {
    const targetIds = getContextTargetIds(deps.selectedIds, null);
    if (targetIds.length === 0) return;
    const targetSet = new Set(targetIds);
    const nextShapes = deps.shapes.map((s) =>
      targetSet.has(s.id) && s.anchors
        ? { ...s, anchors: simplifyAnchorsList(s.anchors) }
        : s
    );
    deps.setShapes(nextShapes);
    deps.recordUndoableState(
      nextShapes,
      targetIds,
      deps.seamAllowanceCmById,
      deps.styleGraph
    );
    deps.setLastStampedBlock("Simplified path anchors");
    return;
  }

  if (op === "JOIN") {
    if (deps.selectedIds.length < 2) return;
    const pair = deps.shapes
      .filter((s) => deps.selectedIds.includes(s.id))
      .slice(0, 2);
    if (pair.length < 2) return;
    const joined = joinTwoOpenPaths(pair[0], pair[1]);
    if (!joined) return;
    const dropIds = new Set(pair.map((p) => p.id));
    const nextShapes = [
      ...deps.shapes.filter((s) => !dropIds.has(s.id)),
      joined,
    ];
    deps.setShapes(nextShapes);
    deps.updateSelection([joined.id]);
    deps.recordUndoableState(
      nextShapes,
      [joined.id],
      deps.seamAllowanceCmById,
      deps.styleGraph
    );
    deps.setLastStampedBlock(`Joined ${joined.name}`);
    return;
  }

  if (deps.selectedIds.length < 2) return;
  const targets = deps.shapes.filter((s) => deps.selectedIds.includes(s.id));
  if (targets.length < 2) return;
  const boolResult = applyBooleanOperation(targets, op);
  const dropIds = new Set(targets.map((t) => t.id));
  const nextShapes = [
    ...deps.shapes.filter((s) => !dropIds.has(s.id)),
    ...boolResult,
  ];
  const nextIds = boolResult.map((b) => b.id);
  deps.setShapes(nextShapes);
  deps.updateSelection(nextIds);
  deps.recordUndoableState(
    nextShapes,
    nextIds,
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
  deps.setLastStampedBlock(`Boolean ${op.toLowerCase()}`);
}

export function executeStudioBooleanOp(
  op: BooleanOp,
  deps: StudioBlockPathDeps
): void {
  executeStudioPathOp(op, undefined, deps);
}

export function alignStudio6Way(
  mode: AlignEdgeMode,
  deps: StudioBlockPathDeps
): void {
  if (deps.selectedIds.length < 2) return;
  const nextShapes = alignSelectedShapes6Way(
    deps.shapes,
    deps.selectedIds,
    mode
  );
  deps.setShapes(nextShapes);
  deps.recordUndoableState(
    nextShapes,
    deps.selectedIds,
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
  deps.setLastStampedBlock(`Aligned: ${mode.toLowerCase().replaceAll("_", " ")}`);
}

export function distributeStudioAxis(
  mode: DistributeAxisMode,
  deps: StudioBlockPathDeps
): void {
  if (deps.selectedIds.length < 3) return;
  const nextShapes = distributeSelectedShapes(
    deps.shapes,
    deps.selectedIds,
    mode
  );
  deps.setShapes(nextShapes);
  deps.recordUndoableState(
    nextShapes,
    deps.selectedIds,
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
  deps.setLastStampedBlock(
    mode === "DISTRIBUTE_H"
      ? "Distributed horizontally"
      : "Distributed vertically"
  );
}

export function mergeStudioShapeBuilder(deps: StudioBlockPathDeps): void {
  if (deps.selectedIds.length < 2) return;
  executeStudioBooleanOp("UNION", deps);
  deps.setLastStampedBlock("Merged via Shape Builder");
}

export function applyStudioLiveCornerWidget(
  radiusPx: number,
  deps: StudioBlockPathDeps
): void {
  if (deps.selectedIds.length === 0) return;
  const targetSet = new Set(deps.selectedIds);
  const nextShapes = deps.shapes.map((sh) =>
    targetSet.has(sh.id) ? applyLiveCornerRadiusWidget(sh, radiusPx) : sh
  );
  deps.setShapes(nextShapes);
  deps.recordUndoableState(
    nextShapes,
    deps.selectedIds,
    deps.seamAllowanceCmById,
    deps.styleGraph
  );
  deps.setLastStampedBlock(`Live corner ${radiusPx}px`);
}

export function resizeStudioArtboard(
  width: number,
  height: number,
  deps: StudioBlockPathDeps
): void {
  deps.setStyleGraph((prev) => ({
    ...prev,
    artboards: prev.artboards.map((ab) =>
      ab.id === deps.activeArtboard.id ? { ...ab, width, height } : ab
    ),
  }));
}

export function toggleStudioSeamAllowance(
  id: string,
  enabled: boolean,
  cm = 1.0,
  deps: StudioBlockPathDeps
): void {
  const nextSeams = { ...deps.seamAllowanceCmById };
  if (!enabled || cm <= 0) {
    delete nextSeams[id];
  } else {
    nextSeams[id] = cm;
  }
  deps.setSeamAllowanceCmById(nextSeams);

  const targetName = deps.shapes.find((s) => s.id === id)?.name ?? id;
  const nextGraph = syncSeamAllowanceToStyleGraph(
    deps.styleGraph,
    targetName,
    enabled,
    cm
  );
  deps.setStyleGraph(nextGraph);
  deps.recordUndoableState(
    deps.shapes,
    deps.selectedIds,
    nextSeams,
    nextGraph
  );
}

export function selectStudioTool(
  tool: SketchToolId,
  deps: StudioBlockPathDeps
): void {
  if (tool === "snap_toggle") {
    deps.setSnapEnabled((v) => !v);
    return;
  }
  if (tool === "mirror_toggle") {
    deps.setMirrorEnabled((v) => !v);
    return;
  }

  if (tool === "shape_builder" && deps.selectedIds.length >= 2) {
    executeStudioBooleanOp("UNION", deps);
    deps.setLastStampedBlock("Merged Shapes");
    return;
  }

  if (tool === "join") {
    executeStudioPathOp("JOIN", undefined, deps);
    return;
  }

  const result = executeInstantToolAction({
    tool,
    shapes: deps.shapes,
    selectedIds: deps.selectedIds,
    artboardId: deps.activeArtboard.id,
    artboardWidth: deps.activeArtboard.width,
  });

  if (result.handled) {
    const nextShapes = result.nextShapes ?? deps.shapes;
    const nextIds = result.nextSelectedIds ?? deps.selectedIds;
    let nextGraph = deps.styleGraph;
    if (result.nextShapes) {
      deps.setShapes(nextShapes);
      nextGraph = syncToolActionToStyleGraph({
        prevGraph: deps.styleGraph,
        tool,
        createdShapes: nextShapes,
        gradeOptions: {
          sizeKeys: deps.parsedSizeKeys,
          stepCm: deps.gradeStepCm,
        },
      });
      deps.setStyleGraph(nextGraph);
    }
    if (result.nextSelectedIds) deps.setSelectedIds(nextIds);
    if (result.nextActiveTool) deps.setActiveTool(result.nextActiveTool);
    if (result.statusMessage) deps.setLastStampedBlock(result.statusMessage);
    if (result.nextShapes) {
      deps.recordUndoableState(
        nextShapes,
        nextIds,
        deps.seamAllowanceCmById,
        nextGraph
      );
    }
    return;
  }

  deps.setActiveTool(tool);
}

export function addStudioBomRow(
  row: BomLineItem,
  deps: StudioBlockPathDeps
): void {
  const existing = deps.styleGraph.bomItems ?? [];
  const nextBom = [...existing, row];
  const nextGraph: StyleGraph = {
    ...deps.styleGraph,
    bomItems: nextBom,
    updatedAt: new Date().toISOString(),
  };
  deps.setStyleGraph(nextGraph);
  deps.recordUndoableState(
    deps.shapes,
    deps.selectedIds,
    deps.seamAllowanceCmById,
    nextGraph
  );
  deps.setLastStampedBlock(`Added BOM: ${row.materialName}`);
}
export function updateStudioBomRow(
  rowId: string,
  patch: Partial<BomLineItem>,
  deps: StudioBlockPathDeps
): void {
  const existing = deps.styleGraph.bomItems ?? [];
  let updatedName = "";
  const nextBom = existing.map((item) => {
    if (item.id !== rowId) return item;
    const merged = { ...item, ...patch };
    updatedName = merged.materialName;
    return merged;
  });
  const nextGraph: StyleGraph = {
    ...deps.styleGraph,
    bomItems: nextBom,
    updatedAt: new Date().toISOString(),
  };
  deps.setStyleGraph(nextGraph);
  deps.recordUndoableState(
    deps.shapes,
    deps.selectedIds,
    deps.seamAllowanceCmById,
    nextGraph
  );
  if (updatedName) {
    deps.setLastStampedBlock(`Updated BOM: ${updatedName}`);
  }
}
export function deleteStudioBomRow(
  rowId: string,
  deps: StudioBlockPathDeps
): void {
  const existing = deps.styleGraph.bomItems ?? [];
  const target = existing.find((item) => item.id === rowId);
  const nextBom = existing.filter((item) => item.id !== rowId);
  const nextGraph: StyleGraph = {
    ...deps.styleGraph,
    bomItems: nextBom,
    updatedAt: new Date().toISOString(),
  };
  deps.setStyleGraph(nextGraph);
  deps.recordUndoableState(
    deps.shapes,
    deps.selectedIds,
    deps.seamAllowanceCmById,
    nextGraph
  );
  deps.setLastStampedBlock(
    target ? `Deleted BOM: ${target.materialName}` : "Deleted BOM line"
  );
}