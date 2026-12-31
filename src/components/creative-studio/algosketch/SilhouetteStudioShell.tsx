"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import AlgoSketchCanvas from "./AlgoSketchCanvas";
import AlgoSketchContextMenu from "./AlgoSketchContextMenu";
import AlgoSketchControlBar from "./AlgoSketchControlBar";
import AlgoSketchHomeModal, {
  NewDocumentConfig,
  RecentStyleEntry,
} from "./AlgoSketchHomeModal";
import AlgoSketchIllustratorBar from "./AlgoSketchIllustratorBar";
import AlgoSketchRightDock from "./AlgoSketchRightDock";
import AlgoSketchToolRail from "./AlgoSketchToolRail";
import StudioSecondaryToolbars from "./StudioSecondaryToolbars";
import { buildPhase2PresetShape } from "./canvasShapeBuilders";
import { SpotInkChannel } from "./colorQuantizerOps";
import { traceImageDataUrlToVectorShapes } from "./imageToVectorTraceOps";
import CloudStudioModal from "./CloudStudioModal";
import { ActiveDesignSpec, CloudRenderResponse, requestCloudStudioRender, serializeCanvasToSvg } from "../../../services/creative-studio/CloudStudioClient";
import { ALL_PHASE2_SHAPE_PRESETS } from "./registries/shapePrimitivesRegistry";
import {
  ArtboardOrientation,
  ArtboardPlacement,
  DocumentCategoryPreset,
} from "./artboardManagerOps";
import {
  FlipAxis,
  PatternMarkKind,
  WarpPreset,
} from "./apparelCadMarks";
import {
  buildPresetSheetForCatalogItem,
  DEFAULT_MEASUREMENT_SHEETS,
  deriveBackMeasurements,
  generateFrontAndBackBlocks,
  MeasurementUnit,
  SILHOUETTE_CATALOG,
  UserMeasurementSheet,
} from "./blockGenerator";
import {
  PastePlacementMode,
  SavedSelectionSet,
  SelectSameAttribute,
} from "./clipboardAndSelectionOps";
import {
  executeStudioContextMenuAction,
  getContextTargetIds,
  TransformOpKind,
} from "./contextMenuExecutor";
import {
  buildContextMenuItems,
  ContextMenuActionId,
  ContextHoverZone,
  ContextMenuState,
} from "./contextMenuResolver";
import {
  ArrangeDirection,
  buildCompoundKnockoutShape,
  expandSelectionWithGroups,
  getIsolatedGroupIds,
  syncSymbolInstanceShapes,
} from "./groupLayerOps";
import {
  createHistoryState,
  pushHistorySnapshot,
  redoHistory,
  StudioHistoryState,
  undoHistory,
} from "./historyManager";
import {
  AlignEdgeMode,
  applyLiveCornerRadiusWidget,
  computeSmartGuides,
  DistributeAxisMode,
  getShapeBounds,
} from "./smartAlignAndShapeOps";
import {
  buildColorwayMatrix,
  DEFAULT_PRINT_REPEAT_CONFIG,
  FabricPatternKind,
  inferFabricPatternKind,
  inferFamilyForPatternKind,
  MOTIFS_BY_FAMILY,
  MotifFamilyId,
  PrintFinishId,
  PrintRepeatConfig,
  RepeatLayoutMode,
} from "./patternFillAndBrushes";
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
import {
  addStudioArtboard,
  applyDocOrientationChange,
  applyDocPresetChange,
  arrangeAllStudioArtboards,
  createNewDocumentLayout,
  createStudioNewDocument,
  duplicateStudioActiveArtboard,
  openStudioRecentStyle,
  renameStudioActiveArtboard,
  StudioArtboardDocDeps,
} from "./studioArtboardDocOps";
import {
  addStudioBomRow,
  deleteStudioBomRow,
  updateStudioBomRow,
  addStudioPomRow,
  alignStudio6Way,
  applyStudioFrontAndBackBlock,
  applyStudioLiveCornerWidget,
  applyStudioSwatch,
  clearStudioArtboard,
  createStudioShape,
  distributeStudioAxis,
  executeStudioBooleanOp,
  executeStudioPathOp,
  handleStudioSearchInputChange,
  mergeStudioShapeBuilder,
  moveStudioShape,
  refineStudioSelectedSoftCopy,
  sampleStudioColor,
  saveStudioCustomBlock,
  selectStudioCatalogSilhouette,
  selectStudioMany,
  selectStudioShape,
  StudioBlockPathDeps,
  StudioSavedBlockEntry,
  updateStudioAnchors,
  updateStudioMetricField,
  updateStudioSelectedPatch,
  updateStudioShapeById,
} from "./studioBlockPathOps";
import {
  exportStudioDxf,
  exportStudioPng,
  exportStudioSvg,
  exportStudioTechPack,
  importStudioCsvFile,
  loadStudioProjectJsonFile,
  printStudioTechPack,
  saveStudioProjectJson,
  StudioImportExportDeps,
  uploadStudioGarmentImage,
  uploadStudioSketchFile,
} from "./studioImportExportOps";
import {
  applyStudioCornerRadius,
  applyStudioFindReplace,
  applyStudioRotationDeg,
  applyStudioWarp,
  arrangeStudioSelected,
  convertStudioTextToOutlines,
  copyStudioSelected,
  cutStudioSelected,
  deleteStudioSelected,
  duplicateStudioSelected,
  flipStudioSelected,
  groupStudioSelected,
  insertStudioPatternMark,
  nudgeStudioSelected,
  pasteStudioClipboard,
  saveStudioCurrentSelection,
  selectStudioInverse,
  selectStudioSame,
  StudioSelectionTransformDeps,
  ungroupStudioSelected,
} from "./studioSelectionTransformOps";
import {
  dispatchStudioShellMenuCommand,
  resizeStudioShellArtboard,
  selectStudioShellTool,
  StudioShellCommandDeps,
  toggleStudioShellSeamAllowance,
} from "./studioShellCommandOps";
import {
  buildDynamicGradedSizes,
} from "./techPackSync";
import { useStudioKeyboardShortcuts } from "./useStudioKeyboardShortcuts";
import { PathOperationKind } from "./vectorPathOps";

export interface ShellMenuCommand {
  id: number;
  action:
    | "OPEN_NEW_DOC"
    | "SET_TOOL"
    | "UNDO"
    | "REDO"
    | "DELETE_SELECTED"
    | "CLEAR_BOARD"
    | "EXPORT_BOM"
    | "TOGGLE_SNAP"
    | "TOGGLE_MIRROR"
    | "TOGGLE_GRID"
    | "TOGGLE_RULERS"
    | "TOGGLE_TILES"
    | "ZOOM_100";
  tool?: SketchToolId;
}

interface SilhouetteStudioShellProps {
  initialStyleGraph?: StyleGraph;
  isLightTheme?: boolean;
  menuCommand?: ShellMenuCommand | null;
  onMenuCommandHandled?: (msg: string) => void;
}

type ResizeTarget = "LEFT_RAIL" | "RIGHT_DOCK" | null;

const MIN_LEFT_RAIL_PX = 64;
const MAX_LEFT_RAIL_PX = 200;
const DEFAULT_LEFT_RAIL_PX = 84;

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
  menuCommand = null,
  onMenuCommandHandled,
}: SilhouetteStudioShellProps) {
  const [styleGraph, setStyleGraph] = useState<StyleGraph>(
    () => initialStyleGraph ?? buildDefaultStyleGraph()
  );
  const [activeArtboardId, setActiveArtboardId] = useState<string>(
    () => (initialStyleGraph?.artboards[0] ?? DEFAULT_ARTBOARDS[0]).id
  );
  const [shapes, setShapes] = useState<GarmentShape[]>(
    () => initialStyleGraph?.shapes ?? buildDefaultStyleGraph().shapes
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [previousSelectionIds, setPreviousSelectionIds] = useState<string[]>([]);
  const [isolatedId, setIsolatedId] = useState<string | null>(null);
  const [isolatedGroupId, setIsolatedGroupId] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<SketchToolId>("select");
  const [zoomPct, setZoomPct] = useState<number>(100);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showRulers, setShowRulers] = useState<boolean>(true);
  const [showGuides, setShowGuides] = useState<boolean>(true);
  const [guidesLocked, setGuidesLocked] = useState<boolean>(false);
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
  const [printRepeatConfig, setPrintRepeatConfig] =
    useState<PrintRepeatConfig>(DEFAULT_PRINT_REPEAT_CONFIG);
  const [extractedSpots, setExtractedSpots] = useState<SpotInkChannel[]>([]);
  const [outlineMode, setOutlineMode] = useState<boolean>(false);
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [lastTransformAction, setLastTransformAction] =
    useState<TransformOpKind | null>(null);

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
  const lastMenuCmdIdRef = useRef<number>(0);

  const [showIllustratorBar, setShowIllustratorBar] = useState<boolean>(false);
  const [showMotifPickerBar, setShowMotifPickerBar] = useState<boolean>(false);
  const [showPrintsBar, setShowPrintsBar] = useState<boolean>(true);
  const [showCloudModal, setShowCloudModal] = useState<boolean>(false);
  const [isCloudLoading, setIsCloudLoading] = useState<boolean>(false);
  const [lastRenderResponse, setLastRenderResponse] = useState<CloudRenderResponse | null>(null);

  async function handleCloudRenderRequest() {
    setIsCloudLoading(true);
    setShowCloudModal(true);
    try {
      const artboardW = activeArtboard.width || 1120;
      const artboardH = activeArtboard.height || 620;
      const artboardLabel = activeArtboard.label || "Front Flat";
      const activeBlockName =
        draftSheet.blockName || styleGraph.styleName || "Active Garment Block";

      const svgContent = await serializeCanvasToSvg(
        canvasShapes,
        artboardW,
        artboardH
      );

      const sheetRec = draftSheet as unknown as Record<string, unknown>;
      const metricsSummary: Array<{ label: string; value: string }> = [];
      for (const [k, v] of Object.entries(sheetRec)) {
        if (
          k !== "blockName" &&
          typeof v === "number" &&
          Number.isFinite(v)
        ) {
          const cleanLabel = k
            .replace(/Cm$/i, "")
            .replace(/([A-Z])/g, " $1")
            .trim();
          metricsSummary.push({
            label: cleanLabel.charAt(0).toUpperCase() + cleanLabel.slice(1),
            value: `${v} ${unit}`,
          });
        }
      }

      const colorsUsed = Array.from(
        new Set(
          canvasShapes
            .flatMap((s) => [s.fill, s.stroke])
            .filter(
              (c): c is string =>
                Boolean(c) && c !== "none" && !c.startsWith("rgba(")
            )
        )
      );

      const baseFabricShape = canvasShapes.find(
        (s) => s.fill && s.fill !== "none" && !s.fill.startsWith("rgba(")
      );
      const colorHex = baseFabricShape?.fill || colorsUsed[0] || "#3b82f6";

      const motifs = canvasShapes
        .filter(
          (s) =>
            typeof (s as unknown as Record<string, unknown>).assetUrl === "string"
        )
        .map((s) => {
          const rec = s as unknown as Record<string, unknown>;
          return {
            shapeId: s.id,
            kind: "print",
            assetUrl: rec.assetUrl as string | undefined,
            position: { x: s.x || 0, y: s.y || 0 },
            size: { w: s.w || 120, h: s.h || 120 },
            rotation: 0,
          };
        });

      const designSpec: ActiveDesignSpec = {
        styleCode: styleGraph.styleCode,
        styleName: styleGraph.styleName,
        blockName: activeBlockName,
        artboardId: activeArtboard.id,
        artboardLabel,
        artboardWidth: artboardW,
        artboardHeight: artboardH,
        unit,
        sizeRun: parsedSizeKeys,
        gradeStepCm,
        metricsSummary,
        shapeCount: canvasShapes.length,
        seamCount: Object.keys(seamAllowanceCmById).length,
        colorsUsed,
        motifCount: motifs.length,
      };

      const metricsText = metricsSummary
        .slice(0, 6)
        .map((m) => `${m.label}: ${m.value}`)
        .join(", ");

      const prompt = `Render garment design "${activeBlockName}" (Style ${styleGraph.styleCode}, ${styleGraph.category}, ${artboardLabel}) with color ${colorHex}, ${canvasShapes.length} vector pattern/trim shapes, sizes ${parsedSizeKeys.join("/")}${metricsText ? `, measurements: ${metricsText}` : ""}.`;

      const response = await requestCloudStudioRender({
        styleId: styleGraph.styleCode || activeArtboard.id,
        blockName: activeBlockName,
        svgContent,
        designSpec,
        prompt,
        motifs,
        fabric: {
          id: "active-block-fabric",
          name: `${activeBlockName} Fabric`,
          colorHex,
          textureHint: "jersey",
          gsm: 180,
        },
        options: {
          renderMode: "ghost_mannequin",
          lighting: "studio_soft",
          resolution: 1024,
        },
      });
      setLastRenderResponse(response);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Cloud render failed";
      setLastRenderResponse({
        renderJobId: "error",
        status: "failed",
        error: msg,
      });
    } finally {
      setIsCloudLoading(false);
    }
  }
  const [motifCategoryFilter, setMotifCategoryFilter] = useState<string>("ALL");
  const [showBlockDrawer, setShowBlockDrawer] = useState<boolean>(false);
  const [showMoreActionsBar, setShowMoreActionsBar] = useState<boolean>(false);
  const [genderFilter, setGenderFilter] = useState<GenderFilter>("ALL");
  const [silhouetteQuery, setSilhouetteQuery] = useState<string>("");
  const [unit, setUnit] = useState<MeasurementUnit>("cm");
  const [draftSheet, setDraftSheet] = useState<UserMeasurementSheet>(
    DEFAULT_MEASUREMENT_SHEETS.DROP_SHOULDER_TEE
  );
  const [savedBlocks, setSavedBlocks] = useState<StudioSavedBlockEntry[]>([]);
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
  const printTileInputRef = useRef<HTMLInputElement | null>(null);
  const [aiPrintPrompt, setAiPrintPrompt] = useState<string>("");
  const [isAiPrinting, setIsAiPrinting] = useState<boolean>(false);
  const projectJsonInputRef = useRef<HTMLInputElement | null>(null);

  const [historyState, setHistoryState] = useState<StudioHistoryState>(() =>
    createHistoryState({
      shapes: initialStyleGraph?.shapes ?? buildDefaultStyleGraph().shapes,
      selectedIds: [],
      seamAllowanceCmById: {},
      styleGraph: initialStyleGraph ?? buildDefaultStyleGraph(),
    })
  );

  function updateSelection(nextIds: string[]) {
    if (selectedIds.length > 0) {
      setPreviousSelectionIds(selectedIds);
    }
    setSelectedIds(nextIds);
  }

  function handleCanvasContextMenu(
    e: React.MouseEvent,
    shape: GarmentShape | null,
    hoverZone?: ContextHoverZone
  ) {
    e.preventDefault();
    if (shape && !selectedIds.includes(shape.id)) {
      updateSelection([shape.id]);
    }
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      targetShape: shape,
      hoverZone,
    });
  }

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
    const visiblePool = getIsolatedGroupIds(shapes, isolatedGroupId);
    if (!outlineMode) return visiblePool;
    return visiblePool.map((sh) => ({
      ...sh,
      fill: "transparent",
      strokeWidth: Math.max(1.5, sh.strokeWidth || 1.5),
    }));
  }, [shapes, isolatedGroupId, outlineMode]);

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

  function getArtboardDocDeps(): StudioArtboardDocDeps {
    return {
      styleGraph,
      activeArtboard,
      shapes,
      selectedIds,
      seamAllowanceCmById,
      docPreset,
      docOrientation,
      docTitle,
      docWidth,
      docHeight,
      newDocPageCount,
      bleedPx,
      safeMarginPx,
      artboardGutterPx,
      renameBoardInput,
      artboardPlacements,
      setStyleGraph,
      setActiveArtboardId,
      setShapes,
      setSelectedIds,
      setIsolatedId,
      setSeamAllowanceCmById,
      setHomeModalMode,
      setDocPreset,
      setDocOrientation,
      setDocTitle,
      setDocWidth,
      setDocHeight,
      setBleedPx,
      setSafeMarginPx,
      setRenameBoardInput,
      setArtboardPlacements,
      setLastStampedBlock,
      recordUndoableState,
    };
  }

  function getImportExportDeps(): StudioImportExportDeps {
    return {
      styleGraph,
      activeArtboard,
      shapes,
      canvasShapes,
      selectedIds,
      seamAllowanceCmById,
      sizeRunInput,
      gradeStepCm,
      draftSheet,
      silhouetteOnlyOnUpload,
      keepSketchUnderlay,
      sketchInkThreshold,
      isLightTheme,
      setStyleGraph,
      setActiveArtboardId,
      setShapes,
      updateSelection,
      setSelectedIds,
      setIsolatedId,
      setSeamAllowanceCmById,
      setSizeRunInput,
      setGradeStepCm,
      setActiveTool: (t) => setActiveTool(t),
      setSilhouetteQuery,
      setReferenceImage,
      setLastStampedBlock,
      recordUndoableState,
      applyFrontAndBackBlock: (sheet, replaceBoth = true) =>
        applyStudioFrontAndBackBlock(sheet, replaceBoth, getBlockPathDeps()),
    };
  }

  function getSelectionTransformDeps(): StudioSelectionTransformDeps {
    return {
      shapes,
      selectedIds,
      selectedShape,
      clipboardShapes,
      savedSelections,
      findText,
      replaceText,
      angleInputDeg,
      cornerRadiusInputPx,
      activeArtboard,
      styleGraph,
      seamAllowanceCmById,
      isolatedId,
      cursorPt,
      isLightTheme,
      setShapes,
      setSelectedIds,
      updateSelection,
      setIsolatedId,
      setStyleGraph,
      setClipboardShapes,
      setSavedSelections,
      setLastStampedBlock,
      recordUndoableState,
    };
  }

  function getBlockPathDeps(): StudioBlockPathDeps {
    return {
      shapes,
      selectedIds,
      activeArtboard,
      styleGraph,
      seamAllowanceCmById,
      isolatedId,
      activeTool,
      draftSheet,
      unit,
      parsedSizeKeys,
      gradeStepCm,
      setShapes,
      setSelectedIds,
      setPreviousSelectionIds,
      updateSelection,
      setIsolatedId,
      setActiveTool,
      setStyleGraph,
      setDraftSheet,
      setSilhouetteQuery,
      setSavedBlocks,
      setContextMenu: (val) => setContextMenu(val),
      setActivePatternKind,
      setSeamAllowanceCmById,
      setSnapEnabled,
      setMirrorEnabled,
      setLastStampedBlock,
      recordUndoableState,
    };
  }

  function getShellCommandDeps(): StudioShellCommandDeps {
    return {
      shapes,
      selectedIds,
      activeArtboard,
      styleGraph,
      seamAllowanceCmById,
      parsedSizeKeys,
      gradeStepCm,
      snapEnabled,
      mirrorEnabled,
      showGrid,
      showRulers,
      showPrintTiles,
      setShapes,
      setSelectedIds,
      setActiveTool: (t) => setActiveTool(t),
      setStyleGraph,
      setSeamAllowanceCmById,
      setSnapEnabled,
      setMirrorEnabled,
      setShowGrid,
      setShowRulers,
      setShowPrintTiles,
      setZoomPct,
      setHomeModalMode,
      setLastStampedBlock,
      recordUndoableState,
      handleUndo,
      handleRedo,
      handleDeleteSelected: (overrideShape) =>
        deleteStudioSelected(overrideShape, getSelectionTransformDeps()),
      handleClearArtboard: () => clearStudioArtboard(getBlockPathDeps()),
      handleExportTechPack: () => exportStudioTechPack(getImportExportDeps()),
      handlePathOp: (op, targetShapeId) =>
        executeStudioPathOp(op, targetShapeId, getBlockPathDeps()),
      handleBooleanOp: (op) =>
        executeStudioBooleanOp(op, getBlockPathDeps()),
      onMenuCommandHandled,
    };
  }

  function applyPrintConfigToGarment(
    nextCfg: PrintRepeatConfig,
    addToColorPlate = false
  ) {
    setPrintRepeatConfig(nextCfg);
    const aopSwatchId = `aop-${nextCfg.patternKind.toLowerCase()}-${Date.now()}`;
    const targetIds =
      selectedIds.length > 0
        ? selectedIds
        : shapes
            .filter(
              (s) =>
                s.artboardId === activeArtboard.id &&
                /torso|body|front|back|sleeve/i.test(s.name)
            )
            .map((s) => s.id);

    if (targetIds.length > 0) {
      const targetSet = new Set(targetIds);
      const nextShapes = shapes.map((sh) =>
        targetSet.has(sh.id)
          ? {
              ...sh,
              fill: nextCfg.primaryHex,
              swatchId: aopSwatchId,
            }
          : sh
      );
      setShapes(nextShapes);
      recordUndoableState(nextShapes, selectedIds, seamAllowanceCmById, styleGraph);
    }

    if (addToColorPlate) {
      const label =
        nextCfg.customLabel ||
        `AOP · ${nextCfg.patternKind.replaceAll("_", " ")}`;
      const inferredStructure: FabricSwatchSpec["structure"] =
        nextCfg.family === "GEO_STRIPE_CHECK" ||
        nextCfg.patternKind === "PLAID_CHECK" ||
        nextCfg.patternKind === "HOUNDSTOOTH_TARTAN" ||
        nextCfg.patternKind === "STRIPES_H" ||
        nextCfg.patternKind === "STRIPES_V"
          ? "WOVEN"
          : "KNIT";
      const finishLabel = nextCfg.finish.replaceAll("_", " ");
      const newSwatch: FabricSwatchSpec = {
        id: aopSwatchId,
        name: label,
        pantoneCode: `AOP-${nextCfg.repeatMode}`,
        hex: nextCfg.primaryHex,
        fabricQuality: `${inferredStructure} AOP · ${finishLabel} (${nextCfg.tileSizePx}px)`,
        composition: inferredStructure === "WOVEN" ? "100% Cotton Woven / Denim" : "100% Cotton Knit",
        structure: inferredStructure,
        gsm: inferredStructure === "WOVEN" ? 220 : 180,
        warpShrinkagePct: 3,
        weftShrinkagePct: 3,
        stretchPct: inferredStructure === "WOVEN" ? 4 : 12,
      };
      setStyleGraph((prev) => ({
        ...prev,
        swatches: [newSwatch, ...prev.swatches],
      }));
      setLastStampedBlock(`Added "${label}" to Color Plate & applied to body`);
    } else {
      setLastStampedBlock(
        `Applied ${nextCfg.patternKind.replaceAll("_", " ")} (${nextCfg.repeatMode})`
      );
    }
  }

  async function handleVectorizeDataUrlToCanvas(
    dataUrl: string,
    cleanName: string
  ) {
    const traced = await traceImageDataUrlToVectorShapes({
      dataUrl,
      artboardId: activeArtboard.id,
      targetX: Math.round(activeArtboard.width * 0.42),
      targetY: Math.round(activeArtboard.height * 0.30),
      targetWidthPx: 150,
      maxColors: 5,
      sourceLabel: cleanName,
    });
    setExtractedSpots(traced.spots);
    if (traced.shapes.length > 0) {
      const nextShapes = [...shapes, ...traced.shapes];
      const nextIds = traced.shapes.map((s) => s.id);
      setShapes(nextShapes);
      updateSelection(nextIds);
      recordUndoableState(nextShapes, nextIds, seamAllowanceCmById, styleGraph);
      setLastStampedBlock(
        `Traced "${cleanName}" into ${traced.shapes.length} editable vector layers`
      );
    }
  }

  function handleRecolorSpotInk(oldHex: string, newHex: string) {
    const fromHex = oldHex.toUpperCase();
    const toHex = newHex.toUpperCase();
    const nextShapes = shapes.map((sh) => {
      if (sh.fill.toUpperCase() === fromHex) {
        return {
          ...sh,
          fill: toHex,
          stroke: sh.stroke.toUpperCase() === fromHex ? toHex : sh.stroke,
        };
      }
      return sh;
    });
    setShapes(nextShapes);
    setExtractedSpots((prev) =>
      prev.map((sp) => (sp.hex.toUpperCase() === fromHex ? { ...sp, hex: toHex } : sp))
    );
    recordUndoableState(nextShapes, selectedIds, seamAllowanceCmById, styleGraph);
    setLastStampedBlock(`Recolored spot ink ${fromHex} -> ${toHex}`);
  }

  async function compressDataUrlForVision(
    dataUrl: string,
    maxSide = 768
  ): Promise<string> {
    return await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const w0 = img.naturalWidth || maxSide;
        const h0 = img.naturalHeight || maxSide;
        const scale = Math.min(1, maxSide / Math.max(w0, h0));
        const w = Math.max(64, Math.round(w0 * scale));
        const h = Math.max(64, Math.round(h0 * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.75));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  function buildFallbackCadFlatShapes(
    cleanName: string,
    artboardId: string,
    artboardW: number,
    artboardH: number
  ): GarmentShape[] {
    const boxW = 280;
    const boxH = Math.min(410, Math.round(artboardH * 0.70));
    const ox = Math.round((artboardW - boxW) / 2);
    const oy = Math.round((artboardH - boxH) / 2);
    const gid = `cad-fallback-${Date.now()}`;
    const px = (nx: number) => Math.round(ox + (nx / 1000) * boxW);
    const py = (ny: number) => Math.round(oy + (ny / 1000) * boxH);

    const bodyAnchors: AnchorNode[] = [
      { id: `${gid}-p1`, point: { x: px(390), y: py(125) }, smooth: false },
      { id: `${gid}-p2`, point: { x: px(500), y: py(175) }, smooth: false },
      { id: `${gid}-p3`, point: { x: px(610), y: py(125) }, smooth: false },
      { id: `${gid}-p4`, point: { x: px(865), y: py(255) }, smooth: false },
      { id: `${gid}-p5`, point: { x: px(795), y: py(435) }, smooth: false },
      { id: `${gid}-p6`, point: { x: px(695), y: py(380) }, smooth: false },
      { id: `${gid}-p7`, point: { x: px(710), y: py(905) }, smooth: false },
      { id: `${gid}-p8`, point: { x: px(290), y: py(905) }, smooth: false },
      { id: `${gid}-p9`, point: { x: px(305), y: py(380) }, smooth: false },
      { id: `${gid}-p10`, point: { x: px(205), y: py(435) }, smooth: false },
      { id: `${gid}-p11`, point: { x: px(135), y: py(255) }, smooth: false },
    ];

    const collarAnchors: AnchorNode[] = [
      { id: `${gid}-c1`, point: { x: px(390), y: py(125) }, smooth: false },
      { id: `${gid}-c2`, point: { x: px(488), y: py(88) }, smooth: false },
      { id: `${gid}-c3`, point: { x: px(500), y: py(175) }, smooth: false },
      { id: `${gid}-c4`, point: { x: px(512), y: py(88) }, smooth: false },
      { id: `${gid}-c5`, point: { x: px(610), y: py(125) }, smooth: false },
      { id: `${gid}-c6`, point: { x: px(555), y: py(215) }, smooth: false },
      { id: `${gid}-c7`, point: { x: px(500), y: py(180) }, smooth: false },
      { id: `${gid}-c8`, point: { x: px(445), y: py(215) }, smooth: false },
    ];

    const placketAnchors: AnchorNode[] = [
      { id: `${gid}-pl1`, point: { x: px(482), y: py(175) }, smooth: false },
      { id: `${gid}-pl2`, point: { x: px(518), y: py(175) }, smooth: false },
      { id: `${gid}-pl3`, point: { x: px(518), y: py(410) }, smooth: false },
      { id: `${gid}-pl4`, point: { x: px(482), y: py(410) }, smooth: false },
    ];

    return [
      {
        id: `${gid}-body`,
        artboardId,
        layerId: "layer-base-block",
        groupId: gid,
        name: `${cleanName} · Garment Body & Sleeves`,
        kind: "path",
        anchors: bodyAnchors,
        closed: true,
        x: 0,
        y: 0,
        w: boxW,
        h: boxH,
        fill: "#F8FAFC",
        stroke: "#1E293B",
        strokeWidth: 1.6,
        opacity: 1,
        locked: false,
        visible: true,
      },
      {
        id: `${gid}-collar`,
        artboardId,
        layerId: "layer-stitch-trim",
        groupId: gid,
        name: `${cleanName} · Collar & Neckline`,
        kind: "path",
        anchors: collarAnchors,
        closed: true,
        x: 0,
        y: 0,
        w: boxW,
        h: boxH,
        fill: "#FFFFFF",
        stroke: "#1E293B",
        strokeWidth: 1.4,
        opacity: 1,
        locked: false,
        visible: true,
      },
      {
        id: `${gid}-placket`,
        artboardId,
        layerId: "layer-stitch-trim",
        groupId: gid,
        name: `${cleanName} · Center Placket`,
        kind: "path",
        anchors: placketAnchors,
        closed: true,
        x: 0,
        y: 0,
        w: boxW,
        h: boxH,
        fill: "#FFFFFF",
        stroke: "#1E293B",
        strokeWidth: 1.2,
        opacity: 1,
        locked: false,
        visible: true,
      },
    ];
  }
  async function handleUploadGarmentPhotoToSilhouette(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fileName = file.name;
    const cleanName = fileName.replace(/\.[^.]+$/, "");
    e.target.value = "";

    const reader = new FileReader();
    reader.onload = async () => {
      const rawDataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!rawDataUrl) return;
      const dataUrl = await compressDataUrlForVision(rawDataUrl, 768);
      setLastStampedBlock(`Drafting CAD flat from "${cleanName}" via Vision AI...`);

      try {
        const res = await fetch("/api/algosketch/vision-silhouette", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageDataUrl: dataUrl }),
        });

        const data = await res.json();
        if (!res.ok) {
          const fallbackShapes = buildFallbackCadFlatShapes(cleanName, activeArtboard.id, activeArtboard.width, activeArtboard.height);
          const fIds = fallbackShapes.map((s) => s.id);
          setShapes((prev) => {
            const base = silhouetteOnlyOnUpload
              ? prev.filter((s) => s.artboardId !== activeArtboard.id)
              : prev;
            const merged = [...base, ...fallbackShapes];
            recordUndoableState(merged, fIds, seamAllowanceCmById, styleGraph);
            return merged;
          });
          updateSelection(fIds);
          setActiveTool("select");
          setLastStampedBlock(
            `Gemini busy (503) — inserted starter CAD parts for "${cleanName}" to redesign`
          );
          return;
        }

        const looks = Array.isArray(data?.looks) ? data.looks : [];
        if (looks.length === 0) {
          setLastStampedBlock(`No garments detected in "${cleanName}"`);
          return;
        }

        const lookCount = Math.min(4, looks.length);
        const totalAvailW = Math.round(activeArtboard.width * 0.78);
        const slotW = Math.round(totalAvailW / lookCount);
        const boxW = Math.min(260, Math.round(slotW * 0.82));
        const boxH = Math.round(activeArtboard.height * 0.76);
        const startX = Math.round(
          (activeArtboard.width - slotW * lookCount) / 2 + (slotW - boxW) / 2
        );
        const originY = Math.round(activeArtboard.height * 0.12);

        const createdShapes: GarmentShape[] = [];
        const stampBase = Date.now();

        looks
          .slice(0, 4)
          .forEach((look: Record<string, unknown>, lookIdx: number) => {
            const lookOriginX = startX + lookIdx * slotW;
            const lookTitle =
              typeof look.lookTitle === "string" && look.lookTitle.trim()
                ? look.lookTitle.trim()
                : `${cleanName} Look ${lookIdx + 1}`;
            const groupId = `cad-flat-${stampBase}-${lookIdx}`;
            const parts = Array.isArray(look.parts) ? look.parts : [];

            parts.forEach((part: Record<string, unknown>, pIdx: number) => {
              const pts = Array.isArray(part.points) ? part.points : [];
              if (pts.length < 2) return;
              const isClosed = part.closed !== false;
              const partType =
                typeof part.partType === "string" ? part.partType : "BODICE";
              const partName =
                typeof part.name === "string" && part.name.trim()
                  ? part.name.trim()
                  : `Part ${pIdx + 1}`;
              const fillHex =
                typeof part.fillHex === "string" && part.fillHex.startsWith("#")
                  ? part.fillHex
                  : "#FAF7F0";
              const strokeHex =
                typeof part.strokeHex === "string" &&
                part.strokeHex.startsWith("#")
                  ? part.strokeHex
                  : "#1E293B";

              const anchors: AnchorNode[] = pts.map(
                (pt: Record<string, unknown>, aIdx: number) => ({
                  id: `${groupId}-p${pIdx}-a${aIdx}`,
                  point: {
                    x: Math.round(
                      lookOriginX +
                        (Math.max(0, Math.min(1000, Number(pt.x) || 0)) / 1000) *
                          boxW
                    ),
                    y: Math.round(
                      originY +
                        (Math.max(0, Math.min(1000, Number(pt.y) || 0)) / 1000) *
                          boxH
                    ),
                  },
                  smooth: Boolean(pt.smooth),
                })
              );

              const isDetailLine =
                !isClosed ||
                partType === "PLACKET_LINE" ||
                partType === "SEAM_DETAIL" ||
                partType === "TRIM_RUFFLE";

              createdShapes.push({
                id: `${groupId}-shape-${pIdx}`,
                artboardId: activeArtboard.id,
                layerId: isDetailLine ? "layer-stitch-trim" : "layer-base-block",
                groupId,
                name: `${lookTitle} · ${partName}`,
                kind: "path",
                anchors,
                closed: isClosed,
                x: 0,
                y: 0,
                w: boxW,
                h: boxH,
                fill: isClosed ? fillHex : "transparent",
                stroke: strokeHex,
                strokeWidth: isDetailLine ? 1.2 : 1.6,
                dashArray: part.dashed ? "4 3" : undefined,
                opacity: 1,
                locked: false,
                visible: true,
              });
            });

            const buttons = Array.isArray(look.buttons) ? look.buttons : [];
            buttons.forEach((btn: Record<string, unknown>, bIdx: number) => {
              const bx = Math.round(
                lookOriginX +
                  (Math.max(0, Math.min(1000, Number(btn.x) || 500)) / 1000) *
                    boxW
              );
              const by = Math.round(
                originY +
                  (Math.max(0, Math.min(1000, Number(btn.y) || 200)) / 1000) *
                    boxH
              );
              const r = Math.max(3, Math.min(7, Number(btn.radius) || 4));
              const btnHex =
                typeof btn.colorHex === "string" &&
                btn.colorHex.startsWith("#")
                  ? btn.colorHex
                  : "#1E293B";
              createdShapes.push({
                id: `${groupId}-btn-${bIdx}`,
                artboardId: activeArtboard.id,
                layerId: "layer-stitch-trim",
                groupId,
                name: `${lookTitle} · Button ${bIdx + 1}`,
                kind: "ellipse",
                x: bx - r,
                y: by - r,
                w: r * 2,
                h: r * 2,
                fill: btnHex,
                stroke: "#0F172A",
                strokeWidth: 1,
                opacity: 1,
                locked: false,
                visible: true,
              });
            });
          });

        if (createdShapes.length > 0) {
          const newIds = createdShapes.map((s) => s.id);
          setShapes((prev) => {
            const base = silhouetteOnlyOnUpload
              ? prev.filter((s) => s.artboardId !== activeArtboard.id)
              : prev;
            const merged = [...base, ...createdShapes];
            recordUndoableState(merged, newIds, seamAllowanceCmById, styleGraph);
            return merged;
          });
          setReferenceImage(null);
          updateSelection(newIds);
          setIsolatedId(null);
          setActiveTool("select");
          setLastStampedBlock(
            `Drafted ${looks.length} CAD flat look(s) (${createdShapes.length} editable parts) from "${cleanName}"`
          );
        } else {
          setLastStampedBlock(`Vision returned empty CAD parts for "${cleanName}"`);
        }
      } catch (err) {
        const fallbackShapes = buildFallbackCadFlatShapes(cleanName, activeArtboard.id, activeArtboard.width, activeArtboard.height);
        const fIds = fallbackShapes.map((s) => s.id);
        setShapes((prev) => {
          const base = silhouetteOnlyOnUpload
            ? prev.filter((s) => s.artboardId !== activeArtboard.id)
            : prev;
          const merged = [...base, ...fallbackShapes];
          recordUndoableState(merged, fIds, seamAllowanceCmById, styleGraph);
          return merged;
        });
        updateSelection(fIds);
        setActiveTool("select");
        setLastStampedBlock(
          `Vision timed out (${err instanceof Error ? err.message : "busy"}) — inserted starter CAD parts`
        );
      }
    };
    reader.readAsDataURL(file);
  }
  function handleUploadPrintImageToArtwork(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) return;
      const cleanName = file.name.replace(/\.[^.]+$/, "");
      const nextCfg: PrintRepeatConfig = {
        ...printRepeatConfig,
        patternKind: "CUSTOM_IMAGE_AOP",
        customImageUrl: dataUrl,
        customLabel: `AOP · ${cleanName}`,
      };
      applyPrintConfigToGarment(nextCfg, true);
      void handleVectorizeDataUrlToCanvas(dataUrl, cleanName);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  async function handleGenerateAiPrintTile() {
    const promptText = aiPrintPrompt.trim() || "Seamless botanical block print textile pattern";
    setIsAiPrinting(true);
    try {
      const svgFallback = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><rect width="120" height="120" fill="${(printRepeatConfig ?? DEFAULT_PRINT_REPEAT_CONFIG).primaryHex}"/><circle cx="30" cy="30" r="14" fill="${(printRepeatConfig ?? DEFAULT_PRINT_REPEAT_CONFIG).accentHex}"/><circle cx="90" cy="90" r="14" fill="${(printRepeatConfig ?? DEFAULT_PRINT_REPEAT_CONFIG).accentHex}"/><polygon points="60,20 80,60 60,100 40,60" fill="${(printRepeatConfig ?? DEFAULT_PRINT_REPEAT_CONFIG).secondaryHex}" opacity="0.85"/></svg>`;
      const dataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(svgFallback)}`;
      const nextCfg: PrintRepeatConfig = {
        ...printRepeatConfig,
        patternKind: "CUSTOM_IMAGE_AOP",
        customImageUrl: dataUrl,
        customLabel: `AI Print · ${promptText.slice(0, 22)}`,
      };
      applyPrintConfigToGarment(nextCfg, true);
    } finally {
      setIsAiPrinting(false);
    }
  }
  function handlePathOp(op: PathOperationKind, targetShapeId?: string) {
    executeStudioPathOp(op, targetShapeId, getBlockPathDeps());
  }

  function handleStampPhase2Preset(presetId: string) {
    const built = buildPhase2PresetShape({
      presetId,
      artboardId: activeArtboard.id,
      pt: {
        x: Math.round(activeArtboard.width * 0.42),
        y: Math.round(activeArtboard.height * 0.35),
      },
      isLightTheme,
    });
    if (!built) return;
    const nextShapes = [...shapes, built];
    setShapes(nextShapes);
    updateSelection([built.id]);
    recordUndoableState(nextShapes, [built.id], seamAllowanceCmById, styleGraph);
    setLastStampedBlock(`Stamped ${built.name}`);
  }
  function handleCompoundKnockoutSelected() {
    if (selectedIds.length < 2) return;
    const knockout = buildCompoundKnockoutShape(
      shapes,
      selectedIds,
      activeArtboard.id
    );
    if (!knockout) return;
    const selectedSet = new Set(selectedIds);
    const remaining = shapes.filter((s) => !selectedSet.has(s.id));
    const nextShapes = [...remaining, knockout];
    setShapes(nextShapes);
    updateSelection([knockout.id]);
    recordUndoableState(nextShapes, [knockout.id], seamAllowanceCmById, styleGraph);
    setLastStampedBlock(`Created compound knockout (${selectedIds.length} shapes)`);
  }

  function handleToggleIsolateGroup() {
    if (isolatedGroupId) {
      setIsolatedGroupId(null);
      setLastStampedBlock("Exited group isolation");
      return;
    }
    const targetGrp = shapes.find(
      (s) => selectedIds.includes(s.id) && Boolean(s.groupId)
    )?.groupId;
    if (!targetGrp) return;
    setIsolatedGroupId(targetGrp);
    setLastStampedBlock(`Isolated group ${targetGrp}`);
  }

  function handleSyncSymbolInstances() {
    if (selectedIds.length !== 1) return;
    const nextShapes = syncSymbolInstanceShapes(shapes, selectedIds[0]);
    setShapes(nextShapes);
    recordUndoableState(nextShapes, selectedIds, seamAllowanceCmById, styleGraph);
    setLastStampedBlock("Synced symbol master & instances");
  }
  function handleBooleanOp(op: BooleanOp) {
    executeStudioBooleanOp(op, getBlockPathDeps());
  }

  function handleContextMenuAction(action: ContextMenuActionId) {
    const selDeps = getSelectionTransformDeps();
    const blkDeps = getBlockPathDeps();
    executeStudioContextMenuAction(action, {
      shapes,
      selectedIds,
      previousSelectionIds,
      selectedShape,
      menuShape: contextMenu?.targetShape ?? null,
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
      handleSelectInverse: () => selectStudioInverse(selDeps),
      handleSelectSame: (attr) => selectStudioSame(attr, selDeps),
      handleArrangeSelected: (dir, overrideShape) =>
        arrangeStudioSelected(dir, overrideShape, selDeps),
      handleGroupSelected: (overrideShape) =>
        groupStudioSelected(overrideShape, selDeps),
      handleUngroupSelected: (overrideShape) =>
        ungroupStudioSelected(overrideShape, selDeps),
      handleDuplicateSelected: (overrideShape) =>
        duplicateStudioSelected(overrideShape, selDeps),
      handleDeleteSelected: (overrideShape) =>
        deleteStudioSelected(overrideShape, selDeps),
      handlePathOp,
      handleRefineSelectedSoftCopy: () => refineStudioSelectedSoftCopy(blkDeps),
      handleExportSvg: () => exportStudioSvg(getImportExportDeps()),
    });
  }

  useStudioKeyboardShortcuts({
    activeTool,
    setActiveTool,
    selectedIds,
    updateSelection,
    isolatedId,
    setIsolatedId,
    homeModalMode,
    setHomeModalMode,
    setContextMenu: (val) => setContextMenu(val),
    leftCollapsed,
    rightCollapsed,
    setLeftCollapsed,
    setRightCollapsed,
    showRulers,
    setShowRulers,
    showGrid,
    setShowGrid,
    setMirrorEnabled,
    setZoomPct,
    setLastStampedBlock,
    handleUndo,
    handleRedo,
    handleGroupSelected: () =>
      groupStudioSelected(null, getSelectionTransformDeps()),
    handleUngroupSelected: () =>
      ungroupStudioSelected(null, getSelectionTransformDeps()),
    handleDuplicateSelected: () =>
      duplicateStudioSelected(null, getSelectionTransformDeps()),
    handleConvertSelectedTextToOutlines: () =>
      convertStudioTextToOutlines(getSelectionTransformDeps()),
    handlePathOp: (op) => handlePathOp(op),
    handleFlipSelected: (axis) =>
      flipStudioSelected(axis, getSelectionTransformDeps()),
    handleClearArtboard: () => clearStudioArtboard(getBlockPathDeps()),
    handleDeleteSelected: () =>
      deleteStudioSelected(null, getSelectionTransformDeps()),
    handleNudgeSelected: (dx, dy) =>
      nudgeStudioSelected(dx, dy, getSelectionTransformDeps()),
    handleArrangeSelected: (dir) =>
      arrangeStudioSelected(dir, null, getSelectionTransformDeps()),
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

  useEffect(() => {
    if (!menuCommand || menuCommand.id === lastMenuCmdIdRef.current) return;
    lastMenuCmdIdRef.current = menuCommand.id;
    dispatchStudioShellMenuCommand(menuCommand, getShellCommandDeps());
  });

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
    ? "rounded-md border border-[#1f3b2c] bg-[#1f3b2c] px-2 py-0.5 text-[11px] font-semibold text-white shadow-xs hover:bg-[#162b20]"
    : "rounded-md border border-emerald-500/60 bg-emerald-700 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-emerald-600";
  const panelToggleClass = isLightTheme
    ? "rounded border border-[#b8b0a2] bg-white px-2 py-0.5 text-[11px] font-medium text-[#1d211e] hover:bg-[#efe9dd]"
    : "rounded border border-slate-600/60 bg-slate-800/70 px-2 py-0.5 text-[11px] font-medium text-slate-100 hover:bg-slate-700";

  const showBackUnderlayOnBoard = activeArtboard.kind === "BACK_FLAT";
  const activePlacement = artboardPlacements[activeArtboard.id] ?? {
    offsetX: 0,
    offsetY: 0,
  };

  const contextMenuItems = useMemo(() => {
    if (!contextMenu) return [];
    return buildContextMenuItems({
      targetShape: contextMenu.targetShape,
      hoverZone: contextMenu.hoverZone,
      shapes,
      selectedIds,
      activeTool,
      isolatedId,
      canUndo,
      canRedo,
      canReselect: previousSelectionIds.length > 0,
      showRulers,
      showGuides,
      guidesLocked,
      showGrid,
      smartGuidesEnabled,
      hasTransformAgain: Boolean(lastTransformAction),
      hasClippingMaskSelected: shapes.some((s) => selectedIds.includes(s.id) && Boolean(s.isClipMask)),
      hasCompoundPathSelected: shapes.some((s) => selectedIds.includes(s.id) && Boolean(s.isCompoundPath)),
    });
  }, [
    contextMenu,
    shapes,
    selectedIds,
    activeTool,
    isolatedId,
    canUndo,
    canRedo,
    previousSelectionIds.length,
    showRulers,
    showGuides,
    guidesLocked,
    showGrid,
    smartGuidesEnabled,
    lastTransformAction,
  ]);

  return (
    <section
      aria-label="AlgoSketch CAD Workspace"
      className={`flex h-full min-h-0 flex-col overflow-hidden rounded-xl border ${shellSurface}`}
    >
      <input
        ref={sketchInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => uploadStudioSketchFile(e, getImportExportDeps())}
        className="hidden"
      />
      <input
        ref={csvInputRef}
        type="file"
        accept=".csv,.txt,.tsv"
        onChange={(e) => importStudioCsvFile(e, getImportExportDeps())}
        className="hidden"
      />
      <input
        ref={printTileInputRef}
        type="file"
        accept="image/*,.svg"
        onChange={handleUploadPrintImageToArtwork}
        className="hidden"
      />
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => void handleUploadGarmentPhotoToSilhouette(e)}
        className="hidden"
      />
      <input
        ref={projectJsonInputRef}
        type="file"
        accept=".json,application/json"
        onChange={(e) => loadStudioProjectJsonFile(e, getImportExportDeps())}
        className="hidden"
      />

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-500/20 px-2.5 py-1 text-xs">
        <div className="flex flex-wrap items-center gap-1">
          {styleGraph.artboards.map((ab) => (
            <button
              key={ab.id}
              type="button"
              onClick={() => {
                setActiveArtboardId(ab.id);
                updateSelection([]);
                setIsolatedId(null);
              }}
              className={`rounded border px-2 py-0.5 text-[11px] font-semibold transition ${
                ab.id === activeArtboard.id ? tabActive : tabInactive
              }`}
            >
              {ab.label}
            </button>
          ))}

          <span className="mx-0.5 opacity-25">|</span>

          <button
            type="button"
            onClick={() => setShowBlockDrawer((v) => !v)}
            className={builderBtnClass}
          >
            {showBlockDrawer ? "Hide Spec" : "+ Silhouettes"}
          </button>

          <button
            type="button"
            onClick={() => setShowMotifPickerBar((v) => !v)}
            className={showMotifPickerBar ? builderBtnClass : panelToggleClass}
          >
            {showMotifPickerBar ? "Hide Motifs" : "+ Motifs / Shapes"}
          </button>

          <button
            type="button"
            onClick={() => setShowPrintsBar((v) => !v)}
            className={showPrintsBar ? builderBtnClass : panelToggleClass}
          >
            {showPrintsBar ? "Hide Prints" : "Prints"}
          </button>
          <button
            type="button"
            onClick={handleCloudRenderRequest}
            className={`rounded border px-2 py-0.5 text-[11px] font-medium transition ${panelToggleClass}`}
          >
            Cloud Render
          </button>

          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            className={`rounded border px-2 py-0.5 text-[11px] font-medium transition ${blockChip}`}
          >
            Image
          </button>

          <button
            type="button"
            onClick={() => sketchInputRef.current?.click()}
            className={`rounded border px-2 py-0.5 text-[11px] font-medium transition ${blockChip}`}
          >
            Sketch
          </button>

          <button
            type="button"
            onClick={() => setShowIllustratorBar((v) => !v)}
            className={showIllustratorBar ? builderBtnClass : panelToggleClass}
          >
            Path &amp; Type
          </button>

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
            onClick={() => setShowMoreActionsBar((v) => !v)}
            className={panelToggleClass}
          >
            {showMoreActionsBar ? "Less" : "More"}
          </button>

          {savedBlocks.map((sb) => (
            <button
              key={sb.id}
              type="button"
              onClick={() =>
                applyStudioFrontAndBackBlock(sb.sheet, true, getBlockPathDeps())
              }
              className={
                isLightTheme
                  ? "rounded border border-sky-700/40 bg-sky-100 px-2 py-0.5 text-[11px] font-semibold text-sky-950 hover:bg-sky-200"
                  : "rounded border border-sky-500/40 bg-sky-950/40 px-2 py-0.5 text-[11px] font-medium text-sky-200 hover:bg-sky-900/50"
              }
            >
              + {sb.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setHomeModalMode("HOME")}
            className={panelToggleClass}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => setLeftCollapsed((c) => !c)}
            className={panelToggleClass}
          >
            {leftCollapsed ? "Tools" : "Hide Tools"}
          </button>
          <button
            type="button"
            onClick={() => setRightCollapsed((c) => !c)}
            className={panelToggleClass}
          >
            {rightCollapsed ? "Inspector" : "Hide Dock"}
          </button>
        </div>
      </div>

      {showMotifPickerBar && (
        <div className="flex shrink-0 flex-col gap-1.5 border-b border-slate-500/20 px-2.5 py-1.5 text-[11px]">
          <div className="flex flex-wrap items-center gap-1">
            {[
              "ALL",
              "Geometric",
              "Path & Callout",
              "Collars & Necklines",
              "Sleeves & Cuffs",
              "Pockets",
              "Plackets, Waistbands & Hems",
              "Badges & Motifs",
            ].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setMotifCategoryFilter(cat)}
                className={motifCategoryFilter === cat ? builderBtnClass : panelToggleClass}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="flex max-h-24 flex-wrap gap-1 overflow-y-auto pt-0.5">
            {ALL_PHASE2_SHAPE_PRESETS.filter(
              (p) => motifCategoryFilter === "ALL" || p.category === motifCategoryFilter
            ).map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleStampPhase2Preset(preset.id)}
                className={`rounded border px-2 py-0.5 text-[10px] font-medium transition ${blockChip}`}
              >
                + {preset.label}
              </button>
            ))}
          </div>
        </div>
      )}
      {showPrintsBar && (
        <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-slate-500/20 px-2.5 py-1.5 text-[11px]">
          <span className="font-semibold opacity-80">Prints:</span>
          <select
            value={(printRepeatConfig ?? DEFAULT_PRINT_REPEAT_CONFIG).family}
            onChange={(e) => {
              const fam = e.target.value as MotifFamilyId;
              const defaultKindByFam: Record<MotifFamilyId, FabricPatternKind> = {
                FLORAL_BOTANICAL: "DITSY_FLORAL",
                GEO_STRIPE_CHECK: "PLAID_CHECK",
                ANIMAL_CAMO: "BIG_CAT_SPOT",
                HERITAGE_RESIST: "PAISLEY_AJRAKH",
                ABSTRACT_NOVELTY: "ABSTRACT_CONVERSATIONAL",
              };
              applyPrintConfigToGarment({
                ...printRepeatConfig,
                family: fam,
                patternKind: defaultKindByFam[fam],
              });
            }}
            className={`rounded border px-2 py-0.5 text-[10px] ${panelToggleClass}`}
          >
            <option value="FLORAL_BOTANICAL">Floral &amp; Botanical</option>
            <option value="GEO_STRIPE_CHECK">Geometric, Stripes &amp; Checks</option>
            <option value="ANIMAL_CAMO">Animal &amp; Camouflage</option>
            <option value="HERITAGE_RESIST">Traditional, Heritage &amp; Resist-Dyed</option>
            <option value="ABSTRACT_NOVELTY">Abstract, Conversational &amp; Novelty</option>
          </select>

          <select
            value={(printRepeatConfig ?? DEFAULT_PRINT_REPEAT_CONFIG).patternKind}
            onChange={(e) => {
              const nextKind = e.target.value as FabricPatternKind;
              applyPrintConfigToGarment({
                ...printRepeatConfig,
                patternKind: nextKind,
                family:
                  nextKind === "CUSTOM_IMAGE_AOP"
                    ? (printRepeatConfig ?? DEFAULT_PRINT_REPEAT_CONFIG).family
                    : inferFamilyForPatternKind(nextKind),
              });
            }}
            className={`rounded border px-2 py-0.5 text-[10px] ${panelToggleClass}`}
          >
            {(MOTIFS_BY_FAMILY[(printRepeatConfig ?? DEFAULT_PRINT_REPEAT_CONFIG).family] ?? MOTIFS_BY_FAMILY.FLORAL_BOTANICAL).map(
              (m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              )
            )}
            {(printRepeatConfig ?? DEFAULT_PRINT_REPEAT_CONFIG).customImageUrl && (
              <option value="CUSTOM_IMAGE_AOP">Uploaded / AI AOP Tile</option>
            )}
          </select>

          <select
            value={(printRepeatConfig ?? DEFAULT_PRINT_REPEAT_CONFIG).repeatMode}
            onChange={(e) =>
              applyPrintConfigToGarment({
                ...printRepeatConfig,
                repeatMode: e.target.value as RepeatLayoutMode,
              })
            }
            className={`rounded border px-2 py-0.5 text-[10px] ${panelToggleClass}`}
          >
            <option value="GRID">Grid</option>
            <option value="BRICK">Brick</option>
            <option value="HALF_DROP">Half-Drop</option>
          </select>

          <label className="flex items-center gap-1 text-[10px]">
            <span className="opacity-75">Tile</span>
            <input
              type="number"
              min={12}
              max={140}
              step={2}
              value={(printRepeatConfig ?? DEFAULT_PRINT_REPEAT_CONFIG).tileSizePx}
              onChange={(e) =>
                applyPrintConfigToGarment({
                  ...printRepeatConfig,
                  tileSizePx: Math.max(12, Number(e.target.value) || 36),
                })
              }
              className={`w-12 rounded border px-1 py-0.5 font-mono text-[10px] ${panelToggleClass}`}
            />
          </label>

          <label className="flex items-center gap-1 text-[10px]">
            <span className="opacity-75">Angle</span>
            <input
              type="number"
              min={-180}
              max={180}
              step={5}
              value={(printRepeatConfig ?? DEFAULT_PRINT_REPEAT_CONFIG).rotationDeg}
              onChange={(e) =>
                applyPrintConfigToGarment({
                  ...printRepeatConfig,
                  rotationDeg: Number(e.target.value) || 0,
                })
              }
              className={`w-12 rounded border px-1 py-0.5 font-mono text-[10px] ${panelToggleClass}`}
            />
          </label>

          <select
            value={(printRepeatConfig ?? DEFAULT_PRINT_REPEAT_CONFIG).finish}
            onChange={(e) =>
              applyPrintConfigToGarment({
                ...printRepeatConfig,
                finish: e.target.value as PrintFinishId,
              })
            }
            className={`rounded border px-2 py-0.5 text-[10px] ${panelToggleClass}`}
          >
            <option value="PIGMENT_REACTIVE">Tech: Pigment / Reactive Dye</option>
            <option value="PLASTISOL_HD">Tech: Plastisol / HD Screen</option>
            <option value="PUFF_SUEDE_3D">Finish: Puff / Suede 3D</option>
            <option value="DISCHARGE_DEVORE">Tech: Discharge / Devore</option>
            <option value="FOIL_METALLIC">Finish: Foil / Metallic</option>
            <option value="GLITTER_FLOCK">Finish: Glitter / Flock</option>
            <option value="NONE">Base Only (No Finish)</option>
          </select>

          <input
            type="color"
            value={(printRepeatConfig ?? DEFAULT_PRINT_REPEAT_CONFIG).primaryHex}
            onChange={(e) =>
              applyPrintConfigToGarment({
                ...printRepeatConfig,
                primaryHex: e.target.value,
              })
            }
            title="Primary Ink"
            className="h-5 w-6 cursor-pointer rounded border border-slate-500/40 bg-transparent p-0"
          />
          <input
            type="color"
            value={(printRepeatConfig ?? DEFAULT_PRINT_REPEAT_CONFIG).secondaryHex}
            onChange={(e) =>
              applyPrintConfigToGarment({
                ...printRepeatConfig,
                secondaryHex: e.target.value,
              })
            }
            title="Secondary Ink"
            className="h-5 w-6 cursor-pointer rounded border border-slate-500/40 bg-transparent p-0"
          />
          <input
            type="color"
            value={(printRepeatConfig ?? DEFAULT_PRINT_REPEAT_CONFIG).accentHex}
            onChange={(e) =>
              applyPrintConfigToGarment({
                ...printRepeatConfig,
                accentHex: e.target.value,
              })
            }
            title="Accent Ink"
            className="h-5 w-6 cursor-pointer rounded border border-slate-500/40 bg-transparent p-0"
          />

          {buildColorwayMatrix((printRepeatConfig ?? DEFAULT_PRINT_REPEAT_CONFIG).primaryHex).map((cw) => (
            <button
              key={cw.id}
              type="button"
              onClick={() =>
                applyPrintConfigToGarment({
                  ...printRepeatConfig,
                  primaryHex: cw.primaryHex,
                  secondaryHex: cw.secondaryHex,
                  accentHex: cw.accentHex,
                })
              }
              className={panelToggleClass}
            >
              CW {cw.id}
            </button>
          ))}

          <button
            type="button"
            onClick={() => applyPrintConfigToGarment(printRepeatConfig, true)}
            className={builderBtnClass}
          >
            + Add to Color Plate (AOP)
          </button>

          <button
            type="button"
            onClick={() => printTileInputRef.current?.click()}
            className={blockChip}
          >
            Upload Print / Pinterest -&gt; AOP
          </button>
          {extractedSpots.length > 0 && (
            <div className="flex flex-wrap items-center gap-1 border-l border-slate-500/30 pl-2">
              <span className="font-semibold opacity-75">Spot Inks:</span>
              {extractedSpots.map((sp) => (
                <label
                  key={sp.id}
                  title={`${sp.label} (${sp.coveragePct}%) — click to recolor vector paths`}
                  className="inline-flex cursor-pointer items-center gap-1 rounded border border-slate-500/30 px-1.5 py-0.5 text-[10px]"
                >
                  <input
                    type="color"
                    value={sp.hex}
                    onChange={(e) => handleRecolorSpotInk(sp.hex, e.target.value)}
                    className="h-3.5 w-4 cursor-pointer border-0 bg-transparent p-0"
                  />
                  <span className="font-mono">{sp.coveragePct}%</span>
                </label>
              ))}
            </div>
          )}

          <div className="flex items-center gap-1">
            <input
              type="text"
              value={aiPrintPrompt}
              onChange={(e) => setAiPrintPrompt(e.target.value)}
              placeholder="AI print prompt..."
              className={`w-32 rounded border px-2 py-0.5 text-[10px] ${panelToggleClass}`}
            />
            <button
              type="button"
              disabled={isAiPrinting}
              onClick={() => void handleGenerateAiPrintTile()}
              className={panelToggleClass}
            >
              {isAiPrinting ? "Gen..." : "AI Print"}
            </button>
          </div>
        </div>
      )}
      {showIllustratorBar && (
        <AlgoSketchIllustratorBar
          artboardWidth={activeArtboard.width}
          artboardHeight={activeArtboard.height}
          selectedShape={selectedShape}
          onCreateShape={(sh) => createStudioShape(sh, getBlockPathDeps())}
          onReplaceShape={(updated) =>
            updateStudioShapeById(updated.id, updated, getBlockPathDeps())
          }
          onStatus={setLastStampedBlock}
          isLightTheme={isLightTheme}
        />
      )}

      <StudioSecondaryToolbars
        isLightTheme={isLightTheme}
        showMoreActionsBar={showMoreActionsBar}
        showAlignSmartBar={showAlignSmartBar}
        showNewDocBar={showNewDocBar}
        showExportSuiteBar={showExportSuiteBar}
        showSelectFindBar={showSelectFindBar}
        showTransformMarksBar={showTransformMarksBar}
        setShowNewDocBar={setShowNewDocBar}
        setShowAlignSmartBar={setShowAlignSmartBar}
        setShowSelectFindBar={setShowSelectFindBar}
        setShowTransformMarksBar={setShowTransformMarksBar}
        setShowExportSuiteBar={setShowExportSuiteBar}
        silhouetteOnlyOnUpload={silhouetteOnlyOnUpload}
        setSilhouetteOnlyOnUpload={setSilhouetteOnlyOnUpload}
        keepSketchUnderlay={keepSketchUnderlay}
        setKeepSketchUnderlay={setKeepSketchUnderlay}
        sketchInkThreshold={sketchInkThreshold}
        setSketchInkThreshold={setSketchInkThreshold}
        selectedIds={selectedIds}
        selectedShape={selectedShape}
        clipboardShapes={clipboardShapes}
        sizeRunInput={sizeRunInput}
        setSizeRunInput={setSizeRunInput}
        gradeStepCm={gradeStepCm}
        setGradeStepCm={setGradeStepCm}
        liveCornerPx={liveCornerPx}
        setLiveCornerPx={setLiveCornerPx}
        smartGuidesEnabled={smartGuidesEnabled}
        setSmartGuidesEnabled={setSmartGuidesEnabled}
        activeSmartGuides={activeSmartGuides}
        docPreset={docPreset}
        docOrientation={docOrientation}
        docTitle={docTitle}
        setDocTitle={setDocTitle}
        docWidth={docWidth}
        setDocWidth={setDocWidth}
        docHeight={docHeight}
        setDocHeight={setDocHeight}
        newDocPageCount={newDocPageCount}
        setNewDocPageCount={setNewDocPageCount}
        bleedPx={bleedPx}
        setBleedPx={setBleedPx}
        safeMarginPx={safeMarginPx}
        setSafeMarginPx={setSafeMarginPx}
        artboardGutterPx={artboardGutterPx}
        setArtboardGutterPx={setArtboardGutterPx}
        showMarginGuides={showMarginGuides}
        setShowMarginGuides={setShowMarginGuides}
        renameBoardInput={renameBoardInput}
        setRenameBoardInput={setRenameBoardInput}
        activePlacement={activePlacement}
        activeArtboard={activeArtboard}
        canvasShapes={canvasShapes}
        savedSelections={savedSelections}
        findText={findText}
        setFindText={setFindText}
        replaceText={replaceText}
        setReplaceText={setReplaceText}
        angleInputDeg={angleInputDeg}
        setAngleInputDeg={setAngleInputDeg}
        cornerRadiusInputPx={cornerRadiusInputPx}
        setCornerRadiusInputPx={setCornerRadiusInputPx}
        outlineMode={outlineMode}
        setOutlineMode={setOutlineMode}
        setZoomPct={setZoomPct}
        onRefineSelectedSoftCopy={() =>
          refineStudioSelectedSoftCopy(getBlockPathDeps())
        }
        onTriggerCsvImport={() => csvInputRef.current?.click()}
        onTriggerProjectJsonLoad={() => projectJsonInputRef.current?.click()}
        onCopySelected={() => copyStudioSelected(getSelectionTransformDeps())}
        onCutSelected={() => cutStudioSelected(getSelectionTransformDeps())}
        onPasteClipboard={(mode) =>
          pasteStudioClipboard(mode, getSelectionTransformDeps())
        }
        onDuplicateSelected={() =>
          duplicateStudioSelected(null, getSelectionTransformDeps())
        }
        onAlign6Way={(mode: AlignEdgeMode) =>
          alignStudio6Way(mode, getBlockPathDeps())
        }
        onDistributeAxis={(mode: DistributeAxisMode) =>
          distributeStudioAxis(mode, getBlockPathDeps())
        }
        onMergeShapeBuilder={() => mergeStudioShapeBuilder(getBlockPathDeps())}
        onApplyLiveCornerWidget={(radiusPx: number) =>
          applyStudioLiveCornerWidget(radiusPx, getBlockPathDeps())
        }
        onPresetChange={(p) => applyDocPresetChange(p, getArtboardDocDeps())}
        onOrientationChange={(o) =>
          applyDocOrientationChange(o, getArtboardDocDeps())
        }
        onCreateNewDocumentLayout={() =>
          createNewDocumentLayout(getArtboardDocDeps())
        }
        onAddArtboard={() => addStudioArtboard(getArtboardDocDeps())}
        onDuplicateActiveArtboard={() =>
          duplicateStudioActiveArtboard(getArtboardDocDeps())
        }
        onArrangeAllArtboards={() =>
          arrangeAllStudioArtboards(getArtboardDocDeps())
        }
        onRenameActiveArtboard={() =>
          renameStudioActiveArtboard(getArtboardDocDeps())
        }
        onSaveProjectJson={() => saveStudioProjectJson(getImportExportDeps())}
        onPrintTechPack={() => printStudioTechPack(getImportExportDeps())}
        onExportPng={() => exportStudioPng(getImportExportDeps())}
        onExportDxf={() => exportStudioDxf(getImportExportDeps())}
        onExportSvg={() => exportStudioSvg(getImportExportDeps())}
        onSelectInverse={() => selectStudioInverse(getSelectionTransformDeps())}
        onSelectSame={(attr) =>
          selectStudioSame(attr, getSelectionTransformDeps())
        }
        onSaveCurrentSelection={() =>
          saveStudioCurrentSelection(getSelectionTransformDeps())
        }
        onSelectSavedSelection={(artboardId, shapeIds) => {
          setActiveArtboardId(artboardId);
          updateSelection(shapeIds);
        }}
        onApplyFindReplace={() =>
          applyStudioFindReplace(getSelectionTransformDeps())
        }
        onFlipSelected={(axis) =>
          flipStudioSelected(axis, getSelectionTransformDeps())
        }
        onApplyRotationDeg={() =>
          applyStudioRotationDeg(getSelectionTransformDeps())
        }
        onApplyCornerRadius={() =>
          applyStudioCornerRadius(getSelectionTransformDeps())
        }
        onApplyWarp={(preset) =>
          applyStudioWarp(preset, getSelectionTransformDeps())
        }
        onInsertPatternMark={(kind) =>
          insertStudioPatternMark(kind, getSelectionTransformDeps())
        }
      />

      {showBlockDrawer && (
        <SilhouetteSpecDrawer
          genderFilter={genderFilter}
          onGenderFilterChange={setGenderFilter}
          silhouetteQuery={silhouetteQuery}
          onSearchInputChange={(val) =>
            handleStudioSearchInputChange(val, getBlockPathDeps())
          }
          filteredCatalog={filteredCatalog}
          onSelectCatalogSilhouette={(item) =>
            selectStudioCatalogSilhouette(item, getBlockPathDeps())
          }
          unit={unit}
          onUnitChange={setUnit}
          draftSheet={draftSheet}
          onBlockNameChange={(name) =>
            setDraftSheet((prev) => ({ ...prev, blockName: name }))
          }
          onUpdateMetricField={(field, val) =>
            updateStudioMetricField(field, val, getBlockPathDeps())
          }
          onSyncFrontAndBack={() =>
            applyStudioFrontAndBackBlock(draftSheet, true, getBlockPathDeps())
          }
          onSaveCustomBlock={() => saveStudioCustomBlock(getBlockPathDeps())}
          referenceImage={referenceImage}
          showBackUnderlayOnBoard={showBackUnderlayOnBoard}
          onUpdateReferenceImage={setReferenceImage}
          isLightTheme={isLightTheme}
        />
      )}

      <AlgoSketchControlBar
        activeTool={activeTool}
        onSelectTool={(tool) =>
          selectStudioShellTool(tool, getShellCommandDeps())
        }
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
        onResizeArtboard={(w, h) =>
          resizeStudioShellArtboard(w, h, getShellCommandDeps())
        }
        onUpdateShape={(patch) =>
          updateStudioSelectedPatch(patch, getBlockPathDeps())
        }
        onBooleanOp={handleBooleanOp}
        onExportSvg={() => exportStudioSvg(getImportExportDeps())}
        isLightTheme={isLightTheme}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {!leftCollapsed && (
          <div
            style={{ width: `${leftRailWidth}px` }}
            onContextMenu={(e) => {
              e.preventDefault();
              handleCanvasContextMenu(e, null, "TOOL_RAIL");
            }}
            className="flex h-full min-h-0 shrink-0 overflow-hidden"
          >
            <AlgoSketchToolRail
              activeTool={activeTool}
              onSelectTool={(tool) =>
                selectStudioShellTool(tool, getShellCommandDeps())
              }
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
          shapes={canvasShapes.length > 0 ? canvasShapes : shapes}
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
          printRepeatConfig={printRepeatConfig}
          onSelectShape={(id, additive) =>
            selectStudioShape(id, additive, getBlockPathDeps())
          }
          onSelectMany={(ids) => selectStudioMany(ids, getBlockPathDeps())}
          onIsolateShape={setIsolatedId}
          onCreateShape={(sh) => createStudioShape(sh, getBlockPathDeps())}
          onUpdateShape={(id, patch) =>
            updateStudioShapeById(id, patch, getBlockPathDeps())
          }
          onMoveShape={(id, dx, dy) =>
            moveStudioShape(id, dx, dy, getBlockPathDeps())
          }
          onUpdateAnchors={(shapeId, anchors) =>
            updateStudioAnchors(shapeId, anchors, getBlockPathDeps())
          }
          onPathOp={handlePathOp}
          onSampleColor={(color) => sampleStudioColor(color, getBlockPathDeps())}
          onCursorMove={setCursorPt}
          onContextMenuShape={handleCanvasContextMenu}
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
              onToggleSeamAllowance={(id, enabled, cm) =>
                toggleStudioShellSeamAllowance(
                  id,
                  enabled,
                  cm,
                  getShellCommandDeps()
                )
              }
              onSelectShape={(id, additive) =>
                selectStudioShape(id, additive, getBlockPathDeps())
              }
              onUpdateShape={(id, patch) =>
                updateStudioShapeById(id, patch, getBlockPathDeps())
              }
              onApplySwatch={(swatch) =>
                applyStudioSwatch(swatch, getBlockPathDeps())
              }
              onAddPomRow={(row) => addStudioPomRow(row, getBlockPathDeps())}
              printRepeatConfig={printRepeatConfig}
              onChangePrintRepeatConfig={setPrintRepeatConfig}
              onAddBomRow={(row) => addStudioBomRow(row, getBlockPathDeps())}
              onDeleteBomRow={(rowId) => deleteStudioBomRow(rowId, getBlockPathDeps())}
              onUpdateBomRow={(rowId, patch) => updateStudioBomRow(rowId, patch, getBlockPathDeps())}
              onGroupSelected={() =>
                groupStudioSelected(null, getSelectionTransformDeps())
              }
              onUngroupSelected={() =>
                ungroupStudioSelected(null, getSelectionTransformDeps())
              }
              onArrangeSelected={(dir) =>
                arrangeStudioSelected(dir, null, getSelectionTransformDeps())
              }
              onCompoundKnockoutSelected={handleCompoundKnockoutSelected}
              onToggleIsolateGroup={handleToggleIsolateGroup}
              isGroupIsolated={Boolean(isolatedGroupId)}
              onSyncSymbolInstances={handleSyncSymbolInstances}
              isLightTheme={isLightTheme}
            />
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-500/20 px-2.5 py-0.5 font-mono text-[11px] opacity-85">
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
          {cursorPt ? `X: ${cursorPt.x} px, Y: ${cursorPt.y} px` : "Ready"} •
          Zoom: {zoomPct}%
        </span>
      </div>

      {contextMenu && (
        <AlgoSketchContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={contextMenuItems}
          onSelectAction={handleContextMenuAction}
          onClose={() => setContextMenu(null)}
          isLightTheme={isLightTheme}
        />
      )}

      {homeModalMode && (
        <AlgoSketchHomeModal
          mode={homeModalMode}
          onClose={() => setHomeModalMode(null)}
          onSwitchMode={setHomeModalMode}
          onCreateDocument={(cfg) =>
            createStudioNewDocument(cfg, getArtboardDocDeps())
          }
          onOpenRecentStyle={(entry) =>
            openStudioRecentStyle(entry, getArtboardDocDeps())
          }
          isLightTheme={isLightTheme}
        />
      )}
          <CloudStudioModal
        isOpen={showCloudModal}
        onClose={() => setShowCloudModal(false)}
        renderResponse={lastRenderResponse}
        isLoading={isCloudLoading}
      />
    </section>
  );
}


