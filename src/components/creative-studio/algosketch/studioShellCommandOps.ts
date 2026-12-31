import { ShellMenuCommand } from "./SilhouetteStudioShell";
import { executeInstantToolAction } from "./shellToolActions";
import {
  BooleanOp,
  GarmentShape,
  SketchArtboard,
  SketchToolId,
  StyleGraph,
} from "./sketchTypes";
import {
  syncSeamAllowanceToStyleGraph,
  syncToolActionToStyleGraph,
} from "./techPackSync";
import { PathOperationKind } from "./vectorPathOps";

export interface StudioShellCommandDeps {
  shapes: GarmentShape[];
  selectedIds: string[];
  activeArtboard: SketchArtboard;
  styleGraph: StyleGraph;
  seamAllowanceCmById: Record<string, number>;
  parsedSizeKeys: string[];
  gradeStepCm: number;
  snapEnabled: boolean;
  mirrorEnabled: boolean;
  showGrid: boolean;
  showRulers: boolean;
  showPrintTiles: boolean;
  setShapes: React.Dispatch<React.SetStateAction<GarmentShape[]>>;
  setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  setActiveTool: (tool: SketchToolId) => void;
  setStyleGraph: React.Dispatch<React.SetStateAction<StyleGraph>>;
  setSeamAllowanceCmById: React.Dispatch<
    React.SetStateAction<Record<string, number>>
  >;
  setSnapEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  setMirrorEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  setShowGrid: React.Dispatch<React.SetStateAction<boolean>>;
  setShowRulers: React.Dispatch<React.SetStateAction<boolean>>;
  setShowPrintTiles: React.Dispatch<React.SetStateAction<boolean>>;
  setZoomPct: React.Dispatch<React.SetStateAction<number>>;
  setHomeModalMode: React.Dispatch<
    React.SetStateAction<"HOME" | "NEW_DOC" | null>
  >;
  setLastStampedBlock: (msg: string) => void;
  recordUndoableState: (
    nextShapes: GarmentShape[],
    nextSelectedIds: string[],
    nextSeams: Record<string, number>,
    nextGraph: StyleGraph
  ) => void;
  handleUndo: () => void;
  handleRedo: () => void;
  handleDeleteSelected: (overrideShape?: GarmentShape | null) => void;
  handleClearArtboard: () => void;
  handleExportTechPack: () => void;
  handlePathOp: (op: PathOperationKind, targetShapeId?: string) => void;
  handleBooleanOp: (op: BooleanOp) => void;
  onMenuCommandHandled?: (msg: string) => void;
}

export function resizeStudioShellArtboard(
  width: number,
  height: number,
  deps: StudioShellCommandDeps
): void {
  deps.setStyleGraph((prev) => ({
    ...prev,
    artboards: prev.artboards.map((ab) =>
      ab.id === deps.activeArtboard.id ? { ...ab, width, height } : ab
    ),
  }));
}

export function toggleStudioShellSeamAllowance(
  id: string,
  enabled: boolean,
  cm = 1.0,
  deps: StudioShellCommandDeps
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

export function selectStudioShellTool(
  tool: SketchToolId,
  deps: StudioShellCommandDeps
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
    deps.handleBooleanOp("UNION");
    deps.setLastStampedBlock("Merged Shapes");
    return;
  }

  if (tool === "join") {
    deps.handlePathOp("JOIN");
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

export function dispatchStudioShellMenuCommand(
  menuCommand: ShellMenuCommand,
  deps: StudioShellCommandDeps
): void {
  switch (menuCommand.action) {
    case "OPEN_NEW_DOC":
      deps.setHomeModalMode("NEW_DOC");
      deps.onMenuCommandHandled?.("Opened New Document layout");
      break;
    case "SET_TOOL":
      if (menuCommand.tool) {
        selectStudioShellTool(menuCommand.tool, deps);
        deps.onMenuCommandHandled?.(`Active tool: ${menuCommand.tool}`);
      }
      break;
    case "UNDO":
      deps.handleUndo();
      deps.onMenuCommandHandled?.("Undid last action");
      break;
    case "REDO":
      deps.handleRedo();
      deps.onMenuCommandHandled?.("Redid action");
      break;
    case "DELETE_SELECTED":
      deps.handleDeleteSelected(null);
      deps.onMenuCommandHandled?.("Deleted selected object(s)");
      break;
    case "CLEAR_BOARD":
      deps.handleClearArtboard();
      deps.onMenuCommandHandled?.("Artboard cleared");
      break;
    case "EXPORT_BOM":
      deps.handleExportTechPack();
      deps.onMenuCommandHandled?.("Exported BOM / Tech Pack");
      break;
    case "TOGGLE_SNAP": {
      const next = !deps.snapEnabled;
      deps.setSnapEnabled(next);
      deps.onMenuCommandHandled?.(`Snap ${next ? "ON" : "OFF"}`);
      break;
    }
    case "TOGGLE_MIRROR": {
      const next = !deps.mirrorEnabled;
      deps.setMirrorEnabled(next);
      deps.onMenuCommandHandled?.(`Mirror ${next ? "ON" : "OFF"}`);
      break;
    }
    case "TOGGLE_GRID": {
      const next = !deps.showGrid;
      deps.setShowGrid(next);
      deps.onMenuCommandHandled?.(`Grid ${next ? "ON" : "OFF"}`);
      break;
    }
    case "TOGGLE_RULERS": {
      const next = !deps.showRulers;
      deps.setShowRulers(next);
      deps.onMenuCommandHandled?.(`Rulers ${next ? "ON" : "OFF"}`);
      break;
    }
    case "TOGGLE_TILES": {
      const next = !deps.showPrintTiles;
      deps.setShowPrintTiles(next);
      deps.onMenuCommandHandled?.(`Tiles ${next ? "ON" : "OFF"}`);
      break;
    }
    case "ZOOM_100":
      deps.setZoomPct(100);
      deps.onMenuCommandHandled?.("Zoom set to 100%");
      break;
  }
}
