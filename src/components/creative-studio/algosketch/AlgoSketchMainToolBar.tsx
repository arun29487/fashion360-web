"use client";

import React from "react";
import { SketchToolId } from "./sketchTypes";

interface AlgoSketchMainToolBarProps {
  activeTool?: SketchToolId;
  onSelectTool?: (tool: SketchToolId) => void;
  selectedCount: number;
  zoomPct: number;
  onZoomChange: (nextZoom: number) => void;
  showGrid: boolean;
  onToggleGrid: () => void;
  showRulers: boolean;
  onToggleRulers: () => void;
  snapEnabled: boolean;
  onToggleSnap: () => void;
  mirrorEnabled: boolean;
  onToggleMirror: () => void;
  showPrintTiles: boolean;
  onTogglePrintTiles: () => void;
  onDeleteSelected: () => void;
  onClearBoard: () => void;
  onOpenNewDoc?: () => void;
  onSaveExport?: () => void;
  onExportBom?: () => void;
  isLightTheme?: boolean;
}

export default function AlgoSketchMainToolBar({
  activeTool,
  selectedCount,
  zoomPct,
  onZoomChange,
  showGrid,
  onToggleGrid,
  showRulers,
  onToggleRulers,
  snapEnabled,
  onToggleSnap,
  mirrorEnabled,
  onToggleMirror,
  showPrintTiles,
  onTogglePrintTiles,
  onDeleteSelected,
  onClearBoard,
  isLightTheme = false,
}: AlgoSketchMainToolBarProps) {
  const barSurface = isLightTheme
    ? "border-[#dcd5c7] bg-[#f4efe6] text-[#1d211e]"
    : "border-slate-800 bg-slate-900/95 text-slate-100";

  const toolIdle = isLightTheme
    ? "border-[#cfc6b6] bg-white text-[#3d372f] hover:bg-[#eae3d5]"
    : "border-slate-700/80 bg-slate-950/80 text-slate-300 hover:bg-slate-800";

  const toggleBtn = (active: boolean) =>
    active
      ? isLightTheme
        ? "border-amber-700/60 bg-amber-100 text-amber-950 font-semibold"
        : "border-amber-500/60 bg-amber-950/50 text-amber-200 font-semibold"
      : isLightTheme
      ? "border-[#cfc6b6] bg-white text-[#5d554b] hover:bg-[#eae3d5]"
      : "border-slate-700/80 bg-slate-950/60 text-slate-400 hover:bg-slate-800";

  return (
    <div
      role="toolbar"
      aria-label="AlgoSketch Main Tool Bar"
      className={`flex shrink-0 flex-wrap items-center justify-end gap-1.5 border-b px-3 py-1.5 text-[11px] ${barSurface}`}
    >
      {activeTool && (
        <span
          className="rounded border border-slate-500/30 px-2 py-0.5 font-mono text-[10px] opacity-75"
          title="Active CAD Tool"
        >
          Tool: {activeTool}
        </span>
      )}

      <button
        type="button"
        onClick={onToggleSnap}
        className={`rounded border px-2 py-0.5 transition ${toggleBtn(
          snapEnabled
        )}`}
      >
        Snap: {snapEnabled ? "ON" : "OFF"}
      </button>
      <button
        type="button"
        onClick={onToggleMirror}
        className={`rounded border px-2 py-0.5 transition ${toggleBtn(
          mirrorEnabled
        )}`}
      >
        Mirror: {mirrorEnabled ? "ON" : "OFF"}
      </button>
      <button
        type="button"
        onClick={onToggleGrid}
        className={`rounded border px-2 py-0.5 transition ${toggleBtn(
          showGrid
        )}`}
      >
        Grid
      </button>
      <button
        type="button"
        onClick={onToggleRulers}
        className={`rounded border px-2 py-0.5 transition ${toggleBtn(
          showRulers
        )}`}
      >
        Rulers
      </button>
      <button
        type="button"
        onClick={onTogglePrintTiles}
        className={`rounded border px-2 py-0.5 transition ${toggleBtn(
          showPrintTiles
        )}`}
      >
        Tiles
      </button>

      <div className="mx-0.5 h-3.5 w-px bg-slate-500/30" />

      <button
        type="button"
        onClick={() => onZoomChange(Math.max(25, zoomPct - 10))}
        className={`rounded border px-1.5 py-0.5 font-mono ${toolIdle}`}
        aria-label="Zoom out"
      >
        -
      </button>
      <button
        type="button"
        onClick={() => onZoomChange(100)}
        className={`rounded border px-2 py-0.5 font-mono ${toolIdle}`}
        title="Reset zoom to 100%"
      >
        {zoomPct}%
      </button>
      <button
        type="button"
        onClick={() => onZoomChange(Math.min(300, zoomPct + 10))}
        className={`rounded border px-1.5 py-0.5 font-mono ${toolIdle}`}
        aria-label="Zoom in"
      >
        +
      </button>

      <div className="mx-0.5 h-3.5 w-px bg-slate-500/30" />

      <button
        type="button"
        onClick={onDeleteSelected}
        disabled={selectedCount === 0}
        className={`rounded border px-2 py-0.5 disabled:opacity-40 ${toolIdle}`}
      >
        Delete ({selectedCount})
      </button>
      <button
        type="button"
        onClick={onClearBoard}
        className={`rounded border px-2 py-0.5 ${toolIdle}`}
      >
        Clear
      </button>
    </div>
  );
}