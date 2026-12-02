"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import AlgoSketchCanvas from "./AlgoSketchCanvas";
import AlgoSketchControlBar from "./AlgoSketchControlBar";
import AlgoSketchHomeModal, {
  NewDocumentConfig,
  RecentStyleEntry,
} from "./AlgoSketchHomeModal";
import AlgoSketchIllustratorBar from "./AlgoSketchIllustratorBar";
import AlgoSketchMainToolBar from "./AlgoSketchMainToolBar";
import AlgoSketchRightDock from "./AlgoSketchRightDock";
import AlgoSketchToolRail from "./AlgoSketchToolRail";
import {
  addArtboardToList,
  arrangeArtboardsInGrid,
  ArtboardOrientation,
  ArtboardPlacement,
  buildArtboardsFromDocumentSetup,
  DOCUMENT_CATEGORY_PRESETS,
  DocumentCategoryPreset,
  duplicateArtboardInList,
  renameArtboardInList,
  resolveOrientedDimensions,
} from "./artboardManagerOps";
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
  applyVisualStyleToIds,
  extractVisualStyle,
  findMagicWandMatches,
} from "./batchColorStitchOps";
import {
  buildPresetSheetForCatalogItem,
  DEFAULT_MEASUREMENT_SHEETS,
  deriveBackMeasurements,
  displayUnitToCm,
  generateFrontAndBackBlocks,
  MeasurementUnit,
  parseMeasurementSheetCsv,
  SILHOUETTE_CATALOG,
  SilhouetteCatalogItem,
  UserMeasurementSheet,
} from "./blockGenerator";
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
import {
  openPrintableFactoryTechPack,
  parseProjectJsonText,
  triggerArtboardPngDownload,
  triggerDxfR12Download,
  triggerProjectJsonDownload,
} from "./factoryPrintExport";
import {
  ArrangeDirection,
  arrangeShapesOrder,
  expandSelectionWithGroups,
  groupSelectedShapes,
  ungroupSelectedShapes,
} from "./groupLayerOps";
import {
  createHistoryState,
  pushHistorySnapshot,
  redoHistory,
  StudioHistoryState,
  undoHistory,
} from "./historyManager";
import { convertImageDataUrlToSilhouetteShape } from "./imageToSilhouetteOps";
import { convertSketchDataUrlToSoftCopyShape } from "./sketchToSoftCopyOps";
import { refineSoftCopyShape } from "./softCopyRefinementOps";
import {
  AlignEdgeMode,
  alignSelectedShapes6Way,
  applyLiveCornerRadiusWidget,
  computeSmartGuides,
  DistributeAxisMode,
  distributeSelectedShapes,
  getShapeBounds,
} from "./smartAlignAndShapeOps";
import {
  FabricPatternKind,
  inferFabricPatternKind,
  resolveStitchBrushDash,
} from "./patternFillAndBrushes";
import { executeInstantToolAction } from "./shellToolActions";
import SilhouetteSpecDrawer, {
  GenderFilter,
  ReferenceImageState,
} from "./SilhouetteSpecDrawer";
import {
  AnchorNode,
  BooleanOp,
  DEFAULT_ARTBOARDS,
  DEFAULT_SWATCH_SPECS,
  FabricSwatchSpec,
  GarmentShape,
  Point2D,
  PomGradeRow,
  SketchToolId,
  StyleGraph,
} from "./sketchTypes";
import { triggerTechPackDownload } from "./techPackExport";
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

interface SilhouetteStudioShellProps {
  initialStyleGraph?: StyleGraph;
  isLightTheme?: boolean;
}

interface SavedCustomBlock {
  id: string;
  label: string;
  sheet: UserMeasurementSheet;
}

type ResizeTarget = "LEFT_RAIL" | "RIGHT_DOCK" | null;

const MIN_LEFT_RAIL_PX = 56;
const MAX_LEFT_RAIL_PX = 200;
const DEFAULT_LEFT_RAIL_PX = 76;

const MIN_RIGHT_DOCK_PX = 220;
const MAX_RIGHT_DOCK_PX = 460;
const DEFAULT_RIGHT_DOCK_PX = 288;

function buildDefaultStyleGraph(): StyleGraph {
  const initialBlock = generateFrontAndBackBlocks(
    DEFAULT_MEASUREMENT_SHEETS.DROP_SHOULDER_TEE,
    "ab-front",
    "ab-back"
  );
  return {
    styleCode: "AW-SS27-PL01",
    styleName: "Drop-Shoulder Crew Tee Block",
    brand: "Algowear Tex",
    category: "Lounge & Knitwear",
    season: "SS27",
    lifecycleStage: "DRAFT_SKETCH",
    version: 1,
    targetCycleDays: 30,
    moqUnits: 500,
    targetMarginPct: 42,
    samMinutes: 14.5,
    fobCostInr: 285,
    artboards: DEFAULT_ARTBOARDS,
    shapes: initialBlock.shapes,
    swatches: DEFAULT_SWATCH_SPECS,
    pomTable: initialBlock.pomRows,
    bomItems: [],
    updatedAt: new Date().toISOString(),
  };
}

export default function SilhouetteStudioShell({
  initialStyleGraph,
  isLightTheme = false,
}: SilhouetteStudioShellProps) {
  const [styleGraph, setStyleGraph] = useState<StyleGraph>(
    () => initialStyleGraph ?? buildDefaultStyleGraph()
  );
  const [activeArtboardId, setActiveArtboardId] = useState<string>(
    () =>
      (initialStyleGraph?.artboards[0] ?? DEFAULT_ARTBOARDS[0]).id
  );
  const [shapes, setShapes] = useState<GarmentShape[]>(
    () => initialStyleGraph?.shapes ?? buildDefaultStyleGraph().shapes
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isolatedId, setIsolatedId] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<SketchToolId>("select");
  const [zoomPct, setZoomPct] = useState<number>(100);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showRulers, setShowRulers] = useState<boolean>(true);
  const [snapEnabled, setSnapEnabled] = useState<boolean>(true);
  const [mirrorEnabled, setMirrorEnabled] = useState<boolean>(true);
  const [showPrintTiles, setShowPrintTiles] = useState<boolean>(false);
  const [seamAllowanceCmById, setSeamAllowanceCmById] = useState<
    Record<string, number>
  >({});
  const [homeModalMode, setHomeModalMode] = useState<
    "HOME" | "NEW_DOC" | null
  >(null);
  const [lastStampedBlock, setLastStampedBlock] = useState<string>("");
  const [cursorPt, setCursorPt] = useState<Point2D | null>(null);
  const [activePatternKind, setActivePatternKind] =
    useState<FabricPatternKind>("NONE");
  const [outlineMode, setOutlineMode] = useState<boolean>(false);

  const [leftCollapsed, setLeftCollapsed] = useState<boolean>(false);
  const [rightCollapsed, setRightCollapsed] = useState<boolean>(false);
  const [leftRailWidth, setLeftRailWidth] = useState<number>(
    DEFAULT_LEFT_RAIL_PX
  );
  const [rightDockWidth, setRightDockWidth] = useState<number>(
    DEFAULT_RIGHT_DOCK_PX
  );
  const [resizingSide, setResizingSide] = useState<ResizeTarget>(null);
  const dragStartRef = useRef<{ x: number; width: number }>({
    x: 0,
    width: DEFAULT_LEFT_RAIL_PX,
  });

  const [showBlockDrawer, setShowBlockDrawer] = useState<boolean>(false);
  const [genderFilter, setGenderFilter] = useState<GenderFilter>("ALL");
  const [silhouetteQuery, setSilhouetteQuery] = useState<string>("");
  const [unit, setUnit] = useState<MeasurementUnit>("cm");
  const [draftSheet, setDraftSheet] = useState<UserMeasurementSheet>(
    DEFAULT_MEASUREMENT_SHEETS.DROP_SHOULDER_TEE
  );
  const [savedBlocks, setSavedBlocks] = useState<SavedCustomBlock[]>([]);
  const [referenceImage, setReferenceImage] =
    useState<ReferenceImageState | null>(null);
  const [silhouetteOnlyOnUpload, setSilhouetteOnlyOnUpload] =
    useState<boolean>(true);
  const [keepSketchUnderlay, setKeepSketchUnderlay] = useState<boolean>(false);
  const [sketchInkThreshold, setSketchInkThreshold] = useState<number>(155);

  const [sizeRunInput, setSizeRunInput] = useState<string>("S, M, L, XL");
  const [gradeStepCm, setGradeStepCm] = useState<number>(1.5);

  const [showAlignSmartBar, setShowAlignSmartBar] = useState<boolean>(false);
  const [liveCornerPx, setLiveCornerPx] = useState<number>(8);
  const [smartGuidesEnabled, setSmartGuidesEnabled] = useState<boolean>(true);

  const [showNewDocBar, setShowNewDocBar] = useState<boolean>(false);
  const [docPreset, setDocPreset] =
    useState<DocumentCategoryPreset>("APPAREL_FLAT_SHEET");
  const [docOrientation, setDocOrientation] =
    useState<ArtboardOrientation>("LANDSCAPE");
  const [docTitle, setDocTitle] = useState<string>("Block Sheet");
  const [docWidth, setDocWidth] = useState<number>(1120);
  const [docHeight, setDocHeight] = useState<number>(620);
  const [newDocPageCount, setNewDocPageCount] = useState<number>(2);
  const [bleedPx, setBleedPx] = useState<number>(12);
  const [safeMarginPx, setSafeMarginPx] = useState<number>(24);
  const [artboardGutterPx, setArtboardGutterPx] = useState<number>(48);
  const [showMarginGuides, setShowMarginGuides] = useState<boolean>(true);
  const [renameBoardInput, setRenameBoardInput] = useState<string>("");
  const [artboardPlacements, setArtboardPlacements] = useState<
    Record<string, ArtboardPlacement>
  >({});

  const [showExportSuiteBar, setShowExportSuiteBar] = useState<boolean>(false);
  const [showSelectFindBar, setShowSelectFindBar] = useState<boolean>(false);
  const [showTransformMarksBar, setShowTransformMarksBar] =
    useState<boolean>(false);

  const [clipboardShapes, setClipboardShapes] = useState<GarmentShape[]>([]);
  const [savedSelections, setSavedSelections] = useState<SavedSelectionSet[]>(
    []
  );
  const [findText, setFindText] = useState<string>("");
  const [replaceText, setReplaceText] = useState<string>("");
  const [angleInputDeg, setAngleInputDeg] = useState<number>(15);
  const [cornerRadiusInputPx, setCornerRadiusInputPx] = useState<number>(8);

  const sketchInputRef = useRef<HTMLInputElement | null>(null);
  const csvInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const projectJsonInputRef = useRef<HTMLInputElement | null>(null);

  const [historyState, setHistoryState] = useState<StudioHistoryState>(() =>
    createHistoryState({
      shapes: initialStyleGraph?.shapes ?? buildDefaultStyleGraph().shapes,
      selectedIds: [],
      seamAllowanceCmById: {},
      styleGraph: initialStyleGraph ?? buildDefaultStyleGraph(),
    })
  );

  function recordUndoableState(
    nextShapes: GarmentShape[],
    nextSelectedIds: string[],
    nextSeams: Record<string, number>,
    nextGraph: StyleGraph
  ) {
    setHistoryState((prev) =>
      pushHistorySnapshot(prev, {
        shapes: nextShapes,
        selectedIds: nextSelectedIds,
        seamAllowanceCmById: nextSeams,
        styleGraph: nextGraph,
      })
    );
  }

  function handleUndo() {
    setHistoryState((prev) => {
      const undone = undoHistory(prev);
      if (undone === prev) return prev;
      const snap = undone.present;
      setShapes(snap.shapes);
      setSelectedIds(snap.selectedIds);
      setSeamAllowanceCmById(snap.seamAllowanceCmById);
      setStyleGraph(snap.styleGraph);
      setLastStampedBlock("Undid last action");
      return undone;
    });
  }

  function handleRedo() {
    setHistoryState((prev) => {
      const redone = redoHistory(prev);
      if (redone === prev) return prev;
      const snap = redone.present;
      setShapes(snap.shapes);
      setSelectedIds(snap.selectedIds);
      setSeamAllowanceCmById(snap.seamAllowanceCmById);
      setStyleGraph(snap.styleGraph);
      setLastStampedBlock("Redid action");
      return redone;
    });
  }

  const canUndo = historyState.past.length > 0;
  const canRedo = historyState.future.length > 0;

  const activeArtboard = useMemo(
    () =>
      styleGraph.artboards.find((a) => a.id === activeArtboardId) ??
      styleGraph.artboards[0] ??
      DEFAULT_ARTBOARDS[0],
    [styleGraph.artboards, activeArtboardId]
  );

  const parsedSizeKeys = useMemo(() => {
    const parts = sizeRunInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return parts.length > 0 ? parts : ["S", "M", "L", "XL"];
  }, [sizeRunInput]);

  useEffect(() => {
    setStyleGraph((prev) => {
      let changed = false;
      const nextPom = prev.pomTable.map((row) => {
        const graded = buildDynamicGradedSizes(prev, {
          baseSizeCm: row.baseSizeCm,
          sizeKeys: parsedSizeKeys,
          stepCm: gradeStepCm,
        });
        const prevKeys = Object.keys(row.gradedSizesCm);
        const nextKeys = Object.keys(graded);
        const same =
          prevKeys.length === nextKeys.length &&
          nextKeys.every(
            (k) => Math.abs((row.gradedSizesCm[k] ?? 0) - graded[k]) < 0.0001
          );
        if (!same) changed = true;
        return same ? row : { ...row, gradedSizesCm: graded };
      });
      return changed ? { ...prev, pomTable: nextPom } : prev;
    });
  }, [parsedSizeKeys, gradeStepCm]);

  const filteredCatalog = useMemo(() => {
    const q = silhouetteQuery.trim().toLowerCase();
    return SILHOUETTE_CATALOG.filter((item) => {
      const genderOk =
        genderFilter === "ALL" ||
        item.gender === genderFilter ||
        item.gender === "UNISEX";
      if (!genderOk) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [genderFilter, silhouetteQuery]);

  const canvasShapes = useMemo(() => {
    if (!outlineMode) return shapes;
    return shapes.map((sh) => ({
      ...sh,
      fill: "transparent",
      strokeWidth: Math.max(1.5, sh.strokeWidth || 1.5),
    }));
  }, [shapes, outlineMode]);

  const selectedShape = useMemo(
    () => shapes.find((s) => s.id === selectedIds[0]) ?? null,
    [shapes, selectedIds]
  );

  const activeSmartGuides = useMemo(() => {
    if (!smartGuidesEnabled || selectedIds.length === 0) return [];
    const primary = shapes.find((s) => s.id === selectedIds[0]);
    if (!primary) return [];
    const bounds = getShapeBounds(primary);
    const others = shapes.filter(
      (s) =>
        s.artboardId === activeArtboard.id &&
        s.visible &&
        !selectedIds.includes(s.id)
    );
    return computeSmartGuides(
      bounds,
      others,
      activeArtboard.width,
      activeArtboard.height,
      6
    );
  }, [
    smartGuidesEnabled,
    selectedIds,
    shapes,
    activeArtboard.id,
    activeArtboard.width,
    activeArtboard.height,
  ]);

  function handleAlign6Way(mode: AlignEdgeMode) {
    if (selectedIds.length < 2) return;
    const nextShapes = alignSelectedShapes6Way(shapes, selectedIds, mode);
    setShapes(nextShapes);
    recordUndoableState(nextShapes, selectedIds, seamAllowanceCmById, styleGraph);
    setLastStampedBlock(`Aligned: ${mode.toLowerCase().replaceAll("_", " ")}`);
  }

  function handleDistributeAxis(mode: DistributeAxisMode) {
    if (selectedIds.length < 3) return;
    const nextShapes = distributeSelectedShapes(shapes, selectedIds, mode);
    setShapes(nextShapes);
    recordUndoableState(nextShapes, selectedIds, seamAllowanceCmById, styleGraph);
    setLastStampedBlock(
      mode === "DISTRIBUTE_H"
        ? "Distributed horizontally"
        : "Distributed vertically"
    );
  }

  function handleMergeShapeBuilder() {
    if (selectedIds.length < 2) return;
    handleBooleanOp("UNION");
    setLastStampedBlock("Merged via Shape Builder");
  }

  function handleApplyLiveCornerWidget(radiusPx: number) {
    if (selectedIds.length === 0) return;
    const targetSet = new Set(selectedIds);
    const nextShapes = shapes.map((sh) =>
      targetSet.has(sh.id) ? applyLiveCornerRadiusWidget(sh, radiusPx) : sh
    );
    setShapes(nextShapes);
    recordUndoableState(nextShapes, selectedIds, seamAllowanceCmById, styleGraph);
    setLastStampedBlock(`Live corner ${radiusPx}px`);
  }

  function handlePresetChange(nextPreset: DocumentCategoryPreset) {
    setDocPreset(nextPreset);
    const presetCfg = DOCUMENT_CATEGORY_PRESETS[nextPreset];
    const dims = resolveOrientedDimensions(
      presetCfg.defaultWidth,
      presetCfg.defaultHeight,
      docOrientation
    );
    setDocWidth(dims.width);
    setDocHeight(dims.height);
    setBleedPx(presetCfg.bleedPx);
    setSafeMarginPx(presetCfg.safeMarginPx);
    setDocTitle(presetCfg.label);
  }

  function handleOrientationChange(nextOrient: ArtboardOrientation) {
    setDocOrientation(nextOrient);
    const dims = resolveOrientedDimensions(docWidth, docHeight, nextOrient);
    setDocWidth(dims.width);
    setDocHeight(dims.height);
  }

  function handleCreateNewDocumentLayout() {
    const built = buildArtboardsFromDocumentSetup({
      title: docTitle,
      category: docPreset,
      orientation: docOrientation,
      width: docWidth,
      height: docHeight,
      bleedPx,
      safeMarginPx,
      gutterPx: artboardGutterPx,
      pageCount: newDocPageCount,
    });
    const nextGraph: StyleGraph = {
      ...styleGraph,
      styleName: docTitle.trim() || styleGraph.styleName,
      artboards: built.artboards,
      updatedAt: new Date().toISOString(),
    };
    setStyleGraph(nextGraph);
    setArtboardPlacements(built.placements);
    setActiveArtboardId(built.artboards[0].id);
    setSelectedIds([]);
    setIsolatedId(null);
    recordUndoableState(shapes, [], seamAllowanceCmById, nextGraph);
    setLastStampedBlock(
      `Created ${built.artboards.length} artboard(s) (${docWidth}x${docHeight})`
    );
  }

  function handleAddArtboard() {
    const boardNum = styleGraph.artboards.length + 1;
    const boardLabel = `Board ${boardNum} (${docWidth}x${docHeight})`;
    const templateBoard = {
      ...DEFAULT_ARTBOARDS[0],
      id: `ab-custom-${Date.now()}`,
      label: boardLabel,
      kind: "FRONT_FLAT" as const,
      width: docWidth,
      height: docHeight,
      showCenterAxis: true,
    };
    const added = addArtboardToList(
      styleGraph.artboards,
      artboardPlacements,
      boardLabel,
      templateBoard,
      artboardGutterPx
    );
    const nextGraph: StyleGraph = {
      ...styleGraph,
      artboards: added.nextArtboards,
      updatedAt: new Date().toISOString(),
    };
    setStyleGraph(nextGraph);
    setArtboardPlacements(added.nextPlacements);
    setActiveArtboardId(added.createdId);
    setSelectedIds([]);
    recordUndoableState(shapes, [], seamAllowanceCmById, nextGraph);
    setLastStampedBlock("Added new artboard");
  }

  function handleDuplicateActiveArtboard() {
    const dup = duplicateArtboardInList(
      styleGraph.artboards,
      artboardPlacements,
      activeArtboard.id,
      artboardGutterPx
    );
    if (!dup.duplicatedId) return;
    const duplicatedShapes: GarmentShape[] = shapes
      .filter((s) => s.artboardId === activeArtboard.id)
      .map((s, idx) => ({
        ...s,
        id: `${s.id}-dup-${Date.now()}-${idx}`,
        artboardId: dup.duplicatedId as string,
      }));
    const nextShapes = [...shapes, ...duplicatedShapes];
    const nextGraph: StyleGraph = {
      ...styleGraph,
      artboards: dup.nextArtboards,
      shapes: nextShapes,
      updatedAt: new Date().toISOString(),
    };
    setStyleGraph(nextGraph);
    setShapes(nextShapes);
    setArtboardPlacements(dup.nextPlacements);
    setActiveArtboardId(dup.duplicatedId);
    setSelectedIds([]);
    recordUndoableState(nextShapes, [], seamAllowanceCmById, nextGraph);
    setLastStampedBlock("Duplicated artboard");
  }

  function handleArrangeAllArtboards() {
    const arranged = arrangeArtboardsInGrid(
      styleGraph.artboards,
      artboardGutterPx
    );
    setArtboardPlacements(arranged);
    setLastStampedBlock("Arranged artboards in grid");
  }

  function handleRenameActiveArtboard() {
    const trimmed = renameBoardInput.trim();
    if (!trimmed) return;
    const nextBoards = renameArtboardInList(
      styleGraph.artboards,
      activeArtboard.id,
      trimmed
    );
    const nextGraph: StyleGraph = {
      ...styleGraph,
      artboards: nextBoards,
      updatedAt: new Date().toISOString(),
    };
    setStyleGraph(nextGraph);
    setRenameBoardInput("");
    recordUndoableState(shapes, selectedIds, seamAllowanceCmById, nextGraph);
    setLastStampedBlock(`Renamed artboard to "${trimmed}"`);
  }

  function handleCreateNewDocument(config: NewDocumentConfig) {
    const pxW =
      config.unit === "cm"
        ? Math.max(240, Math.round(config.width * 28.3465))
        : config.unit === "in"
        ? Math.max(240, Math.round(config.width * 72))
        : Math.max(240, Math.round(config.width));
    const pxH =
      config.unit === "cm"
        ? Math.max(240, Math.round(config.height * 28.3465))
        : config.unit === "in"
        ? Math.max(240, Math.round(config.height * 72))
        : Math.max(240, Math.round(config.height));

    const count = Math.max(1, Math.min(8, Math.round(config.artboards || 1)));
    const nextArtboards = Array.from({ length: count }, (_, idx) => ({
      id: idx === 0 ? "ab-front" : idx === 1 ? "ab-back" : `ab-board-${idx + 1}`,
      label:
        idx === 0
          ? `Front Flat (${config.width}x${config.height} ${config.unit})`
          : idx === 1
          ? `Back Flat (${config.width}x${config.height} ${config.unit})`
          : `Artboard ${idx + 1}`,
      kind: idx === 1 ? ("BACK_FLAT" as const) : ("FRONT_FLAT" as const),
      width: pxW,
      height: pxH,
      showCenterAxis: true,
    }));

    const nextGraph: StyleGraph = {
      ...styleGraph,
      styleCode: config.styleCode,
      styleName: config.title,
      artboards: nextArtboards,
      shapes: [],
      updatedAt: new Date().toISOString(),
    };

    const nextSeams: Record<string, number> = {};
    setStyleGraph(nextGraph);
    setActiveArtboardId(nextArtboards[0].id);
    setShapes([]);
    setSelectedIds([]);
    setIsolatedId(null);
    setSeamAllowanceCmById(nextSeams);
    setHomeModalMode(null);
    recordUndoableState([], [], nextSeams, nextGraph);
    setLastStampedBlock(
      `Created ${config.title} (${config.styleCode}) | SA ${config.seamAllowanceMm}mm`
    );
  }

  function handleOpenRecentStyle(entry: RecentStyleEntry) {
    setStyleGraph((prev) => ({
      ...prev,
      styleCode: entry.styleCode,
      styleName: entry.title,
      season: entry.season,
      updatedAt: new Date().toISOString(),
    }));
    setHomeModalMode(null);
    setLastStampedBlock(`Opened ${entry.styleCode} - ${entry.title}`);
  }

  function handleSaveProjectJson() {
    const fileName = triggerProjectJsonDownload(
      styleGraph,
      seamAllowanceCmById,
      sizeRunInput,
      gradeStepCm
    );
    setLastStampedBlock(`Saved project ${fileName}`);
  }

  function handleLoadProjectJsonFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      const loaded = parseProjectJsonText(text);
      if (!loaded) {
        setLastStampedBlock("Invalid project JSON file");
        return;
      }
      const nextGraph = loaded.styleGraph;
      const nextShapes = nextGraph.shapes ?? [];
      const nextBoardId =
        (nextGraph.artboards[0] ?? DEFAULT_ARTBOARDS[0]).id;
      setStyleGraph(nextGraph);
      setActiveArtboardId(nextBoardId);
      setShapes(nextShapes);
      setSelectedIds([]);
      setIsolatedId(null);
      setSeamAllowanceCmById(loaded.seamAllowanceCmById);
      setSizeRunInput(loaded.sizeRunInput);
      setGradeStepCm(loaded.gradeStepCm);
      recordUndoableState(
        nextShapes,
        [],
        loaded.seamAllowanceCmById,
        nextGraph
      );
      setLastStampedBlock(`Loaded project ${nextGraph.styleCode}`);
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function handlePrintTechPack() {
    const opened = openPrintableFactoryTechPack(
      styleGraph,
      seamAllowanceCmById,
      50
    );
    setLastStampedBlock(
      opened
        ? "Opened printable factory tech pack"
        : "Popup blocked — allow popups for Tech Pack print"
    );
  }

  function handleExportPng() {
    const fileName = triggerArtboardPngDownload(
      activeArtboard,
      canvasShapes,
      styleGraph.styleCode,
      isLightTheme
    );
    setLastStampedBlock(`Exported ${fileName}`);
  }

  function handleExportDxf() {
    const fileName = triggerDxfR12Download(
      activeArtboard,
      canvasShapes,
      styleGraph.styleCode
    );
    setLastStampedBlock(`Exported DXF R12 ${fileName}`);
  }

  function handleCopySelected() {
    if (selectedIds.length === 0) return;
    const copied = cloneShapesForClipboard(shapes, selectedIds);
    setClipboardShapes(copied);
    setLastStampedBlock(`Copied ${copied.length} piece(s)`);
  }

  function handleCutSelected() {
    if (selectedIds.length === 0) return;
    const { clipboard, nextShapes } = cutSelectedShapes(shapes, selectedIds);
    setClipboardShapes(clipboard);
    setShapes(nextShapes);
    setSelectedIds([]);
    recordUndoableState(nextShapes, [], seamAllowanceCmById, styleGraph);
    setLastStampedBlock(`Cut ${clipboard.length} piece(s)`);
  }

  function handlePasteClipboard(mode: PastePlacementMode = "OFFSET") {
    if (clipboardShapes.length === 0) return;
    const { nextShapes, pastedIds } = pasteClipboardShapes({
      shapes,
      clipboard: clipboardShapes,
      activeArtboardId: activeArtboard.id,
      allArtboards: styleGraph.artboards,
      mode,
    });
    setShapes(nextShapes);
    setSelectedIds(pastedIds);
    recordUndoableState(nextShapes, pastedIds, seamAllowanceCmById, styleGraph);
    setLastStampedBlock(`Pasted ${pastedIds.length} piece(s) (${mode.toLowerCase()})`);
  }

  function handleDuplicateSelected() {
    if (selectedIds.length === 0) return;
    const cloned = cloneShapesForClipboard(shapes, selectedIds);
    setClipboardShapes(cloned);
    const { nextShapes, pastedIds } = pasteClipboardShapes({
      shapes,
      clipboard: cloned,
      activeArtboardId: activeArtboard.id,
      allArtboards: styleGraph.artboards,
      mode: "OFFSET",
    });
    setShapes(nextShapes);
    setSelectedIds(pastedIds);
    recordUndoableState(nextShapes, pastedIds, seamAllowanceCmById, styleGraph);
    setLastStampedBlock(`Duplicated ${pastedIds.length} piece(s)`);
  }

  function handleSelectInverse() {
    const inv = selectInverseOnArtboard(shapes, activeArtboard.id, selectedIds);
    setSelectedIds(inv);
    setLastStampedBlock(`Inverse selected ${inv.length} piece(s)`);
  }

  function handleSelectSame(attr: SelectSameAttribute) {
    if (!selectedShape) return;
    const matches = selectSameAttributeOnArtboard(
      shapes,
      activeArtboard.id,
      selectedShape,
      attr
    );
    setSelectedIds(matches);
    setLastStampedBlock(`Select Same (${attr}): ${matches.length} piece(s)`);
  }

  function handleSaveCurrentSelection() {
    if (selectedIds.length === 0) return;
    const entry: SavedSelectionSet = {
      id: `sel-${Date.now()}`,
      label: `Set ${savedSelections.length + 1} (${selectedIds.length})`,
      artboardId: activeArtboard.id,
      shapeIds: [...selectedIds],
    };
    setSavedSelections((prev) => [entry, ...prev].slice(0, 8));
    setLastStampedBlock(`Saved ${entry.label}`);
  }

  function handleApplyFindReplace() {
    const res = findAndReplaceAcrossStudio({
      shapes,
      pomTable: styleGraph.pomTable,
      findQuery: findText,
      replaceWith: replaceText,
    });
    if (res.replacedCount === 0) {
      setLastStampedBlock(`No matches for "${findText}"`);
      return;
    }
    const nextGraph: StyleGraph = {
      ...styleGraph,
      pomTable: res.nextPomTable,
    };
    setShapes(res.nextShapes);
    setStyleGraph(nextGraph);
    recordUndoableState(
      res.nextShapes,
      selectedIds,
      seamAllowanceCmById,
      nextGraph
    );
    setLastStampedBlock(`Replaced ${res.replacedCount} occurrence(s)`);
  }

  function handleFlipSelected(axis: FlipAxis) {
    if (selectedIds.length === 0) return;
    const targetSet = new Set(selectedIds);
    const nextShapes = shapes.map((sh) =>
      targetSet.has(sh.id) ? flipShapeAcrossAxis(sh, axis) : sh
    );
    setShapes(nextShapes);
    recordUndoableState(nextShapes, selectedIds, seamAllowanceCmById, styleGraph);
    setLastStampedBlock(`Flipped ${axis === "HORIZONTAL" ? "Horizontal" : "Vertical"}`);
  }

  function handleApplyRotationDeg() {
    if (selectedIds.length === 0) return;
    const targetSet = new Set(selectedIds);
    const nextShapes = shapes.map((sh) =>
      targetSet.has(sh.id)
        ? applyNumericTransform(sh, { rotationDeg: angleInputDeg })
        : sh
    );
    setShapes(nextShapes);
    recordUndoableState(nextShapes, selectedIds, seamAllowanceCmById, styleGraph);
    setLastStampedBlock(`Rotated to ${angleInputDeg}°`);
  }

  function handleApplyCornerRadius() {
    if (selectedIds.length === 0) return;
    const targetSet = new Set(selectedIds);
    const nextShapes = shapes.map((sh) =>
      targetSet.has(sh.id) ? applyRoundCorners(sh, cornerRadiusInputPx) : sh
    );
    setShapes(nextShapes);
    recordUndoableState(nextShapes, selectedIds, seamAllowanceCmById, styleGraph);
    setLastStampedBlock(`Corner radius ${cornerRadiusInputPx}px`);
  }

  function handleApplyWarp(preset: WarpPreset) {
    if (selectedIds.length === 0) return;
    const targetSet = new Set(selectedIds);
    const nextShapes = shapes.map((sh) =>
      targetSet.has(sh.id) ? applyWarpPreset(sh, preset, 18) : sh
    );
    setShapes(nextShapes);
    recordUndoableState(nextShapes, selectedIds, seamAllowanceCmById, styleGraph);
    setLastStampedBlock(`Warp: ${preset.toLowerCase().replaceAll("_", " ")}`);
  }

  function handleInsertPatternMark(kind: PatternMarkKind) {
    const anchorX = cursorPt?.x ?? Math.round(activeArtboard.width / 2);
    const anchorY = cursorPt?.y ?? Math.round(activeArtboard.height / 2);
    const mark = createApparelPatternMark({
      kind,
      artboardId: activeArtboard.id,
      x: anchorX,
      y: anchorY,
      strokeHex: isLightTheme ? "#1d211e" : "#e2e8f0",
    });
    const nextShapes = [...shapes, mark];
    setShapes(nextShapes);
    setSelectedIds([mark.id]);
    recordUndoableState(nextShapes, [mark.id], seamAllowanceCmById, styleGraph);
    setLastStampedBlock(`Added ${mark.name}`);
  }

  function handleGroupSelected() {
    const res = groupSelectedShapes(shapes, selectedIds);
    if (!res.groupId) return;
    setShapes(res.nextShapes);
    recordUndoableState(res.nextShapes, selectedIds, seamAllowanceCmById, styleGraph);
    setLastStampedBlock(`Grouped ${selectedIds.length} pieces`);
  }

  function handleUngroupSelected() {
    const res = ungroupSelectedShapes(shapes, selectedIds);
    if (res.ungroupedIds.length === 0) return;
    setShapes(res.nextShapes);
    recordUndoableState(res.nextShapes, selectedIds, seamAllowanceCmById, styleGraph);
    setLastStampedBlock(`Ungrouped ${res.ungroupedIds.length} piece(s)`);
  }

  function handleArrangeSelected(direction: ArrangeDirection) {
    const nextShapes = arrangeShapesOrder(shapes, selectedIds, direction);
    if (nextShapes === shapes) return;
    setShapes(nextShapes);
    recordUndoableState(nextShapes, selectedIds, seamAllowanceCmById, styleGraph);
    setLastStampedBlock(`Arranged: ${direction.toLowerCase().replaceAll("_", " ")}`);
  }

  function handleDeleteSelected() {
    if (selectedIds.length === 0) return;
    const targetSet = new Set(selectedIds);
    const removedCount = selectedIds.length;
    const nextShapes = shapes.filter((s) => !targetSet.has(s.id));
    setShapes(nextShapes);
    if (isolatedId && targetSet.has(isolatedId)) {
      setIsolatedId(null);
    }
    setSelectedIds([]);
    recordUndoableState(nextShapes, [], seamAllowanceCmById, styleGraph);
    setLastStampedBlock(`Deleted ${removedCount} selected object(s)`);
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (e.key === "Escape") {
        if (homeModalMode) {
          setHomeModalMode(null);
          return;
        }
        if (isolatedId) {
          setIsolatedId(null);
        } else if (selectedIds.length > 0) {
          setSelectedIds([]);
        }
        return;
      }

      if (typeof e.key !== "string" || !e.key) return;

      const mod = e.ctrlKey || e.metaKey;
      const keyLower = e.key.toLowerCase();

      if (!isTyping && mod && !e.altKey && keyLower === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if (!isTyping && mod && !e.altKey && !e.shiftKey && keyLower === "y") {
        e.preventDefault();
        handleRedo();
        return;
      }
      if (!isTyping && mod && !e.altKey && keyLower === "g") {
        e.preventDefault();
        if (e.shiftKey) handleUngroupSelected();
        else handleGroupSelected();
        return;
      }
      if (!isTyping && mod && !e.altKey && !e.shiftKey && keyLower === "c") {
        e.preventDefault();
        handleCopySelected();
        return;
      }
      if (!isTyping && mod && !e.altKey && !e.shiftKey && keyLower === "x") {
        e.preventDefault();
        handleCutSelected();
        return;
      }
      if (!isTyping && mod && !e.altKey && !e.shiftKey && keyLower === "v") {
        e.preventDefault();
        handlePasteClipboard("OFFSET");
        return;
      }
      if (!isTyping && mod && !e.altKey && !e.shiftKey && keyLower === "d") {
        e.preventDefault();
        handleDuplicateSelected();
        return;
      }

      if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedIds.length > 0) {
          e.preventDefault();
          handleDeleteSelected();
        }
        return;
      }

      if (keyLower === "v") setActiveTool("select");
      else if (keyLower === "a") setActiveTool("direct_select");
      else if (keyLower === "y") setActiveTool("magic_wand_select");
      else if (keyLower === "q") setActiveTool("lasso_select");
      else if (keyLower === "p") setActiveTool("pen");
      else if (keyLower === "n") setActiveTool("pencil");
      else if (keyLower === "h") setActiveTool("pan");
      else if (keyLower === "z") setActiveTool("zoom");
      else if (keyLower === "i") setActiveTool("eyedropper");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  useEffect(() => {
    if (!resizingSide) return;

    const onPointerMove = (e: PointerEvent) => {
      const deltaX = e.clientX - dragStartRef.current.x;
      if (resizingSide === "LEFT_RAIL") {
        const next = Math.max(
          MIN_LEFT_RAIL_PX,
          Math.min(MAX_LEFT_RAIL_PX, dragStartRef.current.width + deltaX)
        );
        setLeftRailWidth(Math.round(next));
      } else if (resizingSide === "RIGHT_DOCK") {
        const next = Math.max(
          MIN_RIGHT_DOCK_PX,
          Math.min(MAX_RIGHT_DOCK_PX, dragStartRef.current.width - deltaX)
        );
        setRightDockWidth(Math.round(next));
      }
    };

    const onPointerUp = () => {
      setResizingSide(null);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [resizingSide]);

  function startResize(side: "LEFT_RAIL" | "RIGHT_DOCK", e: React.PointerEvent) {
    e.preventDefault();
    if (side === "LEFT_RAIL") {
      if (leftCollapsed) setLeftCollapsed(false);
      dragStartRef.current = { x: e.clientX, width: leftRailWidth };
    } else {
      if (rightCollapsed) setRightCollapsed(false);
      dragStartRef.current = { x: e.clientX, width: rightDockWidth };
    }
    setResizingSide(side);
  }

  function handleResizeArtboard(width: number, height: number) {
    setStyleGraph((prev) => ({
      ...prev,
      artboards: prev.artboards.map((ab) =>
        ab.id === activeArtboard.id ? { ...ab, width, height } : ab
      ),
    }));
  }

  function handleToggleSeamAllowance(id: string, enabled: boolean, cm = 1.0) {
    const nextSeams = { ...seamAllowanceCmById };
    if (!enabled || cm <= 0) {
      delete nextSeams[id];
    } else {
      nextSeams[id] = cm;
    }
    setSeamAllowanceCmById(nextSeams);

    const targetName = shapes.find((s) => s.id === id)?.name ?? id;
    const nextGraph = syncSeamAllowanceToStyleGraph(
      styleGraph,
      targetName,
      enabled,
      cm
    );
    setStyleGraph(nextGraph);
    recordUndoableState(shapes, selectedIds, nextSeams, nextGraph);
  }

  function applyFrontAndBackBlock(
    sheet: UserMeasurementSheet,
    replaceBothBoards = true
  ) {
    const derived = deriveBackMeasurements(sheet);
    setDraftSheet(derived);
    const built = generateFrontAndBackBlocks(derived, "ab-front", "ab-back");

    const kept = replaceBothBoards
      ? shapes.filter(
          (s) => s.artboardId !== "ab-front" && s.artboardId !== "ab-back"
        )
      : shapes;
    const nextShapes = [...kept, ...built.shapes];
    setShapes(nextShapes);

    const activeBoardShapeIds = built.shapes
      .filter((s) => s.artboardId === activeArtboard.id)
      .map((s) => s.id);
    setSelectedIds(activeBoardShapeIds);
    setIsolatedId(null);
    setActiveTool("select");
    setLastStampedBlock(`${derived.blockName} (Front + Auto Back)`);

    const regradedRows = built.pomRows.map((row) => ({
      ...row,
      gradedSizesCm: buildDynamicGradedSizes(styleGraph, {
        baseSizeCm: row.baseSizeCm,
        sizeKeys: parsedSizeKeys,
        stepCm: gradeStepCm,
      }),
    }));
    const existingCodes = new Set(regradedRows.map((r) => r.pomCode));
    const nextGraph: StyleGraph = {
      ...styleGraph,
      pomTable: [
        ...regradedRows,
        ...styleGraph.pomTable.filter((r) => !existingCodes.has(r.pomCode)),
      ],
    };
    setStyleGraph(nextGraph);
    recordUndoableState(
      nextShapes,
      activeBoardShapeIds,
      seamAllowanceCmById,
      nextGraph
    );
  }

  function handleSelectCatalogSilhouette(item: SilhouetteCatalogItem) {
    const preset = buildPresetSheetForCatalogItem(item);
    setSilhouetteQuery(item.name);
    applyFrontAndBackBlock(preset, true);
  }

  function handleSearchInputChange(value: string) {
    setSilhouetteQuery(value);
    const exactMatch = SILHOUETTE_CATALOG.find(
      (s) => s.name.toLowerCase() === value.trim().toLowerCase()
    );
    if (exactMatch) {
      const preset = buildPresetSheetForCatalogItem(exactMatch);
      applyFrontAndBackBlock(preset, true);
    }
  }

  function handleSaveCustomBlock() {
    const cleanName = draftSheet.blockName.trim() || "Custom Measurement Block";
    const derived = deriveBackMeasurements({ ...draftSheet, blockName: cleanName });
    const entry: SavedCustomBlock = {
      id: `custom-blk-${Date.now()}`,
      label: cleanName,
      sheet: derived,
    };
    setSavedBlocks((prev) => [entry, ...prev]);
    setLastStampedBlock(`Saved: ${cleanName}`);
  }

  function handleCsvFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      const parsed = parseMeasurementSheetCsv(text, draftSheet.category);
      setSilhouetteQuery(parsed.blockName);
      applyFrontAndBackBlock(parsed, true);
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function handleGarmentImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== "string") return;
      const dataUrl = reader.result;
      const silhouetteShape = await convertImageDataUrlToSilhouetteShape(dataUrl, {
        artboardId: activeArtboard.id,
        artboardWidth: activeArtboard.width,
        artboardHeight: activeArtboard.height,
        sourceLabel: file.name,
        fillHex: isLightTheme ? "#2f4538" : "#1e3a8a",
        strokeHex: isLightTheme ? "#1d211e" : "#38bdf8",
      });

      if (silhouetteShape) {
        const nextShapes = silhouetteOnlyOnUpload
          ? [
              ...shapes.filter((s) => s.artboardId !== activeArtboard.id),
              silhouetteShape,
            ]
          : [...shapes, silhouetteShape];
        setReferenceImage(
          silhouetteOnlyOnUpload
            ? null
            : {
                dataUrl,
                opacity: 0.25,
                scalePct: 80,
                fileName: file.name,
              }
        );
        setShapes(nextShapes);
        setSelectedIds([silhouetteShape.id]);
        setIsolatedId(null);
        setActiveTool("select");
        recordUndoableState(
          nextShapes,
          [silhouetteShape.id],
          seamAllowanceCmById,
          styleGraph
        );
        setLastStampedBlock(`Extracted silhouette from ${file.name}`);
      } else {
        setReferenceImage({
          dataUrl,
          opacity: 0.35,
          scalePct: 80,
          fileName: file.name,
        });
        setLastStampedBlock(`Loaded reference image (${file.name})`);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function handleSketchFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== "string") return;
      const dataUrl = reader.result;
      const rawSoftCopy = await convertSketchDataUrlToSoftCopyShape(dataUrl, {
        artboardId: activeArtboard.id,
        artboardWidth: activeArtboard.width,
        artboardHeight: activeArtboard.height,
        layerId: "layer-silhouette-trace",
        sourceLabel: file.name,
        fillHex: isLightTheme ? "#e3edf7" : "#1e3a8a",
        strokeHex: isLightTheme ? "#1e3a8a" : "#38bdf8",
        inkThreshold: sketchInkThreshold,
      });

      if (rawSoftCopy) {
        const polished = refineSoftCopyShape(rawSoftCopy, {
          smoothPasses: 2,
          maxAnchors: 32,
          symmetrizeHorizontal: true,
        });
        const nextShapes = [...shapes, polished];
        setReferenceImage(
          keepSketchUnderlay
            ? {
                dataUrl,
                opacity: 0.25,
                scalePct: 85,
                fileName: file.name,
              }
            : null
        );
        setShapes(nextShapes);
        setSelectedIds([polished.id]);
        setIsolatedId(null);
        setActiveTool("select");
        recordUndoableState(
          nextShapes,
          [polished.id],
          seamAllowanceCmById,
          styleGraph
        );
        setLastStampedBlock(`Converted sketch to soft copy: ${polished.name}`);
      } else {
        setLastStampedBlock(`Could not extract sketch vector from ${file.name}`);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function handleRefineSelectedSoftCopy() {
    if (selectedIds.length === 0) return;
    const targetSet = new Set(selectedIds);
    const nextShapes = shapes.map((sh) =>
      targetSet.has(sh.id)
        ? refineSoftCopyShape(sh, {
            smoothPasses: 2,
            maxAnchors: 32,
            symmetrizeHorizontal: true,
          })
        : sh
    );
    setShapes(nextShapes);
    recordUndoableState(nextShapes, selectedIds, seamAllowanceCmById, styleGraph);
    setLastStampedBlock("Refined soft-copy vector anchors");
  }

  function updateMetricField(
    field: keyof UserMeasurementSheet,
    rawInputValue: number
  ) {
    const safeVal = Number.isNaN(rawInputValue) ? 0 : Math.max(0, rawInputValue);
    const nextCm = displayUnitToCm(safeVal, unit);
    const updated = deriveBackMeasurements({
      ...draftSheet,
      [field]: nextCm,
    });
    setDraftSheet(updated);
    const built = generateFrontAndBackBlocks(updated, "ab-front", "ab-back");
    const nextShapes = [
      ...shapes.filter(
        (s) => s.artboardId !== "ab-front" && s.artboardId !== "ab-back"
      ),
      ...built.shapes,
    ];
    setShapes(nextShapes);
    recordUndoableState(
      nextShapes,
      selectedIds,
      seamAllowanceCmById,
      styleGraph
    );
    setLastStampedBlock(`${updated.blockName} (Front + Auto Back Updated)`);
  }

  function handleClearArtboard() {
    const nextShapes = shapes.filter((s) => s.artboardId !== activeArtboard.id);
    setShapes(nextShapes);
    setSelectedIds([]);
    setIsolatedId(null);
    recordUndoableState(nextShapes, [], seamAllowanceCmById, styleGraph);
  }

  function handleSelectShape(id: string | null, additive = false) {
    if (!id) {
      setSelectedIds([]);
      return;
    }

    if (activeTool === "eyedropper") {
      const clicked = shapes.find((s) => s.id === id);
      if (clicked) {
        const sampled = extractVisualStyle(clicked);
        const recipients =
          selectedIds.length > 0 && !selectedIds.includes(id)
            ? selectedIds
            : [id];
        const nextShapes = applyVisualStyleToIds(shapes, recipients, sampled);
        const nextSel = expandSelectionWithGroups(nextShapes, recipients);
        setShapes(nextShapes);
        setSelectedIds(nextSel);
        setActiveTool("select");
        recordUndoableState(
          nextShapes,
          nextSel,
          seamAllowanceCmById,
          styleGraph
        );
        setLastStampedBlock(
          `Eyedropper applied (${sampled.fill}${
            sampled.dashArray ? ` • dash ${sampled.dashArray}` : ""
          }) to ${recipients.length} piece(s)`
        );
        return;
      }
    }

    if (activeTool === "magic_wand_select") {
      const clicked = shapes.find((s) => s.id === id);
      if (clicked) {
        const boardList = shapes.filter((s) => s.artboardId === activeArtboard.id);
        const matches = findMagicWandMatches(boardList, clicked);
        const matchedIds = expandSelectionWithGroups(
          shapes,
          matches.map((m) => m.id)
        );
        setSelectedIds(matchedIds);
        setLastStampedBlock(
          `Magic Wand selected ${matchedIds.length} matching piece(s)`
        );
        return;
      }
    }

    const groupMembers =
      activeTool === "direct_select"
        ? [id]
        : expandSelectionWithGroups(shapes, [id]);

    setSelectedIds((prev) => {
      if (!additive) return groupMembers;
      const allPresent = groupMembers.every((gid) => prev.includes(gid));
      if (allPresent) {
        const dropSet = new Set(groupMembers);
        return prev.filter((item) => !dropSet.has(item));
      }
      return Array.from(new Set([...prev, ...groupMembers]));
    });
  }

  function handleSelectMany(ids: string[]) {
    setSelectedIds(
      activeTool === "direct_select" ? ids : expandSelectionWithGroups(shapes, ids)
    );
  }

  function handleCreateShape(newShape: GarmentShape) {
    const nextShapes = [...shapes, newShape];
    setShapes(nextShapes);
    setSelectedIds([newShape.id]);
    setActiveTool("select");
    recordUndoableState(
      nextShapes,
      [newShape.id],
      seamAllowanceCmById,
      styleGraph
    );
  }

  function handleMoveShape(id: string, dx: number, dy: number) {
    const effectiveIds = expandSelectionWithGroups(
      shapes,
      selectedIds.includes(id) ? selectedIds : [id]
    );
    const movingGroup = new Set(effectiveIds);
    setShapes((prev) =>
      prev.map((sh) =>
        movingGroup.has(sh.id) && !sh.locked
          ? { ...sh, x: (sh.x ?? 0) + dx, y: (sh.y ?? 0) + dy }
          : sh
      )
    );
  }

  function handleUpdateAnchors(shapeId: string, anchors: AnchorNode[]) {
    const nextShapes = shapes.map((sh) =>
      sh.id === shapeId ? { ...sh, anchors } : sh
    );
    setShapes(nextShapes);
    recordUndoableState(
      nextShapes,
      selectedIds,
      seamAllowanceCmById,
      styleGraph
    );
  }

  function handleUpdateShapeById(id: string, patch: Partial<GarmentShape>) {
    const nextShapes = shapes.map((sh) =>
      sh.id === id ? { ...sh, ...patch } : sh
    );
    setShapes(nextShapes);
    recordUndoableState(
      nextShapes,
      selectedIds,
      seamAllowanceCmById,
      styleGraph
    );
  }

  function handleUpdateSelectedPatch(patch: Partial<GarmentShape>) {
    if (selectedIds.length === 0) return;
    const nextShapes = shapes.map((sh) =>
      selectedIds.includes(sh.id) ? { ...sh, ...patch } : sh
    );
    setShapes(nextShapes);
    recordUndoableState(
      nextShapes,
      selectedIds,
      seamAllowanceCmById,
      styleGraph
    );
  }

  function handleSampleColor(color: string) {
    handleUpdateSelectedPatch({ fill: color });
    setActiveTool("select");
  }

  function handleApplySwatch(swatch: FabricSwatchSpec) {
    if (selectedIds.length === 0) return;
    const inferredKind = inferFabricPatternKind(
      swatch.id,
      `${swatch.name} ${swatch.fabricQuality}`
    );
    setActivePatternKind(inferredKind);
    const nextShapes = shapes.map((sh) =>
      selectedIds.includes(sh.id)
        ? {
            ...sh,
            fill: swatch.hex,
            swatchId: swatch.id,
            dashArray: resolveStitchBrushDash(sh.stitchPreset, sh.dashArray),
          }
        : sh
    );
    setShapes(nextShapes);
    recordUndoableState(
      nextShapes,
      selectedIds,
      seamAllowanceCmById,
      styleGraph
    );
  }

  function handleAddPomRow(row: PomGradeRow) {
    const nextGraph: StyleGraph = {
      ...styleGraph,
      pomTable: [
        {
          ...row,
          gradedSizesCm:
            Object.keys(row.gradedSizesCm).length > 0
              ? row.gradedSizesCm
              : buildDynamicGradedSizes(styleGraph, {
                  baseSizeCm: row.baseSizeCm,
                  sizeKeys: parsedSizeKeys,
                  stepCm: gradeStepCm,
                }),
        },
        ...styleGraph.pomTable.filter((r) => r.pomCode !== row.pomCode),
      ],
    };
    setStyleGraph(nextGraph);
    recordUndoableState(shapes, selectedIds, seamAllowanceCmById, nextGraph);
  }

  function handlePathOp(op: PathOperationKind, targetShapeId?: string) {
    if (op === "KNIFE_SPLIT_H" || op === "KNIFE_SPLIT_V") {
      const targetId = targetShapeId ?? selectedIds[0];
      const target = shapes.find((s) => s.id === targetId);
      if (!target) return;
      const splitPair = splitShapeWithKnife(
        target,
        op === "KNIFE_SPLIT_H" ? "HORIZONTAL" : "VERTICAL"
      );
      if (!splitPair) return;
      const nextShapes = [
        ...shapes.filter((s) => s.id !== target.id),
        ...splitPair,
      ];
      const nextIds = splitPair.map((p) => p.id);
      setShapes(nextShapes);
      setSelectedIds(nextIds);
      recordUndoableState(nextShapes, nextIds, seamAllowanceCmById, styleGraph);
      setLastStampedBlock(`Knife split ${target.name}`);
      return;
    }

    if (op === "OFFSET_IN" || op === "OFFSET_OUT") {
      if (selectedIds.length === 0) return;
      const delta = op === "OFFSET_OUT" ? 8 : -8;
      const targetSet = new Set(selectedIds);
      const nextShapes = shapes.map((s) =>
        targetSet.has(s.id) ? offsetShapeGeometry(s, delta) : s
      );
      setShapes(nextShapes);
      recordUndoableState(nextShapes, selectedIds, seamAllowanceCmById, styleGraph);
      setLastStampedBlock(`${op === "OFFSET_OUT" ? "Offset +8px" : "Offset -8px"}`);
      return;
    }

    if (op === "SIMPLIFY") {
      if (selectedIds.length === 0) return;
      const targetSet = new Set(selectedIds);
      const nextShapes = shapes.map((s) =>
        targetSet.has(s.id) && s.anchors
          ? { ...s, anchors: simplifyAnchorsList(s.anchors) }
          : s
      );
      setShapes(nextShapes);
      recordUndoableState(nextShapes, selectedIds, seamAllowanceCmById, styleGraph);
      setLastStampedBlock("Simplified path anchors");
      return;
    }

    if (op === "JOIN") {
      if (selectedIds.length < 2) return;
      const pair = shapes.filter((s) => selectedIds.includes(s.id)).slice(0, 2);
      if (pair.length < 2) return;
      const joined = joinTwoOpenPaths(pair[0], pair[1]);
      if (!joined) return;
      const dropIds = new Set(pair.map((p) => p.id));
      const nextShapes = [
        ...shapes.filter((s) => !dropIds.has(s.id)),
        joined,
      ];
      setShapes(nextShapes);
      setSelectedIds([joined.id]);
      recordUndoableState(nextShapes, [joined.id], seamAllowanceCmById, styleGraph);
      setLastStampedBlock(`Joined ${joined.name}`);
      return;
    }

    if (selectedIds.length < 2) return;
    const targets = shapes.filter((s) => selectedIds.includes(s.id));
    if (targets.length < 2) return;
    const boolResult = applyBooleanOperation(targets, op);
    const dropIds = new Set(targets.map((t) => t.id));
    const nextShapes = [
      ...shapes.filter((s) => !dropIds.has(s.id)),
      ...boolResult,
    ];
    const nextIds = boolResult.map((b) => b.id);
    setShapes(nextShapes);
    setSelectedIds(nextIds);
    recordUndoableState(nextShapes, nextIds, seamAllowanceCmById, styleGraph);
    setLastStampedBlock(`Boolean ${op.toLowerCase()}`);
  }

  function handleBooleanOp(op: BooleanOp) {
    handlePathOp(op);
  }

  function handleExportSvg() {
    const boardShapes = shapes.filter(
      (s) => s.artboardId === activeArtboard.id && s.visible
    );
    const body = boardShapes
      .map((s) => {
        const x = s.x ?? 0;
        const y = s.y ?? 0;
        const w = Math.max(4, Math.abs(s.w ?? 40));
        const h = Math.max(4, Math.abs(s.h ?? 40));
        if (s.kind === "ellipse") {
          return `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2}" ry="${
            h / 2
          }" fill="${s.fill}" stroke="${s.stroke}" stroke-width="${s.strokeWidth}" />`;
        }
        return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${
          s.cornerRadius ?? 0
        }" fill="${s.fill}" stroke="${s.stroke}" stroke-width="${s.strokeWidth}" />`;
      })
      .join("\n");
    const svgText = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${activeArtboard.width} ${activeArtboard.height}">${body}</svg>`;
    const blob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${styleGraph.styleCode}-${activeArtboard.kind.toLowerCase()}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleExportTechPack() {
    const fileName = triggerTechPackDownload(
      styleGraph,
      seamAllowanceCmById,
      50
    );
    setLastStampedBlock(`Exported ${fileName}`);
  }

  function handleSelectTool(tool: SketchToolId) {
    if (tool === "snap_toggle") {
      setSnapEnabled((v) => !v);
      return;
    }
    if (tool === "mirror_toggle") {
      setMirrorEnabled((v) => !v);
      return;
    }

    if (tool === "shape_builder" && selectedIds.length >= 2) {
      handleBooleanOp("UNION");
      setLastStampedBlock("Merged Shapes");
      return;
    }

    if (tool === "join") {
      handlePathOp("JOIN");
      return;
    }

    const result = executeInstantToolAction({
      tool,
      shapes,
      selectedIds,
      artboardId: activeArtboard.id,
      artboardWidth: activeArtboard.width,
    });

    if (result.handled) {
      const nextShapes = result.nextShapes ?? shapes;
      const nextIds = result.nextSelectedIds ?? selectedIds;
      let nextGraph = styleGraph;
      if (result.nextShapes) {
        setShapes(nextShapes);
        nextGraph = syncToolActionToStyleGraph({
          prevGraph: styleGraph,
          tool,
          createdShapes: nextShapes,
          gradeOptions: {
            sizeKeys: parsedSizeKeys,
            stepCm: gradeStepCm,
          },
        });
        setStyleGraph(nextGraph);
      }
      if (result.nextSelectedIds) setSelectedIds(nextIds);
      if (result.nextActiveTool) setActiveTool(result.nextActiveTool);
      if (result.statusMessage) setLastStampedBlock(result.statusMessage);
      if (result.nextShapes) {
        recordUndoableState(nextShapes, nextIds, seamAllowanceCmById, nextGraph);
      }
      return;
    }

    setActiveTool(tool);
  }

  const shellSurface = isLightTheme
    ? "border-[#dcd5c7] bg-[#f7f4ee] text-[#1d211e]"
    : "border-slate-800 bg-slate-900 text-slate-100";
  const tabInactive = isLightTheme
    ? "border-[#cfc6b6] bg-[#ffffff] text-[#5d554b] hover:bg-[#efe9dd]"
    : "border-slate-800 bg-slate-950 text-slate-400 hover:bg-slate-800";
  const tabActive = isLightTheme
    ? "border-[#2f4538] bg-[#2f4538] text-[#f7f5f0]"
    : "border-emerald-500 bg-emerald-600 text-white";
  const blockChip = isLightTheme
    ? "border-amber-700/40 bg-amber-100 text-amber-950 hover:bg-amber-200"
    : "border-amber-500/30 bg-amber-950/30 text-amber-200 hover:bg-amber-900/40";
  const builderBtnClass = isLightTheme
    ? "rounded-md border border-[#1f3b2c] bg-[#1f3b2c] px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs hover:bg-[#162b20]"
    : "rounded-md border border-emerald-500/60 bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-600";
  const panelToggleClass = isLightTheme
    ? "rounded border border-[#b8b0a2] bg-white px-2 py-0.5 text-[11px] font-medium text-[#1d211e] hover:bg-[#efe9dd]"
    : "rounded border border-slate-600/60 bg-slate-800/70 px-2 py-0.5 text-[11px] font-medium text-slate-100 hover:bg-slate-700";

  const showBackUnderlayOnBoard = activeArtboard.kind === "BACK_FLAT";
  const activePlacement = artboardPlacements[activeArtboard.id] ?? {
    offsetX: 0,
    offsetY: 0,
  };

  return (
    <section
      aria-label="AlgoSketch CAD Workspace"
      className={`flex h-full min-h-0 flex-col overflow-hidden rounded-xl border ${shellSurface}`}
    >
      <input
        ref={sketchInputRef}
        type="file"
        accept="image/*"
        onChange={handleSketchFileUpload}
        className="hidden"
      />
      <input
        ref={csvInputRef}
        type="file"
        accept=".csv,.txt,.tsv"
        onChange={handleCsvFileChange}
        className="hidden"
      />
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        onChange={handleGarmentImageUpload}
        className="hidden"
      />
      <input
        ref={projectJsonInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleLoadProjectJsonFile}
        className="hidden"
      />

      <AlgoSketchIllustratorBar
        artboardWidth={activeArtboard.width}
        artboardHeight={activeArtboard.height}
        selectedShape={selectedShape}
        onCreateShape={handleCreateShape}
        onReplaceShape={(updated) => handleUpdateShapeById(updated.id, updated)}
        onStatus={setLastStampedBlock}
        isLightTheme={isLightTheme}
      />

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-500/20 px-3 py-1.5 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {styleGraph.artboards.map((ab) => (
            <button
              key={ab.id}
              type="button"
              onClick={() => {
                setActiveArtboardId(ab.id);
                setSelectedIds([]);
                setIsolatedId(null);
              }}
              className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
                ab.id === activeArtboard.id ? tabActive : tabInactive
              }`}
            >
              {ab.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setShowNewDocBar((v) => !v)}
            className={panelToggleClass}
          >
            {showNewDocBar ? "Hide New Doc / Boards" : "New Doc / Artboards"}
          </button>
          <button
            type="button"
            onClick={() => setHomeModalMode("HOME")}
            className={panelToggleClass}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => setHomeModalMode("NEW_DOC")}
            className={panelToggleClass}
          >
            New Doc Modal
          </button>

          <button
            type="button"
            onClick={() => setShowAlignSmartBar((v) => !v)}
            className={panelToggleClass}
          >
            {showAlignSmartBar ? "Hide Align & Smart" : "Align & Smart"}
          </button>

          <button
            type="button"
            onClick={() => setShowBlockDrawer((v) => !v)}
            className={builderBtnClass}
          >
            {showBlockDrawer
              ? "Hide Silhouette & Spec Builder"
              : "+ 300 Silhouettes / cm-in Spec"}
          </button>

          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            className={`rounded-md border px-2 py-1 text-[11px] font-medium transition ${blockChip}`}
          >
            Upload Front/Back Image
          </button>

          <button
            type="button"
            onClick={() => setSilhouetteOnlyOnUpload((v) => !v)}
            className={panelToggleClass}
          >
            Sil Only: {silhouetteOnlyOnUpload ? "ON" : "OFF"}
          </button>

          <button
            type="button"
            onClick={() => sketchInputRef.current?.click()}
            className={`rounded-md border px-2 py-1 text-[11px] font-medium transition ${blockChip}`}
          >
            Sketch -&gt; Soft Copy
          </button>

          <button
            type="button"
            onClick={() => setKeepSketchUnderlay((v) => !v)}
            className={panelToggleClass}
          >
            Sketch Underlay: {keepSketchUnderlay ? "ON" : "OFF"}
          </button>

          <label className="flex items-center gap-1 font-mono text-[11px]">
            <span>Ink:</span>
            <input
              type="number"
              min={40}
              max={240}
              step={5}
              value={sketchInkThreshold}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (!Number.isNaN(v)) {
                  setSketchInkThreshold(Math.max(40, Math.min(240, v)));
                }
              }}
              aria-label="Sketch ink threshold"
              className="w-14 rounded border border-slate-500/40 bg-transparent px-1 py-0.5 text-[11px]"
            />
          </label>

          <button
            type="button"
            onClick={handleRefineSelectedSoftCopy}
            disabled={selectedIds.length === 0}
            className={`${panelToggleClass} disabled:opacity-40`}
          >
            Refine Soft Copy
          </button>

          <button
            type="button"
            onClick={() => csvInputRef.current?.click()}
            className={`rounded-md border px-2 py-1 text-[11px] font-medium transition ${blockChip}`}
          >
            Import Spec CSV
          </button>

          {savedBlocks.map((sb) => (
            <button
              key={sb.id}
              type="button"
              onClick={() => applyFrontAndBackBlock(sb.sheet, true)}
              className={
                isLightTheme
                  ? "rounded-md border border-sky-700/40 bg-sky-100 px-2 py-0.5 text-[11px] font-semibold text-sky-950 hover:bg-sky-200"
                  : "rounded-md border border-sky-500/40 bg-sky-950/40 px-2 py-0.5 text-[11px] font-medium text-sky-200 hover:bg-sky-900/50"
              }
            >
              + {sb.label}
            </button>
          ))}

          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            className={`${panelToggleClass} disabled:opacity-40`}
          >
            Undo
          </button>

          <button
            type="button"
            onClick={handleRedo}
            disabled={!canRedo}
            className={`${panelToggleClass} disabled:opacity-40`}
          >
            Redo
          </button>

          <button
            type="button"
            onClick={handleCopySelected}
            disabled={selectedIds.length === 0}
            className={`${panelToggleClass} disabled:opacity-40`}
          >
            Copy
          </button>

          <button
            type="button"
            onClick={() => handlePasteClipboard("OFFSET")}
            disabled={clipboardShapes.length === 0}
            className={`${panelToggleClass} disabled:opacity-40`}
          >
            Paste
          </button>

          <button
            type="button"
            onClick={handleDuplicateSelected}
            disabled={selectedIds.length === 0}
            className={`${panelToggleClass} disabled:opacity-40`}
          >
            Duplicate
          </button>

          <button
            type="button"
            onClick={() => setShowSelectFindBar((v) => !v)}
            className={panelToggleClass}
          >
            {showSelectFindBar ? "Hide Select & Find" : "Select / Find"}
          </button>

          <button
            type="button"
            onClick={() => setShowTransformMarksBar((v) => !v)}
            className={panelToggleClass}
          >
            {showTransformMarksBar ? "Hide Marks & Xform" : "Marks & Xform"}
          </button>

          <button
            type="button"
            onClick={() => setShowExportSuiteBar((v) => !v)}
            className={panelToggleClass}
          >
            {showExportSuiteBar ? "Hide Save & Export" : "Save & Export"}
          </button>

          <button
            type="button"
            onClick={handleDeleteSelected}
            disabled={selectedIds.length === 0}
            className={`${panelToggleClass} disabled:opacity-40`}
          >
            Delete Selected
          </button>

          <button
            type="button"
            onClick={handleClearArtboard}
            className={panelToggleClass}
          >
            Clear Board
          </button>

          <button
            type="button"
            onClick={handleExportTechPack}
            className={panelToggleClass}
          >
            Export BOM &amp; POM
          </button>

          <label className="flex items-center gap-1 font-mono text-[11px]">
            <span>Sizes:</span>
            <input
              type="text"
              value={sizeRunInput}
              onChange={(e) => setSizeRunInput(e.target.value)}
              aria-label="Style size run"
              className="w-28 rounded border border-slate-500/40 bg-transparent px-1.5 py-0.5 text-[11px]"
            />
          </label>

          <label className="flex items-center gap-1 font-mono text-[11px]">
            <span>Step(cm):</span>
            <input
              type="number"
              step="0.25"
              min="0.1"
              value={gradeStepCm}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                if (!Number.isNaN(v) && v > 0) setGradeStepCm(v);
              }}
              aria-label="Grade step in cm"
              className="w-16 rounded border border-slate-500/40 bg-transparent px-1.5 py-0.5 text-[11px]"
            />
          </label>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLeftCollapsed((c) => !c)}
            className={panelToggleClass}
          >
            {leftCollapsed ? "Show Tools" : "Hide Tools"}
          </button>
          <button
            type="button"
            onClick={() => setRightCollapsed((c) => !c)}
            className={panelToggleClass}
          >
            {rightCollapsed ? "Show Inspector" : "Hide Inspector"}
          </button>
          <span className="hidden xl:inline font-mono text-[11px] opacity-80">
            {styleGraph.styleCode} • {styleGraph.brand} • {styleGraph.season}
          </span>
        </div>
      </div>

      {showAlignSmartBar && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-500/20 px-3 py-1.5 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleAlign6Way("ALIGN_LEFT")}
              disabled={selectedIds.length < 2}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Left
            </button>
            <button
              type="button"
              onClick={() => handleAlign6Way("ALIGN_CENTER_H")}
              disabled={selectedIds.length < 2}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Center X
            </button>
            <button
              type="button"
              onClick={() => handleAlign6Way("ALIGN_RIGHT")}
              disabled={selectedIds.length < 2}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Right
            </button>
            <button
              type="button"
              onClick={() => handleAlign6Way("ALIGN_TOP")}
              disabled={selectedIds.length < 2}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Top
            </button>
            <button
              type="button"
              onClick={() => handleAlign6Way("ALIGN_MIDDLE_V")}
              disabled={selectedIds.length < 2}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Middle Y
            </button>
            <button
              type="button"
              onClick={() => handleAlign6Way("ALIGN_BOTTOM")}
              disabled={selectedIds.length < 2}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Bottom
            </button>
            <button
              type="button"
              onClick={() => handleDistributeAxis("DISTRIBUTE_H")}
              disabled={selectedIds.length < 3}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Dist H
            </button>
            <button
              type="button"
              onClick={() => handleDistributeAxis("DISTRIBUTE_V")}
              disabled={selectedIds.length < 3}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Dist V
            </button>
            <button
              type="button"
              onClick={handleMergeShapeBuilder}
              disabled={selectedIds.length < 2}
              className={`${builderBtnClass} disabled:opacity-40`}
            >
              Shape Builder Merge
            </button>
            <label className="flex items-center gap-1 font-mono">
              <span>Corner px:</span>
              <input
                type="number"
                min={0}
                max={120}
                value={liveCornerPx}
                onChange={(e) => {
                  const v = Number(e.target.value) || 0;
                  setLiveCornerPx(v);
                  if (selectedIds.length > 0) {
                    handleApplyLiveCornerWidget(v);
                  }
                }}
                aria-label="Live corner radius px"
                className="w-14 rounded border border-slate-500/40 bg-transparent px-1 py-0.5"
              />
            </label>
            <button
              type="button"
              onClick={() => setSmartGuidesEnabled((v) => !v)}
              className={panelToggleClass}
            >
              Smart Guides: {smartGuidesEnabled ? "ON" : "OFF"}
            </button>
          </div>

          <span className="font-mono text-[10px] opacity-75">
            {activeSmartGuides.length > 0
              ? `Snapped: ${activeSmartGuides.map((g) => g.label).join(", ")}`
              : `Guides: ${smartGuidesEnabled ? "Armed" : "Off"}`}
          </span>
        </div>
      )}

      {showNewDocBar && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-500/20 px-3 py-1.5 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <select
              aria-label="Document category preset"
              value={docPreset}
              onChange={(e) =>
                handlePresetChange(e.target.value as DocumentCategoryPreset)
              }
              className="rounded border border-slate-500/40 bg-transparent px-1.5 py-0.5 text-[11px]"
            >
              {Object.entries(DOCUMENT_CATEGORY_PRESETS).map(([key, val]) => (
                <option key={key} value={key}>
                  {val.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Artboard orientation"
              value={docOrientation}
              onChange={(e) =>
                handleOrientationChange(e.target.value as ArtboardOrientation)
              }
              className="rounded border border-slate-500/40 bg-transparent px-1.5 py-0.5 text-[11px]"
            >
              <option value="LANDSCAPE">Landscape</option>
              <option value="PORTRAIT">Portrait</option>
              <option value="SQUARE">Square</option>
            </select>

            <input
              type="text"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder="Doc title..."
              aria-label="New document title"
              className="w-24 rounded border border-slate-500/40 bg-transparent px-1.5 py-0.5 text-[11px]"
            />

            <label className="flex items-center gap-1 font-mono">
              <span>W:</span>
              <input
                type="number"
                value={docWidth}
                onChange={(e) => setDocWidth(Number(e.target.value) || 1120)}
                aria-label="Artboard width"
                className="w-16 rounded border border-slate-500/40 bg-transparent px-1 py-0.5"
              />
            </label>

            <label className="flex items-center gap-1 font-mono">
              <span>H:</span>
              <input
                type="number"
                value={docHeight}
                onChange={(e) => setDocHeight(Number(e.target.value) || 620)}
                aria-label="Artboard height"
                className="w-16 rounded border border-slate-500/40 bg-transparent px-1 py-0.5"
              />
            </label>

            <label className="flex items-center gap-1 font-mono">
              <span>Boards:</span>
              <input
                type="number"
                min={1}
                max={8}
                value={newDocPageCount}
                onChange={(e) =>
                  setNewDocPageCount(
                    Math.max(1, Math.min(8, Number(e.target.value) || 1))
                  )
                }
                aria-label="Number of artboards"
                className="w-12 rounded border border-slate-500/40 bg-transparent px-1 py-0.5"
              />
            </label>

            <label className="flex items-center gap-1 font-mono">
              <span>Bleed:</span>
              <input
                type="number"
                min={0}
                max={120}
                value={bleedPx}
                onChange={(e) => setBleedPx(Number(e.target.value) || 0)}
                aria-label="Bleed margin px"
                className="w-12 rounded border border-slate-500/40 bg-transparent px-1 py-0.5"
              />
            </label>

            <label className="flex items-center gap-1 font-mono">
              <span>Safe:</span>
              <input
                type="number"
                min={0}
                max={200}
                value={safeMarginPx}
                onChange={(e) => setSafeMarginPx(Number(e.target.value) || 0)}
                aria-label="Safe margin px"
                className="w-12 rounded border border-slate-500/40 bg-transparent px-1 py-0.5"
              />
            </label>

            <label className="flex items-center gap-1 font-mono">
              <span>Gutter:</span>
              <input
                type="number"
                min={12}
                max={240}
                value={artboardGutterPx}
                onChange={(e) =>
                  setArtboardGutterPx(Number(e.target.value) || 48)
                }
                aria-label="Artboard gutter px"
                className="w-12 rounded border border-slate-500/40 bg-transparent px-1 py-0.5"
              />
            </label>

            <button
              type="button"
              onClick={() => setShowMarginGuides((v) => !v)}
              className={panelToggleClass}
            >
              Guides: {showMarginGuides ? "ON" : "OFF"}
            </button>

            <button
              type="button"
              onClick={handleCreateNewDocumentLayout}
              className={builderBtnClass}
            >
              Apply New Doc
            </button>

            <button
              type="button"
              onClick={handleAddArtboard}
              className={panelToggleClass}
            >
              + Board
            </button>

            <button
              type="button"
              onClick={handleDuplicateActiveArtboard}
              className={panelToggleClass}
            >
              Dup Board
            </button>

            <button
              type="button"
              onClick={handleArrangeAllArtboards}
              className={panelToggleClass}
            >
              Arrange Boards
            </button>

            <input
              type="text"
              value={renameBoardInput}
              onChange={(e) => setRenameBoardInput(e.target.value)}
              placeholder="Rename board..."
              aria-label="Rename active artboard"
              className="w-24 rounded border border-slate-500/40 bg-transparent px-1.5 py-0.5 text-[11px]"
            />

            <button
              type="button"
              onClick={handleRenameActiveArtboard}
              disabled={!renameBoardInput.trim()}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Rename
            </button>
          </div>

          <span className="font-mono text-[10px] opacity-75">
            {showMarginGuides
              ? `Bleed ${bleedPx}px • Safe ${safeMarginPx}px • Offset (${activePlacement.offsetX},${activePlacement.offsetY})`
              : `Offset (${activePlacement.offsetX},${activePlacement.offsetY})`}
          </span>
        </div>
      )}

      {showExportSuiteBar && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-500/20 px-3 py-1.5 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleSaveProjectJson}
              className={builderBtnClass}
            >
              Save Project (.json)
            </button>
            <button
              type="button"
              onClick={() => projectJsonInputRef.current?.click()}
              className={blockChip}
            >
              Load Project (.json)
            </button>
            <button
              type="button"
              onClick={handlePrintTechPack}
              className={panelToggleClass}
            >
              Print / PDF Tech Pack
            </button>
            <button
              type="button"
              onClick={handleExportPng}
              className={panelToggleClass}
            >
              Export PNG
            </button>
            <button
              type="button"
              onClick={handleExportDxf}
              className={panelToggleClass}
            >
              Export DXF R12
            </button>
            <button
              type="button"
              onClick={handleExportSvg}
              className={panelToggleClass}
            >
              Export SVG
            </button>
          </div>
          <span className="font-mono text-[10px] opacity-75">
            Board: {activeArtboard.label} • Pieces:{" "}
            {
              canvasShapes.filter((s) => s.artboardId === activeArtboard.id)
                .length
            }
          </span>
        </div>
      )}

      {showSelectFindBar && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-500/20 px-3 py-1.5 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleCutSelected}
              disabled={selectedIds.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Cut
            </button>
            <button
              type="button"
              onClick={() => handlePasteClipboard("IN_FRONT")}
              disabled={clipboardShapes.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Paste Front
            </button>
            <button
              type="button"
              onClick={() => handlePasteClipboard("IN_BACK")}
              disabled={clipboardShapes.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Paste Back
            </button>
            <button
              type="button"
              onClick={() => handlePasteClipboard("ALL_ARTBOARDS")}
              disabled={clipboardShapes.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Paste All Boards
            </button>
            <button
              type="button"
              onClick={handleSelectInverse}
              className={panelToggleClass}
            >
              Inverse
            </button>
            <button
              type="button"
              onClick={() => handleSelectSame("FILL")}
              disabled={!selectedShape}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Same Fill
            </button>
            <button
              type="button"
              onClick={() => handleSelectSame("STITCH_DASH")}
              disabled={!selectedShape}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Same Stitch
            </button>
            <button
              type="button"
              onClick={handleSaveCurrentSelection}
              disabled={selectedIds.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Save Sel
            </button>
            {savedSelections.map((ss) => (
              <button
                key={ss.id}
                type="button"
                onClick={() => {
                  setActiveArtboardId(ss.artboardId);
                  setSelectedIds(ss.shapeIds);
                }}
                className={blockChip}
              >
                {ss.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={findText}
              onChange={(e) => setFindText(e.target.value)}
              placeholder="Find label / POM..."
              aria-label="Find text"
              className="w-32 rounded border border-slate-500/40 bg-transparent px-1.5 py-0.5 text-[11px]"
            />
            <input
              type="text"
              value={replaceText}
              onChange={(e) => setReplaceText(e.target.value)}
              placeholder="Replace with..."
              aria-label="Replace text"
              className="w-32 rounded border border-slate-500/40 bg-transparent px-1.5 py-0.5 text-[11px]"
            />
            <button
              type="button"
              onClick={handleApplyFindReplace}
              disabled={!findText.trim()}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Replace All
            </button>
          </div>
        </div>
      )}

      {showTransformMarksBar && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-500/20 px-3 py-1.5 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleFlipSelected("HORIZONTAL")}
              disabled={selectedIds.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Flip H
            </button>
            <button
              type="button"
              onClick={() => handleFlipSelected("VERTICAL")}
              disabled={selectedIds.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Flip V
            </button>
            <label className="flex items-center gap-1 font-mono">
              <span>Angle°:</span>
              <input
                type="number"
                value={angleInputDeg}
                onChange={(e) => setAngleInputDeg(Number(e.target.value) || 0)}
                aria-label="Rotation angle in degrees"
                className="w-16 rounded border border-slate-500/40 bg-transparent px-1 py-0.5"
              />
            </label>
            <button
              type="button"
              onClick={handleApplyRotationDeg}
              disabled={selectedIds.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Apply Angle
            </button>
            <label className="flex items-center gap-1 font-mono">
              <span>Corner px:</span>
              <input
                type="number"
                min={0}
                max={64}
                value={cornerRadiusInputPx}
                onChange={(e) =>
                  setCornerRadiusInputPx(Number(e.target.value) || 0)
                }
                aria-label="Corner radius in pixels"
                className="w-14 rounded border border-slate-500/40 bg-transparent px-1 py-0.5"
              />
            </label>
            <button
              type="button"
              onClick={handleApplyCornerRadius}
              disabled={selectedIds.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Round
            </button>
            <button
              type="button"
              onClick={() => handleApplyWarp("ARCH_UP")}
              disabled={selectedIds.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Arch Up
            </button>
            <button
              type="button"
              onClick={() => handleApplyWarp("BULGE")}
              disabled={selectedIds.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Bulge
            </button>
            <button
              type="button"
              onClick={() => setOutlineMode((v) => !v)}
              className={panelToggleClass}
            >
              Outline: {outlineMode ? "ON" : "OFF"}
            </button>
            <button
              type="button"
              onClick={() => setZoomPct(100)}
              className={panelToggleClass}
            >
              Fit 100%
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleInsertPatternMark("GRAINLINE")}
              className={blockChip}
            >
              + Grainline
            </button>
            <button
              type="button"
              onClick={() => handleInsertPatternMark("NOTCH")}
              className={blockChip}
            >
              + Notch
            </button>
            <button
              type="button"
              onClick={() => handleInsertPatternMark("DRILL_HOLE")}
              className={blockChip}
            >
              + Drill Hole
            </button>
          </div>
        </div>
      )}

      {showBlockDrawer && (
        <SilhouetteSpecDrawer
          genderFilter={genderFilter}
          onGenderFilterChange={setGenderFilter}
          silhouetteQuery={silhouetteQuery}
          onSearchInputChange={handleSearchInputChange}
          filteredCatalog={filteredCatalog}
          onSelectCatalogSilhouette={handleSelectCatalogSilhouette}
          unit={unit}
          onUnitChange={setUnit}
          draftSheet={draftSheet}
          onBlockNameChange={(name) =>
            setDraftSheet((prev) => ({ ...prev, blockName: name }))
          }
          onUpdateMetricField={updateMetricField}
          onSyncFrontAndBack={() => applyFrontAndBackBlock(draftSheet, true)}
          onSaveCustomBlock={handleSaveCustomBlock}
          referenceImage={referenceImage}
          showBackUnderlayOnBoard={showBackUnderlayOnBoard}
          onUpdateReferenceImage={setReferenceImage}
          isLightTheme={isLightTheme}
        />
      )}

      <AlgoSketchMainToolBar
        activeTool={activeTool}
        onSelectTool={handleSelectTool}
        selectedCount={selectedIds.length}
        zoomPct={zoomPct}
        onZoomChange={setZoomPct}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid((v) => !v)}
        showRulers={showRulers}
        onToggleRulers={() => setShowRulers((v) => !v)}
        snapEnabled={snapEnabled}
        onToggleSnap={() => setSnapEnabled((v) => !v)}
        mirrorEnabled={mirrorEnabled}
        onToggleMirror={() => setMirrorEnabled((v) => !v)}
        showPrintTiles={showPrintTiles}
        onTogglePrintTiles={() => setShowPrintTiles((v) => !v)}
        onDeleteSelected={handleDeleteSelected}
        onClearBoard={handleClearArtboard}
        isLightTheme={isLightTheme}
      />

      <AlgoSketchControlBar
        activeTool={activeTool}
        onSelectTool={handleSelectTool}
        selectedShape={selectedShape}
        selectedCount={selectedIds.length}
        zoomPct={zoomPct}
        onZoomChange={setZoomPct}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid((v) => !v)}
        showRulers={showRulers}
        onToggleRulers={() => setShowRulers((v) => !v)}
        snapEnabled={snapEnabled}
        onToggleSnap={() => setSnapEnabled((v) => !v)}
        mirrorEnabled={mirrorEnabled}
        onToggleMirror={() => setMirrorEnabled((v) => !v)}
        showPrintTiles={showPrintTiles}
        onTogglePrintTiles={() => setShowPrintTiles((v) => !v)}
        artboardSize={{
          width: activeArtboard.width,
          height: activeArtboard.height,
        }}
        onResizeArtboard={handleResizeArtboard}
        onUpdateShape={handleUpdateSelectedPatch}
        onBooleanOp={handleBooleanOp}
        onExportSvg={handleExportSvg}
        isLightTheme={isLightTheme}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {!leftCollapsed && (
          <div
            style={{ width: `${leftRailWidth}px` }}
            className="flex h-full min-h-0 shrink-0 overflow-hidden"
          >
            <AlgoSketchToolRail
              activeTool={activeTool}
              onSelectTool={handleSelectTool}
              isLightTheme={isLightTheme}
            />
          </div>
        )}

        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize left tool rail"
          title="Drag to resize tool rail (double-click to toggle)"
          onPointerDown={(e) => startResize("LEFT_RAIL", e)}
          onDoubleClick={() => setLeftCollapsed((c) => !c)}
          className={`w-1.5 shrink-0 cursor-col-resize transition ${
            resizingSide === "LEFT_RAIL"
              ? "bg-amber-500"
              : "bg-slate-500/30 hover:bg-amber-500/70"
          }`}
        />

        <AlgoSketchCanvas
          artboard={activeArtboard}
          shapes={canvasShapes}
          selectedIds={selectedIds}
          isolatedId={isolatedId}
          activeTool={activeTool}
          zoomPct={zoomPct}
          onZoomChange={setZoomPct}
          showGrid={showGrid}
          showRulers={showRulers}
          snapEnabled={snapEnabled}
          mirrorEnabled={mirrorEnabled}
          showPrintTiles={showPrintTiles}
          seamAllowanceCmById={seamAllowanceCmById}
          referenceImage={referenceImage}
          onSelectShape={handleSelectShape}
          onSelectMany={handleSelectMany}
          onIsolateShape={setIsolatedId}
          onCreateShape={handleCreateShape}
          onUpdateShape={handleUpdateShapeById}
          onMoveShape={handleMoveShape}
          onUpdateAnchors={handleUpdateAnchors}
          onPathOp={handlePathOp}
          onSampleColor={handleSampleColor}
          onCursorMove={setCursorPt}
          isLightTheme={isLightTheme}
        />

        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize right inspector dock"
          title="Drag to resize inspector dock (double-click to toggle)"
          onPointerDown={(e) => startResize("RIGHT_DOCK", e)}
          onDoubleClick={() => setRightCollapsed((c) => !c)}
          className={`w-1.5 shrink-0 cursor-col-resize transition ${
            resizingSide === "RIGHT_DOCK"
              ? "bg-amber-500"
              : "bg-slate-500/30 hover:bg-amber-500/70"
          }`}
        />

        {!rightCollapsed && (
          <div
            style={{ width: `${rightDockWidth}px` }}
            className="flex h-full min-h-0 shrink-0 overflow-hidden"
          >
            <AlgoSketchRightDock
              styleGraph={styleGraph}
              shapes={shapes}
              selectedIds={selectedIds}
              seamAllowanceCmById={seamAllowanceCmById}
              onToggleSeamAllowance={handleToggleSeamAllowance}
              onSelectShape={handleSelectShape}
              onUpdateShape={handleUpdateShapeById}
              onApplySwatch={handleApplySwatch}
              onAddPomRow={handleAddPomRow}
              onGroupSelected={handleGroupSelected}
              onUngroupSelected={handleUngroupSelected}
              onArrangeSelected={handleArrangeSelected}
              isLightTheme={isLightTheme}
            />
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-500/20 px-3 py-1.5 font-mono text-[11px] opacity-85">
        <span className="truncate">
          Tool: {activeTool} • Unit: {unit} • Selected: {selectedIds.length} •
          Panels: {leftCollapsed ? "Tools Hidden" : `${leftRailWidth}px`} /{" "}
          {rightCollapsed ? "Dock Hidden" : `${rightDockWidth}px`}
          {activePatternKind !== "NONE" ? ` • Pattern: ${activePatternKind}` : ""}
          {outlineMode ? " • Outline" : ""}
          {isolatedId ? " • Isolated" : ""}
          {lastStampedBlock ? ` • Block: ${lastStampedBlock}` : ""}
        </span>
        <span className="shrink-0">
          {cursorPt ? `X: ${cursorPt.x} px, Y: ${cursorPt.y} px` : "Ready"} • Zoom:{" "}
          {zoomPct}%
        </span>
      </div>

      {homeModalMode && (
        <AlgoSketchHomeModal
          mode={homeModalMode}
          onClose={() => setHomeModalMode(null)}
          onSwitchMode={setHomeModalMode}
          onCreateDocument={handleCreateNewDocument}
          onOpenRecentStyle={handleOpenRecentStyle}
          isLightTheme={isLightTheme}
        />
      )}
    </section>
  );
}