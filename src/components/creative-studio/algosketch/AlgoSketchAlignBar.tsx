"use client";

import React from "react";
import {
  AlignMode,
  alignSelectedShapes,
  DistributeAxis,
  distributeSelectedShapes,
} from "./illustratorAlignOps";
import { GarmentShape } from "./sketchTypes";

interface AlgoSketchAlignBarProps {
  shapes: GarmentShape[];
  selectedIds: string[];
  artboardWidth: number;
  artboardHeight: number;
  onApplyShapes: (nextShapes: GarmentShape[], statusMsg: string) => void;
  isLightTheme?: boolean;
}

const ALIGN_BUTTONS: Array<{ mode: AlignMode; label: string }> = [
  { mode: "ALIGN_LEFT", label: "Align Left" },
  { mode: "ALIGN_CENTER_X", label: "Align Center H" },
  { mode: "ALIGN_RIGHT", label: "Align Right" },
  { mode: "ALIGN_TOP", label: "Align Top" },
  { mode: "ALIGN_MIDDLE_Y", label: "Align Middle V" },
  { mode: "ALIGN_BOTTOM", label: "Align Bottom" },
];

export default function AlgoSketchAlignBar({
  shapes,
  selectedIds,
  artboardWidth,
  artboardHeight,
  onApplyShapes,
  isLightTheme = false,
}: AlgoSketchAlignBarProps) {
  const handleAlign = (mode: AlignMode, label: string) => {
    if (selectedIds.length === 0) {
      onApplyShapes(shapes, "Select 1+ shapes to align (single = artboard, multi = selection).");
      return;
    }
    const next = alignSelectedShapes(
      shapes,
      selectedIds,
      mode,
      artboardWidth,
      artboardHeight
    );
    const scope = selectedIds.length > 1 ? `${selectedIds.length} items` : "artboard";
    onApplyShapes(next, `${label} (${scope})`);
  };

  const handleDistribute = (axis: DistributeAxis) => {
    if (selectedIds.length < 3) {
      onApplyShapes(
        shapes,
        `Select at least 3 shapes to distribute ${axis.toLowerCase()}ly.`
      );
      return;
    }
    const next = distributeSelectedShapes(shapes, selectedIds, axis);
    onApplyShapes(
      next,
      `Distributed ${selectedIds.length} items ${axis.toLowerCase()}ly`
    );
  };

  const barClass = isLightTheme
    ? "border-[#d8d0c2] bg-[#f8f5ee] text-[#1d211e]"
    : "border-slate-700/70 bg-slate-900/95 text-slate-100";
  const btnClass = isLightTheme
    ? "border-[#b8afa0] bg-white text-[#1d211e] hover:bg-[#ebe4d5]"
    : "border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700";

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 border-b px-3 py-1.5 text-xs ${barClass}`}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-semibold text-indigo-500 mr-0.5">
          Align &amp; Distribute:
        </span>
        {ALIGN_BUTTONS.map((btn) => (
          <button
            key={btn.mode}
            type="button"
            onClick={() => handleAlign(btn.mode, btn.label)}
            className={`rounded border px-2 py-0.5 text-[11px] font-medium transition ${btnClass}`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => handleDistribute("HORIZONTAL")}
          className="rounded border border-indigo-600 bg-indigo-600 px-2.5 py-0.5 text-[11px] font-semibold text-white hover:bg-indigo-700"
        >
          Distribute H
        </button>
        <button
          type="button"
          onClick={() => handleDistribute("VERTICAL")}
          className="rounded border border-indigo-600 bg-indigo-600 px-2.5 py-0.5 text-[11px] font-semibold text-white hover:bg-indigo-700"
        >
          Distribute V
        </button>
      </div>
    </div>
  );
}