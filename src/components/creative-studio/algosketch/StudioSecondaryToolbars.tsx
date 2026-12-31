"use client";

import React from "react";
import {
  ArtboardOrientation,
  ArtboardPlacement,
  DOCUMENT_CATEGORY_PRESETS,
  DocumentCategoryPreset,
} from "./artboardManagerOps";
import { FlipAxis, PatternMarkKind, WarpPreset } from "./apparelCadMarks";
import {
  PastePlacementMode,
  SavedSelectionSet,
  SelectSameAttribute,
} from "./clipboardAndSelectionOps";
import {
  AlignEdgeMode,
  DistributeAxisMode,
  SmartGuideLine,
} from "./smartAlignAndShapeOps";
import { GarmentShape, SketchArtboard } from "./sketchTypes";

export interface StudioSecondaryToolbarsProps {
  isLightTheme: boolean;
  showMoreActionsBar: boolean;
  showAlignSmartBar: boolean;
  showNewDocBar: boolean;
  showExportSuiteBar: boolean;
  showSelectFindBar: boolean;
  showTransformMarksBar: boolean;
  setShowNewDocBar: React.Dispatch<React.SetStateAction<boolean>>;
  setShowAlignSmartBar: React.Dispatch<React.SetStateAction<boolean>>;
  setShowSelectFindBar: React.Dispatch<React.SetStateAction<boolean>>;
  setShowTransformMarksBar: React.Dispatch<React.SetStateAction<boolean>>;
  setShowExportSuiteBar: React.Dispatch<React.SetStateAction<boolean>>;
  silhouetteOnlyOnUpload: boolean;
  setSilhouetteOnlyOnUpload: React.Dispatch<React.SetStateAction<boolean>>;
  keepSketchUnderlay: boolean;
  setKeepSketchUnderlay: React.Dispatch<React.SetStateAction<boolean>>;
  sketchInkThreshold: number;
  setSketchInkThreshold: React.Dispatch<React.SetStateAction<number>>;
  selectedIds: string[];
  selectedShape: GarmentShape | null;
  clipboardShapes: GarmentShape[];
  sizeRunInput: string;
  setSizeRunInput: React.Dispatch<React.SetStateAction<string>>;
  gradeStepCm: number;
  setGradeStepCm: React.Dispatch<React.SetStateAction<number>>;
  liveCornerPx: number;
  setLiveCornerPx: React.Dispatch<React.SetStateAction<number>>;
  smartGuidesEnabled: boolean;
  setSmartGuidesEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  activeSmartGuides: SmartGuideLine[];
  docPreset: DocumentCategoryPreset;
  docOrientation: ArtboardOrientation;
  docTitle: string;
  setDocTitle: React.Dispatch<React.SetStateAction<string>>;
  docWidth: number;
  setDocWidth: React.Dispatch<React.SetStateAction<number>>;
  docHeight: number;
  setDocHeight: React.Dispatch<React.SetStateAction<number>>;
  newDocPageCount: number;
  setNewDocPageCount: React.Dispatch<React.SetStateAction<number>>;
  bleedPx: number;
  setBleedPx: React.Dispatch<React.SetStateAction<number>>;
  safeMarginPx: number;
  setSafeMarginPx: React.Dispatch<React.SetStateAction<number>>;
  artboardGutterPx: number;
  setArtboardGutterPx: React.Dispatch<React.SetStateAction<number>>;
  showMarginGuides: boolean;
  setShowMarginGuides: React.Dispatch<React.SetStateAction<boolean>>;
  renameBoardInput: string;
  setRenameBoardInput: React.Dispatch<React.SetStateAction<string>>;
  activePlacement: ArtboardPlacement;
  activeArtboard: SketchArtboard;
  canvasShapes: GarmentShape[];
  savedSelections: SavedSelectionSet[];
  findText: string;
  setFindText: React.Dispatch<React.SetStateAction<string>>;
  replaceText: string;
  setReplaceText: React.Dispatch<React.SetStateAction<string>>;
  angleInputDeg: number;
  setAngleInputDeg: React.Dispatch<React.SetStateAction<number>>;
  cornerRadiusInputPx: number;
  setCornerRadiusInputPx: React.Dispatch<React.SetStateAction<number>>;
  outlineMode: boolean;
  setOutlineMode: React.Dispatch<React.SetStateAction<boolean>>;
  setZoomPct: React.Dispatch<React.SetStateAction<number>>;
  onRefineSelectedSoftCopy: () => void;
  onTriggerCsvImport: () => void;
  onTriggerProjectJsonLoad: () => void;
  onCopySelected: () => void;
  onCutSelected: () => void;
  onPasteClipboard: (mode: PastePlacementMode) => void;
  onDuplicateSelected: () => void;
  onAlign6Way: (mode: AlignEdgeMode) => void;
  onDistributeAxis: (mode: DistributeAxisMode) => void;
  onMergeShapeBuilder: () => void;
  onApplyLiveCornerWidget: (radiusPx: number) => void;
  onPresetChange: (preset: DocumentCategoryPreset) => void;
  onOrientationChange: (orient: ArtboardOrientation) => void;
  onCreateNewDocumentLayout: () => void;
  onAddArtboard: () => void;
  onDuplicateActiveArtboard: () => void;
  onArrangeAllArtboards: () => void;
  onRenameActiveArtboard: () => void;
  onSaveProjectJson: () => void;
  onPrintTechPack: () => void;
  onExportPng: () => void;
  onExportDxf: () => void;
  onExportSvg: () => void;
  onSelectInverse: () => void;
  onSelectSame: (attr: SelectSameAttribute) => void;
  onSaveCurrentSelection: () => void;
  onSelectSavedSelection: (artboardId: string, shapeIds: string[]) => void;
  onApplyFindReplace: () => void;
  onFlipSelected: (axis: FlipAxis) => void;
  onApplyRotationDeg: () => void;
  onApplyCornerRadius: () => void;
  onApplyWarp: (preset: WarpPreset) => void;
  onInsertPatternMark: (kind: PatternMarkKind) => void;
}

export default function StudioSecondaryToolbars(
  props: StudioSecondaryToolbarsProps
) {
  const {
    isLightTheme,
    showMoreActionsBar,
    showAlignSmartBar,
    showNewDocBar,
    showExportSuiteBar,
    showSelectFindBar,
    showTransformMarksBar,
    setShowNewDocBar,
    setShowAlignSmartBar,
    setShowSelectFindBar,
    setShowTransformMarksBar,
    setShowExportSuiteBar,
    silhouetteOnlyOnUpload,
    setSilhouetteOnlyOnUpload,
    keepSketchUnderlay,
    setKeepSketchUnderlay,
    sketchInkThreshold,
    setSketchInkThreshold,
    selectedIds,
    selectedShape,
    clipboardShapes,
    sizeRunInput,
    setSizeRunInput,
    gradeStepCm,
    setGradeStepCm,
    liveCornerPx,
    setLiveCornerPx,
    smartGuidesEnabled,
    setSmartGuidesEnabled,
    activeSmartGuides,
    docPreset,
    docOrientation,
    docTitle,
    setDocTitle,
    docWidth,
    setDocWidth,
    docHeight,
    setDocHeight,
    newDocPageCount,
    setNewDocPageCount,
    bleedPx,
    setBleedPx,
    safeMarginPx,
    setSafeMarginPx,
    artboardGutterPx,
    setArtboardGutterPx,
    showMarginGuides,
    setShowMarginGuides,
    renameBoardInput,
    setRenameBoardInput,
    activePlacement,
    activeArtboard,
    canvasShapes,
    savedSelections,
    findText,
    setFindText,
    replaceText,
    setReplaceText,
    angleInputDeg,
    setAngleInputDeg,
    cornerRadiusInputPx,
    setCornerRadiusInputPx,
    outlineMode,
    setOutlineMode,
    setZoomPct,
    onRefineSelectedSoftCopy,
    onTriggerCsvImport,
    onTriggerProjectJsonLoad,
    onCopySelected,
    onCutSelected,
    onPasteClipboard,
    onDuplicateSelected,
    onAlign6Way,
    onDistributeAxis,
    onMergeShapeBuilder,
    onApplyLiveCornerWidget,
    onPresetChange,
    onOrientationChange,
    onCreateNewDocumentLayout,
    onAddArtboard,
    onDuplicateActiveArtboard,
    onArrangeAllArtboards,
    onRenameActiveArtboard,
    onSaveProjectJson,
    onPrintTechPack,
    onExportPng,
    onExportDxf,
    onExportSvg,
    onSelectInverse,
    onSelectSame,
    onSaveCurrentSelection,
    onSelectSavedSelection,
    onApplyFindReplace,
    onFlipSelected,
    onApplyRotationDeg,
    onApplyCornerRadius,
    onApplyWarp,
    onInsertPatternMark,
  } = props;

  const blockChip = isLightTheme
    ? "border-amber-700/40 bg-amber-100 text-amber-950 hover:bg-amber-200"
    : "border-amber-500/30 bg-amber-950/30 text-amber-200 hover:bg-amber-900/40";
  const builderBtnClass = isLightTheme
    ? "rounded-md border border-[#1f3b2c] bg-[#1f3b2c] px-2 py-0.5 text-[11px] font-semibold text-white shadow-xs hover:bg-[#162b20]"
    : "rounded-md border border-emerald-500/60 bg-emerald-700 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-emerald-600";
  const panelToggleClass = isLightTheme
    ? "rounded border border-[#b8b0a2] bg-white px-2 py-0.5 text-[11px] font-medium text-[#1d211e] hover:bg-[#efe9dd]"
    : "rounded border border-slate-600/60 bg-slate-800/70 px-2 py-0.5 text-[11px] font-medium text-slate-100 hover:bg-slate-700";

  return (
    <>
      {showMoreActionsBar && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-500/20 px-2.5 py-1 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowNewDocBar((v) => !v)}
              className={panelToggleClass}
            >
              {showNewDocBar ? "Hide Boards" : "Artboards"}
            </button>
            <button
              type="button"
              onClick={() => setShowAlignSmartBar((v) => !v)}
              className={panelToggleClass}
            >
              {showAlignSmartBar ? "Hide Align" : "Align & Smart"}
            </button>
            <button
              type="button"
              onClick={() => setShowSelectFindBar((v) => !v)}
              className={panelToggleClass}
            >
              {showSelectFindBar ? "Hide Find" : "Select / Find"}
            </button>
            <button
              type="button"
              onClick={() => setShowTransformMarksBar((v) => !v)}
              className={panelToggleClass}
            >
              {showTransformMarksBar ? "Hide Marks" : "Marks & Xform"}
            </button>
            <button
              type="button"
              onClick={() => setShowExportSuiteBar((v) => !v)}
              className={panelToggleClass}
            >
              {showExportSuiteBar ? "Hide Export" : "Export / JSON"}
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
              onClick={() => setKeepSketchUnderlay((v) => !v)}
              className={panelToggleClass}
            >
              Underlay: {keepSketchUnderlay ? "ON" : "OFF"}
            </button>
            <label className="flex items-center gap-1 font-mono">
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
                className="w-12 rounded border border-slate-500/40 bg-transparent px-1 py-0.5 text-[11px]"
              />
            </label>
            <button
              type="button"
              onClick={onRefineSelectedSoftCopy}
              disabled={selectedIds.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Refine Soft Copy
            </button>
            <button
              type="button"
              onClick={onTriggerCsvImport}
              className={blockChip}
            >
              Import CSV
            </button>
            <button
              type="button"
              onClick={onCopySelected}
              disabled={selectedIds.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Copy
            </button>
            <button
              type="button"
              onClick={() => onPasteClipboard("OFFSET")}
              disabled={clipboardShapes.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Paste
            </button>
            <button
              type="button"
              onClick={onDuplicateSelected}
              disabled={selectedIds.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Duplicate
            </button>
            <label className="flex items-center gap-1 font-mono">
              <span>Sizes:</span>
              <input
                type="text"
                value={sizeRunInput}
                onChange={(e) => setSizeRunInput(e.target.value)}
                aria-label="Style size run"
                className="w-24 rounded border border-slate-500/40 bg-transparent px-1.5 py-0.5 text-[11px]"
              />
            </label>
            <label className="flex items-center gap-1 font-mono">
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
                className="w-14 rounded border border-slate-500/40 bg-transparent px-1.5 py-0.5 text-[11px]"
              />
            </label>
          </div>
        </div>
      )}

      {showAlignSmartBar && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-500/20 px-2.5 py-1 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onAlign6Way("ALIGN_LEFT")}
              disabled={selectedIds.length < 2}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Left
            </button>
            <button
              type="button"
              onClick={() => onAlign6Way("ALIGN_CENTER_H")}
              disabled={selectedIds.length < 2}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Center X
            </button>
            <button
              type="button"
              onClick={() => onAlign6Way("ALIGN_RIGHT")}
              disabled={selectedIds.length < 2}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Right
            </button>
            <button
              type="button"
              onClick={() => onAlign6Way("ALIGN_TOP")}
              disabled={selectedIds.length < 2}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Top
            </button>
            <button
              type="button"
              onClick={() => onAlign6Way("ALIGN_MIDDLE_V")}
              disabled={selectedIds.length < 2}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Middle Y
            </button>
            <button
              type="button"
              onClick={() => onAlign6Way("ALIGN_BOTTOM")}
              disabled={selectedIds.length < 2}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Bottom
            </button>
            <button
              type="button"
              onClick={() => onDistributeAxis("DISTRIBUTE_H")}
              disabled={selectedIds.length < 3}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Dist H
            </button>
            <button
              type="button"
              onClick={() => onDistributeAxis("DISTRIBUTE_V")}
              disabled={selectedIds.length < 3}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Dist V
            </button>
            <button
              type="button"
              onClick={onMergeShapeBuilder}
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
                    onApplyLiveCornerWidget(v);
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
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-500/20 px-2.5 py-1 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <select
              aria-label="Document category preset"
              value={docPreset}
              onChange={(e) =>
                onPresetChange(e.target.value as DocumentCategoryPreset)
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
                onOrientationChange(e.target.value as ArtboardOrientation)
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
              onClick={onCreateNewDocumentLayout}
              className={builderBtnClass}
            >
              Apply New Doc
            </button>

            <button
              type="button"
              onClick={onAddArtboard}
              className={panelToggleClass}
            >
              + Board
            </button>

            <button
              type="button"
              onClick={onDuplicateActiveArtboard}
              className={panelToggleClass}
            >
              Dup Board
            </button>

            <button
              type="button"
              onClick={onArrangeAllArtboards}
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
              onClick={onRenameActiveArtboard}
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
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-500/20 px-2.5 py-1 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onSaveProjectJson}
              className={builderBtnClass}
            >
              Save Project (.json)
            </button>
            <button
              type="button"
              onClick={onTriggerProjectJsonLoad}
              className={blockChip}
            >
              Load Project (.json)
            </button>
            <button
              type="button"
              onClick={onPrintTechPack}
              className={panelToggleClass}
            >
              Print / PDF Tech Pack
            </button>
            <button
              type="button"
              onClick={onExportPng}
              className={panelToggleClass}
            >
              Export PNG
            </button>
            <button
              type="button"
              onClick={onExportDxf}
              className={panelToggleClass}
            >
              Export DXF R12
            </button>
            <button
              type="button"
              onClick={onExportSvg}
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
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-500/20 px-2.5 py-1 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onCutSelected}
              disabled={selectedIds.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Cut
            </button>
            <button
              type="button"
              onClick={() => onPasteClipboard("IN_FRONT")}
              disabled={clipboardShapes.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Paste Front
            </button>
            <button
              type="button"
              onClick={() => onPasteClipboard("IN_BACK")}
              disabled={clipboardShapes.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Paste Back
            </button>
            <button
              type="button"
              onClick={() => onPasteClipboard("ALL_ARTBOARDS")}
              disabled={clipboardShapes.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Paste All Boards
            </button>
            <button
              type="button"
              onClick={onSelectInverse}
              className={panelToggleClass}
            >
              Inverse
            </button>
            <button
              type="button"
              onClick={() => onSelectSame("FILL")}
              disabled={!selectedShape}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Same Fill
            </button>
            <button
              type="button"
              onClick={() => onSelectSame("STITCH_DASH")}
              disabled={!selectedShape}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Same Stitch
            </button>
            <button
              type="button"
              onClick={onSaveCurrentSelection}
              disabled={selectedIds.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Save Sel
            </button>
            {savedSelections.map((ss) => (
              <button
                key={ss.id}
                type="button"
                onClick={() => onSelectSavedSelection(ss.artboardId, ss.shapeIds)}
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
              onClick={onApplyFindReplace}
              disabled={!findText.trim()}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Replace All
            </button>
          </div>
        </div>
      )}

      {showTransformMarksBar && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-500/20 px-2.5 py-1 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onFlipSelected("HORIZONTAL")}
              disabled={selectedIds.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Flip H
            </button>
            <button
              type="button"
              onClick={() => onFlipSelected("VERTICAL")}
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
              onClick={onApplyRotationDeg}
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
              onClick={onApplyCornerRadius}
              disabled={selectedIds.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Round
            </button>
            <button
              type="button"
              onClick={() => onApplyWarp("ARCH_UP")}
              disabled={selectedIds.length === 0}
              className={`${panelToggleClass} disabled:opacity-40`}
            >
              Arch Up
            </button>
            <button
              type="button"
              onClick={() => onApplyWarp("BULGE")}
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
              onClick={() => onInsertPatternMark("GRAINLINE")}
              className={blockChip}
            >
              + Grainline
            </button>
            <button
              type="button"
              onClick={() => onInsertPatternMark("NOTCH")}
              className={blockChip}
            >
              + Notch
            </button>
            <button
              type="button"
              onClick={() => onInsertPatternMark("DRILL_HOLE")}
              className={blockChip}
            >
              + Drill Hole
            </button>
          </div>
        </div>
      )}
    </>
  );
}
