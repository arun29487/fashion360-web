"use client";

import React from "react";
import {
  FabricSwatchSpec,
  GarmentShape,
  STITCH_DASH_MAP,
  StitchPreset,
} from "./sketchTypes";

interface AlgoSketchStitchSwatchBarProps {
  selectedShape: GarmentShape | null;
  selectedCount: number;
  swatches: FabricSwatchSpec[];
  onUpdateSelected: (patch: Partial<GarmentShape>) => void;
  onApplySwatch: (swatch: FabricSwatchSpec) => void;
  onStatus: (msg: string) => void;
  isLightTheme?: boolean;
}

const STITCH_PALETTE: Array<{
  strokeWidth: number;
  stroke: string;
}> = [
  { strokeWidth: 1.4, stroke: "#0f172a" },
  { strokeWidth: 1.8, stroke: "#b45309" },
  { strokeWidth: 2.2, stroke: "#0f766e" },
  { strokeWidth: 1.2, stroke: "#1d4ed8" },
  { strokeWidth: 1.5, stroke: "#334155" },
];

export default function AlgoSketchStitchSwatchBar({
  selectedShape,
  selectedCount,
  swatches,
  onUpdateSelected,
  onApplySwatch,
  onStatus,
  isLightTheme = false,
}: AlgoSketchStitchSwatchBarProps) {
  const currentWidth = selectedShape?.strokeWidth ?? 1.5;
  const activePreset = selectedShape?.stitchPreset;
  const presetKeys = Object.keys(STITCH_DASH_MAP) as StitchPreset[];

  const stitchPresets = presetKeys.map((presetId, index) => {
    const style = STITCH_PALETTE[index % STITCH_PALETTE.length];
    const formattedLabel = String(presetId)
      .replace(/[_-]+/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
    return {
      id: presetId,
      label: formattedLabel,
      strokeWidth: style.strokeWidth,
      stroke: style.stroke,
    };
  });

  const applyStitch = (preset: (typeof stitchPresets)[number]) => {
    if (selectedCount === 0) {
      onStatus("Select a pattern piece or line first to apply a stitch preset.");
      return;
    }
    onUpdateSelected({
      stitchPreset: preset.id,
      dashArray: STITCH_DASH_MAP[preset.id],
      strokeWidth: preset.strokeWidth,
      stroke: preset.stroke,
    });
    onStatus(`Applied ${preset.label} to ${selectedCount} selected item(s)`);
  };

  const applyWidth = (nextWidth: number) => {
    if (selectedCount === 0) return;
    const clamped = Math.max(0.5, Math.min(12, Number(nextWidth.toFixed(1))));
    onUpdateSelected({ strokeWidth: clamped });
  };

  const applyColorway = (swatch: FabricSwatchSpec) => {
    if (selectedCount === 0) {
      onStatus(`Select a shape to apply swatch "${swatch.name}".`);
      return;
    }
    onApplySwatch(swatch);
    onStatus(`Applied swatch ${swatch.name} to selection`);
  };

  const barClass = isLightTheme
    ? "border-[#d8d0c2] bg-[#faf7f0] text-[#1d211e]"
    : "border-slate-700/70 bg-slate-900/90 text-slate-100";
  const chipInactive = isLightTheme
    ? "border-[#cbc2b2] bg-white text-[#2d322e] hover:bg-[#efe9dd]"
    : "border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700";
  const chipActive =
    "border-amber-500 bg-amber-500 text-slate-950 font-semibold";

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 border-b px-3 py-1.5 text-xs ${barClass}`}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-semibold text-amber-500 mr-0.5">
          Stitch &amp; Stroke:
        </span>
        {stitchPresets.map((preset) => {
          const isCurrent = activePreset === preset.id;
          return (
            <button
              key={String(preset.id)}
              type="button"
              onClick={() => applyStitch(preset)}
              className={`rounded border px-2 py-0.5 text-[11px] transition ${
                isCurrent ? chipActive : chipInactive
              }`}
            >
              {preset.label}
            </button>
          );
        })}

        <label className="ml-1.5 flex items-center gap-1 text-[11px] opacity-85">
          <span>Wt</span>
          <input
            type="number"
            step="0.5"
            min="0.5"
            max="12"
            value={currentWidth}
            onChange={(e) => applyWidth(Number(e.target.value) || 1.5)}
            className="w-14 rounded border border-slate-600/60 bg-slate-950 px-1.5 py-0.5 text-[11px] text-white"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-semibold text-sky-400 mr-0.5">Swatches:</span>
        {swatches.map((sw) => {
          const isSelectedSwatch = selectedShape?.swatchId === sw.id;
          const gsmLabel = sw.gsm ? ` (${sw.gsm} GSM)` : "";
          return (
            <button
              key={sw.id}
              type="button"
              title={`${sw.name}${gsmLabel}`}
              onClick={() => applyColorway(sw)}
              className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] transition ${
                isSelectedSwatch ? chipActive : chipInactive
              }`}
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/30"
                style={{ backgroundColor: sw.hex }}
              />
              <span>{sw.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}