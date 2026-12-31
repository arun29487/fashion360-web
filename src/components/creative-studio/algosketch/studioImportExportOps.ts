import {
  parseMeasurementSheetCsv,
  UserMeasurementSheet,
} from "./blockGenerator";
import {
  openPrintableFactoryTechPack,
  parseProjectJsonText,
  triggerArtboardPngDownload,
  triggerDxfR12Download,
  triggerProjectJsonDownload,
} from "./factoryPrintExport";
import { convertImageDataUrlToSilhouetteShape } from "./imageToSilhouetteOps";
import { ReferenceImageState } from "./SilhouetteSpecDrawer";
import { convertSketchDataUrlToSoftCopyShape } from "./sketchToSoftCopyOps";
import {
  DEFAULT_ARTBOARDS,
  GarmentShape,
  SketchArtboard,
  StyleGraph,
} from "./sketchTypes";
import { refineSoftCopyShape } from "./softCopyRefinementOps";
import { triggerTechPackDownload } from "./techPackExport";

export interface StudioImportExportDeps {
  styleGraph: StyleGraph;
  activeArtboard: SketchArtboard;
  shapes: GarmentShape[];
  canvasShapes: GarmentShape[];
  selectedIds: string[];
  seamAllowanceCmById: Record<string, number>;
  sizeRunInput: string;
  gradeStepCm: number;
  draftSheet: UserMeasurementSheet;
  silhouetteOnlyOnUpload: boolean;
  keepSketchUnderlay: boolean;
  sketchInkThreshold: number;
  isLightTheme: boolean;
  setStyleGraph: React.Dispatch<React.SetStateAction<StyleGraph>>;
  setActiveArtboardId: React.Dispatch<React.SetStateAction<string>>;
  setShapes: React.Dispatch<React.SetStateAction<GarmentShape[]>>;
  updateSelection: (nextIds: string[]) => void;
  setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  setIsolatedId: React.Dispatch<React.SetStateAction<string | null>>;
  setSeamAllowanceCmById: React.Dispatch<
    React.SetStateAction<Record<string, number>>
  >;
  setSizeRunInput: React.Dispatch<React.SetStateAction<string>>;
  setGradeStepCm: React.Dispatch<React.SetStateAction<number>>;
  setActiveTool: (tool: "select") => void;
  setSilhouetteQuery: React.Dispatch<React.SetStateAction<string>>;
  setReferenceImage: React.Dispatch<
    React.SetStateAction<ReferenceImageState | null>
  >;
  setLastStampedBlock: (msg: string) => void;
  recordUndoableState: (
    nextShapes: GarmentShape[],
    nextSelectedIds: string[],
    nextSeams: Record<string, number>,
    nextGraph: StyleGraph
  ) => void;
  applyFrontAndBackBlock: (
    sheet: UserMeasurementSheet,
    replaceBothBoards?: boolean
  ) => void;
}

export function saveStudioProjectJson(deps: StudioImportExportDeps): void {
  const fileName = triggerProjectJsonDownload(
    deps.styleGraph,
    deps.seamAllowanceCmById,
    deps.sizeRunInput,
    deps.gradeStepCm
  );
  deps.setLastStampedBlock(`Saved project ${fileName}`);
}

export function loadStudioProjectJsonFile(
  e: React.ChangeEvent<HTMLInputElement>,
  deps: StudioImportExportDeps
): void {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const text = typeof reader.result === "string" ? reader.result : "";
    const loaded = parseProjectJsonText(text);
    if (!loaded) {
      deps.setLastStampedBlock("Invalid project JSON file");
      return;
    }
    const nextGraph = loaded.styleGraph;
    const nextShapes = nextGraph.shapes ?? [];
    const nextBoardId = (nextGraph.artboards[0] ?? DEFAULT_ARTBOARDS[0]).id;
    deps.setStyleGraph(nextGraph);
    deps.setActiveArtboardId(nextBoardId);
    deps.setShapes(nextShapes);
    deps.setSelectedIds([]);
    deps.setIsolatedId(null);
    deps.setSeamAllowanceCmById(loaded.seamAllowanceCmById);
    deps.setSizeRunInput(loaded.sizeRunInput);
    deps.setGradeStepCm(loaded.gradeStepCm);
    deps.recordUndoableState(
      nextShapes,
      [],
      loaded.seamAllowanceCmById,
      nextGraph
    );
    deps.setLastStampedBlock(`Loaded project ${nextGraph.styleCode}`);
  };
  reader.readAsText(file);
  e.target.value = "";
}

export function printStudioTechPack(deps: StudioImportExportDeps): void {
  const opened = openPrintableFactoryTechPack(
    deps.styleGraph,
    deps.seamAllowanceCmById,
    50
  );
  deps.setLastStampedBlock(
    opened
      ? "Opened printable factory tech pack"
      : "Popup blocked — allow popups for Tech Pack print"
  );
}

export function exportStudioPng(deps: StudioImportExportDeps): void {
  const fileName = triggerArtboardPngDownload(
    deps.activeArtboard,
    deps.canvasShapes,
    deps.styleGraph.styleCode,
    deps.isLightTheme
  );
  deps.setLastStampedBlock(`Exported ${fileName}`);
}

export function exportStudioDxf(deps: StudioImportExportDeps): void {
  const fileName = triggerDxfR12Download(
    deps.activeArtboard,
    deps.canvasShapes,
    deps.styleGraph.styleCode
  );
  deps.setLastStampedBlock(`Exported DXF R12 ${fileName}`);
}

export function exportStudioSvg(deps: StudioImportExportDeps): void {
  const boardShapes = deps.shapes.filter(
    (s) => s.artboardId === deps.activeArtboard.id && s.visible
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
  const svgText = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${deps.activeArtboard.width} ${deps.activeArtboard.height}">${body}</svg>`;
  const blob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${deps.styleGraph.styleCode}-${deps.activeArtboard.kind.toLowerCase()}.svg`;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportStudioTechPack(deps: StudioImportExportDeps): void {
  const fileName = triggerTechPackDownload(
    deps.styleGraph,
    deps.seamAllowanceCmById,
    50
  );
  deps.setLastStampedBlock(`Exported ${fileName}`);
}

export function importStudioCsvFile(
  e: React.ChangeEvent<HTMLInputElement>,
  deps: StudioImportExportDeps
): void {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const text = typeof reader.result === "string" ? reader.result : "";
    const parsed = parseMeasurementSheetCsv(text, deps.draftSheet.category);
    deps.setSilhouetteQuery(parsed.blockName);
    deps.applyFrontAndBackBlock(parsed, true);
  };
  reader.readAsText(file);
  e.target.value = "";
}

export function uploadStudioGarmentImage(
  e: React.ChangeEvent<HTMLInputElement>,
  deps: StudioImportExportDeps
): void {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    if (typeof reader.result !== "string") return;
    const dataUrl = reader.result;
    const silhouetteShape = await convertImageDataUrlToSilhouetteShape(dataUrl, {
      artboardId: deps.activeArtboard.id,
      artboardWidth: deps.activeArtboard.width,
      artboardHeight: deps.activeArtboard.height,
      sourceLabel: file.name,
      fillHex: deps.isLightTheme ? "#2f4538" : "#1e3a8a",
      strokeHex: deps.isLightTheme ? "#1d211e" : "#38bdf8",
    });

    if (silhouetteShape) {
      const nextShapes = deps.silhouetteOnlyOnUpload
        ? [
            ...deps.shapes.filter((s) => s.artboardId !== deps.activeArtboard.id),
            silhouetteShape,
          ]
        : [...deps.shapes, silhouetteShape];
      deps.setReferenceImage(
        deps.silhouetteOnlyOnUpload
          ? null
          : {
              dataUrl,
              opacity: 0.25,
              scalePct: 80,
              fileName: file.name,
            }
      );
      deps.setShapes(nextShapes);
      deps.updateSelection([silhouetteShape.id]);
      deps.setIsolatedId(null);
      deps.setActiveTool("select");
      deps.recordUndoableState(
        nextShapes,
        [silhouetteShape.id],
        deps.seamAllowanceCmById,
        deps.styleGraph
      );
      deps.setLastStampedBlock(`Extracted silhouette from ${file.name}`);
    } else {
      deps.setReferenceImage({
        dataUrl,
        opacity: 0.35,
        scalePct: 80,
        fileName: file.name,
      });
      deps.setLastStampedBlock(`Loaded reference image (${file.name})`);
    }
  };
  reader.readAsDataURL(file);
  e.target.value = "";
}

export function uploadStudioSketchFile(
  e: React.ChangeEvent<HTMLInputElement>,
  deps: StudioImportExportDeps
): void {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    if (typeof reader.result !== "string") return;
    const dataUrl = reader.result;
    const rawSoftCopy = await convertSketchDataUrlToSoftCopyShape(dataUrl, {
      artboardId: deps.activeArtboard.id,
      artboardWidth: deps.activeArtboard.width,
      artboardHeight: deps.activeArtboard.height,
      layerId: "layer-silhouette-trace",
      sourceLabel: file.name,
      fillHex: deps.isLightTheme ? "#e3edf7" : "#1e3a8a",
      strokeHex: deps.isLightTheme ? "#1e3a8a" : "#38bdf8",
      inkThreshold: deps.sketchInkThreshold,
    });

    if (rawSoftCopy) {
      const polished = refineSoftCopyShape(rawSoftCopy, {
        smoothPasses: 2,
        maxAnchors: 32,
        symmetrizeHorizontal: true,
      });
      const nextShapes = [...deps.shapes, polished];
      deps.setReferenceImage(
        deps.keepSketchUnderlay
          ? {
              dataUrl,
              opacity: 0.25,
              scalePct: 85,
              fileName: file.name,
            }
          : null
      );
      deps.setShapes(nextShapes);
      deps.updateSelection([polished.id]);
      deps.setIsolatedId(null);
      deps.setActiveTool("select");
      deps.recordUndoableState(
        nextShapes,
        [polished.id],
        deps.seamAllowanceCmById,
        deps.styleGraph
      );
      deps.setLastStampedBlock(`Converted sketch to soft copy: ${polished.name}`);
    } else {
      deps.setLastStampedBlock(`Could not extract sketch vector from ${file.name}`);
    }
  };
  reader.readAsDataURL(file);
  e.target.value = "";
}
