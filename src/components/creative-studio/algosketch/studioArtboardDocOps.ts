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
import { NewDocumentConfig, RecentStyleEntry } from "./AlgoSketchHomeModal";
import {
  DEFAULT_ARTBOARDS,
  GarmentShape,
  SketchArtboard,
  StyleGraph,
} from "./sketchTypes";

export interface StudioArtboardDocDeps {
  styleGraph: StyleGraph;
  activeArtboard: SketchArtboard;
  shapes: GarmentShape[];
  selectedIds: string[];
  seamAllowanceCmById: Record<string, number>;
  docPreset: DocumentCategoryPreset;
  docOrientation: ArtboardOrientation;
  docTitle: string;
  docWidth: number;
  docHeight: number;
  newDocPageCount: number;
  bleedPx: number;
  safeMarginPx: number;
  artboardGutterPx: number;
  renameBoardInput: string;
  artboardPlacements: Record<string, ArtboardPlacement>;
  setStyleGraph: React.Dispatch<React.SetStateAction<StyleGraph>>;
  setActiveArtboardId: React.Dispatch<React.SetStateAction<string>>;
  setShapes: React.Dispatch<React.SetStateAction<GarmentShape[]>>;
  setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  setIsolatedId: React.Dispatch<React.SetStateAction<string | null>>;
  setSeamAllowanceCmById: React.Dispatch<
    React.SetStateAction<Record<string, number>>
  >;
  setHomeModalMode: React.Dispatch<
    React.SetStateAction<"HOME" | "NEW_DOC" | null>
  >;
  setDocPreset: React.Dispatch<React.SetStateAction<DocumentCategoryPreset>>;
  setDocOrientation: React.Dispatch<React.SetStateAction<ArtboardOrientation>>;
  setDocTitle: React.Dispatch<React.SetStateAction<string>>;
  setDocWidth: React.Dispatch<React.SetStateAction<number>>;
  setDocHeight: React.Dispatch<React.SetStateAction<number>>;
  setBleedPx: React.Dispatch<React.SetStateAction<number>>;
  setSafeMarginPx: React.Dispatch<React.SetStateAction<number>>;
  setRenameBoardInput: React.Dispatch<React.SetStateAction<string>>;
  setArtboardPlacements: React.Dispatch<
    React.SetStateAction<Record<string, ArtboardPlacement>>
  >;
  setLastStampedBlock: (msg: string) => void;
  recordUndoableState: (
    nextShapes: GarmentShape[],
    nextSelectedIds: string[],
    nextSeams: Record<string, number>,
    nextGraph: StyleGraph
  ) => void;
}

export function applyDocPresetChange(
  nextPreset: DocumentCategoryPreset,
  deps: StudioArtboardDocDeps
): void {
  deps.setDocPreset(nextPreset);
  const presetCfg = DOCUMENT_CATEGORY_PRESETS[nextPreset];
  const dims = resolveOrientedDimensions(
    presetCfg.defaultWidth,
    presetCfg.defaultHeight,
    deps.docOrientation
  );
  deps.setDocWidth(dims.width);
  deps.setDocHeight(dims.height);
  deps.setBleedPx(presetCfg.bleedPx);
  deps.setSafeMarginPx(presetCfg.safeMarginPx);
  deps.setDocTitle(presetCfg.label);
}

export function applyDocOrientationChange(
  nextOrient: ArtboardOrientation,
  deps: StudioArtboardDocDeps
): void {
  deps.setDocOrientation(nextOrient);
  const dims = resolveOrientedDimensions(
    deps.docWidth,
    deps.docHeight,
    nextOrient
  );
  deps.setDocWidth(dims.width);
  deps.setDocHeight(dims.height);
}

export function createNewDocumentLayout(deps: StudioArtboardDocDeps): void {
  const built = buildArtboardsFromDocumentSetup({
    title: deps.docTitle,
    category: deps.docPreset,
    orientation: deps.docOrientation,
    width: deps.docWidth,
    height: deps.docHeight,
    bleedPx: deps.bleedPx,
    safeMarginPx: deps.safeMarginPx,
    gutterPx: deps.artboardGutterPx,
    pageCount: deps.newDocPageCount,
  });
  const nextGraph: StyleGraph = {
    ...deps.styleGraph,
    styleName: deps.docTitle.trim() || deps.styleGraph.styleName,
    artboards: built.artboards,
    updatedAt: new Date().toISOString(),
  };
  deps.setStyleGraph(nextGraph);
  deps.setArtboardPlacements(built.placements);
  deps.setActiveArtboardId(built.artboards[0].id);
  deps.setSelectedIds([]);
  deps.setIsolatedId(null);
  deps.recordUndoableState(
    deps.shapes,
    [],
    deps.seamAllowanceCmById,
    nextGraph
  );
  deps.setLastStampedBlock(
    `Created ${built.artboards.length} artboard(s) (${deps.docWidth}x${deps.docHeight})`
  );
}

export function addStudioArtboard(deps: StudioArtboardDocDeps): void {
  const boardNum = deps.styleGraph.artboards.length + 1;
  const boardLabel = `Board ${boardNum} (${deps.docWidth}x${deps.docHeight})`;
  const templateBoard = {
    ...DEFAULT_ARTBOARDS[0],
    id: `ab-custom-${Date.now()}`,
    label: boardLabel,
    kind: "FRONT_FLAT" as const,
    width: deps.docWidth,
    height: deps.docHeight,
    showCenterAxis: true,
  };
  const added = addArtboardToList(
    deps.styleGraph.artboards,
    deps.artboardPlacements,
    boardLabel,
    templateBoard,
    deps.artboardGutterPx
  );
  const nextGraph: StyleGraph = {
    ...deps.styleGraph,
    artboards: added.nextArtboards,
    updatedAt: new Date().toISOString(),
  };
  deps.setStyleGraph(nextGraph);
  deps.setArtboardPlacements(added.nextPlacements);
  deps.setActiveArtboardId(added.createdId);
  deps.setSelectedIds([]);
  deps.recordUndoableState(
    deps.shapes,
    [],
    deps.seamAllowanceCmById,
    nextGraph
  );
  deps.setLastStampedBlock("Added new artboard");
}

export function duplicateStudioActiveArtboard(deps: StudioArtboardDocDeps): void {
  const dup = duplicateArtboardInList(
    deps.styleGraph.artboards,
    deps.artboardPlacements,
    deps.activeArtboard.id,
    deps.artboardGutterPx
  );
  if (!dup.duplicatedId) return;
  const duplicatedShapes: GarmentShape[] = deps.shapes
    .filter((s) => s.artboardId === deps.activeArtboard.id)
    .map((s, idx) => ({
      ...s,
      id: `${s.id}-dup-${Date.now()}-${idx}`,
      artboardId: dup.duplicatedId as string,
    }));
  const nextShapes = [...deps.shapes, ...duplicatedShapes];
  const nextGraph: StyleGraph = {
    ...deps.styleGraph,
    artboards: dup.nextArtboards,
    shapes: nextShapes,
    updatedAt: new Date().toISOString(),
  };
  deps.setStyleGraph(nextGraph);
  deps.setShapes(nextShapes);
  deps.setArtboardPlacements(dup.nextPlacements);
  deps.setActiveArtboardId(dup.duplicatedId);
  deps.setSelectedIds([]);
  deps.recordUndoableState(
    nextShapes,
    [],
    deps.seamAllowanceCmById,
    nextGraph
  );
  deps.setLastStampedBlock("Duplicated artboard");
}

export function arrangeAllStudioArtboards(deps: StudioArtboardDocDeps): void {
  const arranged = arrangeArtboardsInGrid(
    deps.styleGraph.artboards,
    deps.artboardGutterPx
  );
  deps.setArtboardPlacements(arranged);
  deps.setLastStampedBlock("Arranged artboards in grid");
}

export function renameStudioActiveArtboard(deps: StudioArtboardDocDeps): void {
  const trimmed = deps.renameBoardInput.trim();
  if (!trimmed) return;
  const nextBoards = renameArtboardInList(
    deps.styleGraph.artboards,
    deps.activeArtboard.id,
    trimmed
  );
  const nextGraph: StyleGraph = {
    ...deps.styleGraph,
    artboards: nextBoards,
    updatedAt: new Date().toISOString(),
  };
  deps.setStyleGraph(nextGraph);
  deps.setRenameBoardInput("");
  deps.recordUndoableState(
    deps.shapes,
    deps.selectedIds,
    deps.seamAllowanceCmById,
    nextGraph
  );
  deps.setLastStampedBlock(`Renamed artboard to "${trimmed}"`);
}

export function createStudioNewDocument(
  config: NewDocumentConfig,
  deps: StudioArtboardDocDeps
): void {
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
    id:
      idx === 0 ? "ab-front" : idx === 1 ? "ab-back" : `ab-board-${idx + 1}`,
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
    ...deps.styleGraph,
    styleCode: config.styleCode,
    styleName: config.title,
    artboards: nextArtboards,
    shapes: [],
    updatedAt: new Date().toISOString(),
  };

  const nextSeams: Record<string, number> = {};
  deps.setStyleGraph(nextGraph);
  deps.setActiveArtboardId(nextArtboards[0].id);
  deps.setShapes([]);
  deps.setSelectedIds([]);
  deps.setIsolatedId(null);
  deps.setSeamAllowanceCmById(nextSeams);
  deps.setHomeModalMode(null);
  deps.recordUndoableState([], [], nextSeams, nextGraph);
  deps.setLastStampedBlock(
    `Created ${config.title} (${config.styleCode}) | SA ${config.seamAllowanceMm}mm`
  );
}

export function openStudioRecentStyle(
  entry: RecentStyleEntry,
  deps: StudioArtboardDocDeps
): void {
  deps.setStyleGraph((prev) => ({
    ...prev,
    styleCode: entry.styleCode,
    styleName: entry.title,
    season: entry.season,
    updatedAt: new Date().toISOString(),
  }));
  deps.setHomeModalMode(null);
  deps.setLastStampedBlock(`Opened ${entry.styleCode} - ${entry.title}`);
}
