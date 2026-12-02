"use client";

import React, { useState } from "react";

export type StudioDocUnit = "cm" | "in" | "px";

export interface StudioDocumentPreset {
  id: string;
  title: string;
  subtitle: string;
  category: "GARMENT_FLAT" | "TECH_PACK" | "BRAND_ICON" | "PRINT_MARKER";
  width: number;
  height: number;
  unit: StudioDocUnit;
  artboards: number;
  seamAllowanceMm: number;
  defaultStyleCode: string;
}

export interface RecentStyleEntry {
  styleCode: string;
  title: string;
  season: string;
  updatedLabel: string;
  exportPath: string;
}

export interface NewDocumentConfig {
  title: string;
  styleCode: string;
  presetId: string;
  width: number;
  height: number;
  unit: StudioDocUnit;
  artboards: number;
  seamAllowanceMm: number;
}

interface AlgoSketchHomeModalProps {
  mode: "HOME" | "NEW_DOC";
  onClose: () => void;
  onSwitchMode: (nextMode: "HOME" | "NEW_DOC") => void;
  onCreateDocument: (config: NewDocumentConfig) => void;
  onOpenRecentStyle: (entry: RecentStyleEntry) => void;
  recentStyles?: RecentStyleEntry[];
  isLightTheme?: boolean;
}

export const ALGOSKETCH_DOC_PRESETS: StudioDocumentPreset[] = [
  {
    id: "preset-front-back-flat",
    title: "Front & Back Garment Flat",
    subtitle: "Dual artboard technical flat with center fold axis",
    category: "GARMENT_FLAT",
    width: 1120,
    height: 620,
    unit: "px",
    artboards: 2,
    seamAllowanceMm: 12,
    defaultStyleCode: "AW-SS27-PL01",
  },
  {
    id: "preset-techpack-pom",
    title: "A3 Tech Pack & POM Spec Sheet",
    subtitle: "Landscape measurement callout & BOM layout",
    category: "TECH_PACK",
    width: 42,
    height: 29.7,
    unit: "cm",
    artboards: 2,
    seamAllowanceMm: 10,
    defaultStyleCode: "AW-SS27-TP01",
  },
  {
    id: "preset-brand-logo-icon",
    title: "Brand Woven Label & Icon (Square)",
    subtitle: "800 x 800 square artboard for neck labels & crests",
    category: "BRAND_ICON",
    width: 800,
    height: 800,
    unit: "px",
    artboards: 1,
    seamAllowanceMm: 5,
    defaultStyleCode: "AW-TRIM-01",
  },
  {
    id: "preset-sublimation-marker",
    title: "Wide Print & Marker Panel",
    subtitle: "60 in x 36 in placement & repeat layout",
    category: "PRINT_MARKER",
    width: 60,
    height: 36,
    unit: "in",
    artboards: 1,
    seamAllowanceMm: 15,
    defaultStyleCode: "AW-PRT-01",
  },
];

const DEFAULT_RECENT_STYLES: RecentStyleEntry[] = [
  {
    styleCode: "AW-SS27-PL01",
    title: "240 GSM Supima Drop-Shoulder Tee",
    season: "SS27",
    updatedLabel: "Saved in F:\\AlgowearStudio\\exports\\AW-SS27-PL01",
    exportPath:
      "F:\\AlgowearStudio\\exports\\AW-SS27-PL01\\AW-SS27-PL01_AlgoSpec_Part1A_1B_1to22.json",
  },
  {
    styleCode: "AW-SS27-SH04",
    title: "Relaxed Linen Camp-Collar Shirt",
    season: "SS27",
    updatedLabel: "Front + Back Flat | 12mm SA",
    exportPath:
      "F:\\AlgowearStudio\\exports\\AW-SS27-SH04\\AW-SS27-SH04_AlgoSpec_Part1A_1B_1to22.json",
  },
  {
    styleCode: "AW-SS27-TR02",
    title: "Pleated Straight-Leg Chino Trouser",
    season: "SS27",
    updatedLabel: "POM Spec + Grading Ready",
    exportPath:
      "F:\\AlgowearStudio\\exports\\AW-SS27-TR02\\AW-SS27-TR02_AlgoSpec_Part1A_1B_1to22.json",
  },
];

export default function AlgoSketchHomeModal({
  mode,
  onClose,
  onSwitchMode,
  onCreateDocument,
  onOpenRecentStyle,
  recentStyles = DEFAULT_RECENT_STYLES,
  isLightTheme = false,
}: AlgoSketchHomeModalProps) {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    ALGOSKETCH_DOC_PRESETS[0].id
  );
  const [docTitle, setDocTitle] = useState<string>(
    ALGOSKETCH_DOC_PRESETS[0].title
  );
  const [styleCode, setStyleCode] = useState<string>(
    ALGOSKETCH_DOC_PRESETS[0].defaultStyleCode
  );
  const [width, setWidth] = useState<number>(ALGOSKETCH_DOC_PRESETS[0].width);
  const [height, setHeight] = useState<number>(ALGOSKETCH_DOC_PRESETS[0].height);
  const [unit, setUnit] = useState<StudioDocUnit>(ALGOSKETCH_DOC_PRESETS[0].unit);
  const [artboards, setArtboards] = useState<number>(
    ALGOSKETCH_DOC_PRESETS[0].artboards
  );
  const [seamAllowanceMm, setSeamAllowanceMm] = useState<number>(
    ALGOSKETCH_DOC_PRESETS[0].seamAllowanceMm
  );

  const selectPreset = (preset: StudioDocumentPreset) => {
    setSelectedPresetId(preset.id);
    setDocTitle(preset.title);
    setStyleCode(preset.defaultStyleCode);
    setWidth(preset.width);
    setHeight(preset.height);
    setUnit(preset.unit);
    setArtboards(preset.artboards);
    setSeamAllowanceMm(preset.seamAllowanceMm);
  };

  const handleSubmitNewDoc = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateDocument({
      title: docTitle.trim() || "Untitled Garment Flat",
      styleCode: styleCode.trim() || "AW-SS27-NEW",
      presetId: selectedPresetId,
      width: Math.max(1, Number(width) || 1120),
      height: Math.max(1, Number(height) || 620),
      unit,
      artboards: Math.max(1, Math.min(8, Math.round(artboards || 1))),
      seamAllowanceMm: Math.max(
        0,
        Math.min(50, Math.round(seamAllowanceMm || 12))
      ),
    });
  };

  const shellBg = isLightTheme
    ? "border-[#cfc6b6] bg-[#faf7f2] text-[#1d211e]"
    : "border-slate-700 bg-slate-950 text-slate-100";
  const sideBg = isLightTheme
    ? "border-[#dcd5c7] bg-[#f1ece1]"
    : "border-slate-800 bg-slate-900/90";
  const cardBg = isLightTheme
    ? "border-[#d8d0c0] bg-white hover:border-[#2f4538]"
    : "border-slate-800 bg-slate-900/70 hover:border-emerald-500/70";
  const activeCardBg = isLightTheme
    ? "border-[#2f4538] bg-[#eef3ef]"
    : "border-emerald-500 bg-emerald-950/30";
  const inputCls = isLightTheme
    ? "border-[#c7bfb0] bg-white text-[#1d211e]"
    : "border-slate-700 bg-slate-900 text-slate-100";
  const primaryBtn = isLightTheme
    ? "bg-[#2f4538] text-white hover:bg-[#24362b]"
    : "bg-emerald-600 text-white hover:bg-emerald-500";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AlgoSketch Start & New Document Workspace"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
    >
      <div
        className={`flex max-h-[88vh] w-full max-w-4xl overflow-hidden rounded-xl border shadow-2xl ${shellBg}`}
      >
        <div
          className={`flex w-52 shrink-0 flex-col justify-between border-r p-4 ${sideBg}`}
        >
          <div className="space-y-2">
            <div className="mb-4">
              <p className="font-mono text-[10px] uppercase tracking-wider opacity-70">
                Algowear Studio
              </p>
              <h2 className="text-sm font-bold">AlgoSketch CAD</h2>
            </div>

            <button
              type="button"
              onClick={() => onSwitchMode("NEW_DOC")}
              className={`w-full rounded-lg px-3 py-2 text-left text-xs font-semibold transition ${primaryBtn}`}
            >
              + New File (Ctrl+N)
            </button>

            <button
              type="button"
              onClick={() => onSwitchMode("HOME")}
              className={`w-full rounded-lg border px-3 py-1.5 text-left text-xs font-medium transition ${
                mode === "HOME" ? activeCardBg : cardBg
              }`}
            >
              Home / Quick Start
            </button>

            <button
              type="button"
              onClick={() => onSwitchMode("NEW_DOC")}
              className={`w-full rounded-lg border px-3 py-1.5 text-left text-xs font-medium transition ${
                mode === "NEW_DOC" ? activeCardBg : cardBg
              }`}
            >
              Document Presets
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className={`w-full rounded-lg border px-3 py-1.5 text-xs font-medium ${cardBg}`}
          >
            Back to Canvas
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {mode === "HOME" ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold">
                    Welcome to AlgoSketch Studio
                  </h3>
                  <p className="text-xs opacity-75">
                    Start from an apparel flat preset or reopen a recent style
                    from F:\AlgowearStudio\exports.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded px-2 py-1 text-xs opacity-75 hover:opacity-100"
                >
                  ESC
                </button>
              </div>

              <div>
                <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wide opacity-75">
                  Start a New File
                </h4>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {ALGOSKETCH_DOC_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        selectPreset(preset);
                        onSwitchMode("NEW_DOC");
                      }}
                      className={`rounded-lg border p-3 text-left transition ${cardBg}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold">{preset.title}</span>
                        <span className="rounded bg-black/15 px-1.5 py-0.5 font-mono text-[10px]">
                          {preset.width}x{preset.height} {preset.unit}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] opacity-75">
                        {preset.subtitle}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wide opacity-75">
                  Recent Styles & Local Exports
                </h4>
                <div className="space-y-2">
                  {recentStyles.map((item) => (
                    <div
                      key={item.styleCode}
                      className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 ${cardBg}`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold">
                            {item.styleCode}
                          </span>
                          <span className="text-xs font-medium">
                            {item.title}
                          </span>
                        </div>
                        <p className="mt-0.5 font-mono text-[10px] opacity-70">
                          {item.updatedLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenRecentStyle(item)}
                        className={`rounded px-2.5 py-1 text-xs font-semibold ${primaryBtn}`}
                      >
                        Open
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitNewDoc} className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold">New Document</h3>
                  <p className="text-xs opacity-75">
                    Configure artboard size, measurement units, and seam
                    allowance before opening the canvas.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSwitchMode("HOME")}
                  className="text-xs underline opacity-80 hover:opacity-100"
                >
                  Back to Home
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {ALGOSKETCH_DOC_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => selectPreset(preset)}
                    className={`rounded-lg border p-2.5 text-left text-xs transition ${
                      selectedPresetId === preset.id ? activeCardBg : cardBg
                    }`}
                  >
                    <div className="font-semibold">{preset.title}</div>
                    <div className="mt-1 font-mono text-[10px] opacity-75">
                      {preset.width} x {preset.height} {preset.unit}
                    </div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block text-xs">
                  <span className="mb-1 block font-medium">Document Name</span>
                  <input
                    type="text"
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    className={`w-full rounded border px-2.5 py-1.5 text-xs ${inputCls}`}
                  />
                </label>

                <label className="block text-xs">
                  <span className="mb-1 block font-medium">Style Code</span>
                  <input
                    type="text"
                    value={styleCode}
                    onChange={(e) => setStyleCode(e.target.value)}
                    className={`w-full rounded border px-2.5 py-1.5 font-mono text-xs ${inputCls}`}
                  />
                </label>

                <label className="block text-xs">
                  <span className="mb-1 block font-medium">Width</span>
                  <input
                    type="number"
                    step="any"
                    min={1}
                    value={width}
                    onChange={(e) => setWidth(Number(e.target.value))}
                    className={`w-full rounded border px-2.5 py-1.5 font-mono text-xs ${inputCls}`}
                  />
                </label>

                <label className="block text-xs">
                  <span className="mb-1 block font-medium">Height</span>
                  <input
                    type="number"
                    step="any"
                    min={1}
                    value={height}
                    onChange={(e) => setHeight(Number(e.target.value))}
                    className={`w-full rounded border px-2.5 py-1.5 font-mono text-xs ${inputCls}`}
                  />
                </label>

                <label className="block text-xs">
                  <span className="mb-1 block font-medium">Units</span>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as StudioDocUnit)}
                    className={`w-full rounded border px-2.5 py-1.5 text-xs ${inputCls}`}
                  >
                    <option value="px">Pixels (px)</option>
                    <option value="cm">Centimeters (cm)</option>
                    <option value="in">Inches (in)</option>
                  </select>
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="block text-xs">
                    <span className="mb-1 block font-medium">Artboards</span>
                    <input
                      type="number"
                      min={1}
                      max={8}
                      value={artboards}
                      onChange={(e) => setArtboards(Number(e.target.value))}
                      className={`w-full rounded border px-2.5 py-1.5 font-mono text-xs ${inputCls}`}
                    />
                  </label>
                  <label className="block text-xs">
                    <span className="mb-1 block font-medium">Seam (mm)</span>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={seamAllowanceMm}
                      onChange={(e) =>
                        setSeamAllowanceMm(Number(e.target.value))
                      }
                      className={`w-full rounded border px-2.5 py-1.5 font-mono text-xs ${inputCls}`}
                    />
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-500/20 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className={`rounded-lg border px-4 py-1.5 text-xs font-medium ${cardBg}`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${primaryBtn}`}
                >
                  Create Document
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
