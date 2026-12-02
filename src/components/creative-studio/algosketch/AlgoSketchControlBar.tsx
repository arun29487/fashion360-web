"use client";

import React, { useState } from "react";
import { AlgoSketchToolIcon } from "../../algosketch/AlgoSketchIcons";
import {
  buildCssGradientPreview,
  DEFAULT_GRADIENT_STOPS,
  GradientKind,
  GradientSpec,
  resetDefaultColors,
  swapFillAndStroke,
} from "./engines/colorGradientEngine";
import {
  BooleanOp,
  CornerStyle,
  GarmentShape,
  MAX_ZOOM,
  MIN_ZOOM,
  STITCH_DASH_MAP,
  SketchToolId,
} from "./sketchTypes";

interface AlgoSketchControlBarProps {
  activeTool: SketchToolId;
  onSelectTool?: (tool: SketchToolId) => void;
  selectedShape: GarmentShape | null;
  selectedCount: number;
  zoomPct: number;
  onZoomChange: (nextZoomPct: number) => void;
  showGrid: boolean;
  onToggleGrid: () => void;
  showRulers: boolean;
  onToggleRulers: () => void;
  snapEnabled: boolean;
  onToggleSnap: () => void;
  mirrorEnabled: boolean;
  onToggleMirror: () => void;
  showPrintTiles?: boolean;
  onTogglePrintTiles?: () => void;
  artboardSize?: { width: number; height: number };
  onResizeArtboard?: (width: number, height: number) => void;
  onUpdateShape: (patch: Partial<GarmentShape>) => void;
  onBooleanOp: (op: BooleanOp) => void;
  onExportSvg: () => void;
  isLightTheme?: boolean;
}

type ColorTarget = "FILL" | "STROKE";
type PatternKind = "none" | "stripes" | "grid" | "dots" | "diagonal";

interface SwatchTile {
  id: string;
  label: string;
  value: string;
  isNone?: boolean;
}

const DIRECT_SWATCH_TILES: SwatchTile[] = [
  { id: "sw-none", label: "None (Transparent)", value: "none", isNone: true },
  { id: "sw-white", label: "Optic White", value: "#ffffff" },
  { id: "sw-silver", label: "Silver Mist", value: "#e2e8f0" },
  { id: "sw-slate", label: "Cool Slate", value: "#94a3b8" },
  { id: "sw-charcoal", label: "Charcoal", value: "#334155" },
  { id: "sw-black", label: "Jet Black", value: "#0f172a" },
  { id: "sw-coral", label: "Coral", value: "#fb7185" },
  { id: "sw-crimson", label: "Crimson Red", value: "#dc2626" },
  { id: "sw-amber", label: "Marigold Gold", value: "#f59e0b" },
  { id: "sw-butter", label: "Butter Yellow", value: "#fef08a" },
  { id: "sw-lime", label: "Fresh Lime", value: "#a3e635" },
  { id: "sw-emerald", label: "Emerald", value: "#10b981" },
  { id: "sw-forest", label: "Forest Olive", value: "#2f4538" },
  { id: "sw-teal", label: "Tiruppur Teal", value: "#0f766e" },
  { id: "sw-sky", label: "Sky Blue", value: "#38bdf8" },
  { id: "sw-cobalt", label: "Royal Cobalt", value: "#2563eb" },
  { id: "sw-navy", label: "Midnight Navy", value: "#1e3a8a" },
  { id: "sw-purple", label: "Royal Purple", value: "#a855f7" },
  { id: "sw-sand", label: "Oatmeal Ecru", value: "#e7dec8" },
  { id: "sw-cocoa", label: "Cocoa", value: "#78350f" },
];

const PATTERN_PRESETS: Array<{ id: PatternKind; label: string }> = [
  { id: "none", label: "Solid" },
  { id: "stripes", label: "Stripes" },
  { id: "grid", label: "Grid" },
  { id: "dots", label: "Pin-Dot" },
  { id: "diagonal", label: "Twill" },
];

const STITCH_OPTIONS: Array<{
  id: NonNullable<GarmentShape["stitchPreset"]>;
  label: string;
}> = [
  { id: "SOLID_SEAM", label: "Seam" },
  { id: "SINGLE_NEEDLE", label: "1-Needle" },
  { id: "TWIN_NEEDLE", label: "Twin" },
  { id: "CHAINSTITCH", label: "Chain" },
  { id: "ZIG_ZAG", label: "ZigZag" },
];

const CORNER_STYLES: CornerStyle[] = ["ROUND", "INVERTED", "CHAMFER"];
const BOOLEAN_OPS: Array<{ id: BooleanOp; label: string }> = [
  { id: "UNION", label: "Unite" },
  { id: "SUBTRACT", label: "Minus Front" },
  { id: "INTERSECT", label: "Intersect" },
  { id: "DIVIDE", label: "Divide" },
];

const ARTBOARD_PRESETS: Array<{ label: string; width: number; height: number }> = [
  { label: "1120×620", width: 1120, height: 620 },
  { label: "1280×720", width: 1280, height: 720 },
  { label: "1440×900", width: 1440, height: 900 },
];

function formatToolTitle(rawId: string): string {
  return rawId
    .split("_")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
    .join(" ");
}

function getPatternCss(
  kind: PatternKind,
  fg: string,
  bg: string,
  tilePx: number,
  offsetPx: number
): React.CSSProperties {
  const sz = Math.max(6, Math.min(24, tilePx));
  const pos = `${offsetPx}px ${offsetPx}px`;
  if (kind === "none") return { backgroundColor: bg };
  if (kind === "stripes") {
    return {
      backgroundColor: bg,
      backgroundPosition: pos,
      backgroundImage: `repeating-linear-gradient(90deg, ${fg} 0px, ${fg} 2px, transparent 2px, transparent ${sz}px)`,
    };
  }
  if (kind === "diagonal") {
    return {
      backgroundColor: bg,
      backgroundPosition: pos,
      backgroundImage: `repeating-linear-gradient(45deg, ${fg} 0px, ${fg} 2px, transparent 2px, transparent ${sz}px)`,
    };
  }
  if (kind === "grid") {
    return {
      backgroundColor: bg,
      backgroundPosition: pos,
      backgroundSize: `${sz}px ${sz}px`,
      backgroundImage: `linear-gradient(${fg} 1px, transparent 1px), linear-gradient(90deg, ${fg} 1px, transparent 1px)`,
    };
  }
  return {
    backgroundColor: bg,
    backgroundPosition: pos,
    backgroundSize: `${sz}px ${sz}px`,
    backgroundImage: `radial-gradient(${fg} 1.5px, transparent 1.5px)`,
  };
}

export default function AlgoSketchControlBar({
  activeTool,
  onSelectTool,
  selectedShape,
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
  showPrintTiles = false,
  onTogglePrintTiles,
  artboardSize,
  onResizeArtboard,
  onUpdateShape,
  onBooleanOp,
  onExportSvg,
  isLightTheme = false,
}: AlgoSketchControlBarProps) {
  const [moreOpen, setMoreOpen] = useState<boolean>(false);
  const [swatchOpen, setSwatchOpen] = useState<boolean>(false);
  const [colorTarget, setColorTarget] = useState<ColorTarget>("FILL");
  const [localFill, setLocalFill] = useState<string>("#e2e8f0");
  const [localStroke, setLocalStroke] = useState<string>("#1e293b");
  const [patternKind, setPatternKind] = useState<PatternKind>("none");
  const [tileSize, setTileSize] = useState<number>(12);
  const [tileOffset, setTileOffset] = useState<number>(0);
  const [gradOpen, setGradOpen] = useState<boolean>(false);
  const [gradSpec, setGradSpec] = useState<GradientSpec>({
    kind: "none",
    angleDeg: 90,
    stops: DEFAULT_GRADIENT_STOPS,
  });

  const barClass = isLightTheme
    ? "border-[#dcd5c7] bg-[#f7f4ee] text-[#1d211e]"
    : "border-slate-800 bg-slate-900/90 text-slate-100";
  const pillClass = isLightTheme
    ? "border-[#cfc6b6] bg-[#ffffff] text-[#1d211e] hover:bg-[#efe9dd]"
    : "border-slate-700 bg-slate-950 text-slate-200 hover:bg-slate-800";
  const activePillClass = isLightTheme
    ? "border-[#2f4538] bg-[#2f4538] text-[#f7f5f0]"
    : "border-emerald-500 bg-emerald-600 text-white";
  const popoverClass = isLightTheme
    ? "border-[#cfc6b6] bg-[#faf7f2] text-[#1d211e]"
    : "border-slate-700 bg-slate-900 text-slate-100";
  const mutedLabel = isLightTheme ? "text-[#5d554b]" : "text-slate-400";

  const currentStitch: NonNullable<GarmentShape["stitchPreset"]> =
    selectedShape?.stitchPreset ?? "SINGLE_NEEDLE";
  const currentCornerStyle: CornerStyle = selectedShape?.cornerStyle ?? "ROUND";
  const currentCornerRadius = selectedShape?.cornerRadius ?? 0;
  const currentStrokeWidth = selectedShape?.strokeWidth ?? 1.5;

  const activeFillHex =
    selectedShape?.fill && selectedShape.fill !== "none"
      ? selectedShape.fill
      : localFill;
  const activeStrokeHex = selectedShape?.stroke ?? localStroke;

  function applyColorValue(val: string, target: ColorTarget = colorTarget) {
    if (target === "FILL") {
      if (val !== "none") setLocalFill(val);
      onUpdateShape({ fill: val });
    } else {
      const nextStroke = val === "none" ? "transparent" : val;
      setLocalStroke(nextStroke);
      onUpdateShape({ stroke: nextStroke });
    }
  }

  function handleSwap() {
    const res = swapFillAndStroke(
      {
        fillColor: activeFillHex,
        strokeColor: activeStrokeHex,
        fillGradient: gradSpec,
        lastSampledColor: activeFillHex,
      },
      selectedShape
    );
    setLocalFill(res.nextState.fillColor);
    setLocalStroke(res.nextState.strokeColor);
    onUpdateShape(res.patch);
  }

  function handleResetDefault() {
    const res = resetDefaultColors({
      fillColor: activeFillHex,
      strokeColor: activeStrokeHex,
      fillGradient: gradSpec,
      lastSampledColor: activeFillHex,
    });
    setLocalFill("#ffffff");
    setLocalStroke("#0f172a");
    setPatternKind("none");
    setTileOffset(0);
    setGradSpec(res.nextState.fillGradient);
    onUpdateShape(res.patch);
  }

  function applyGradient(nextGrad: GradientSpec) {
    setGradSpec(nextGrad);
    if (nextGrad.kind === "none") return;
    const primaryStop = nextGrad.stops[0]?.color ?? activeFillHex;
    setLocalFill(primaryStop);
    onUpdateShape({ fill: primaryStop });
  }

  function updateStopColor(index: 0 | 1, color: string) {
    const updatedStops = gradSpec.stops.map((st, i) =>
      i === index ? { ...st, color } : st
    );
    const next: GradientSpec = {
      ...gradSpec,
      kind: gradSpec.kind === "none" ? "linear" : gradSpec.kind,
      stops: updatedStops,
    };
    setGradSpec(next);
    if (index === 0) {
      setLocalFill(color);
      onUpdateShape({ fill: color });
    }
  }

  const gradPreviewStyle =
    gradSpec.kind !== "none"
      ? { background: buildCssGradientPreview(gradSpec) }
      : undefined;

  return (
    <div
      role="region"
      aria-label="Silhouette Studio Control Bar"
      className={`relative shrink-0 border-b px-2.5 py-1 font-sans text-[11px] font-medium ${barClass}`}
    >
      <div className="flex flex-nowrap items-center justify-between gap-1.5 overflow-x-auto">
        <div className="flex shrink-0 items-center gap-1.5">
          <span className={`whitespace-nowrap text-[11px] font-medium ${mutedLabel}`}>
            {selectedShape
              ? `${selectedShape.name}`
              : selectedCount > 1
              ? `${selectedCount} selected`
              : `Tool: ${formatToolTitle(activeTool)}`}
          </span>

          <label className="inline-flex h-6 shrink-0 items-center gap-1 text-[11px] font-medium">
            <span className={mutedLabel}>Stroke</span>
            <input
              type="color"
              aria-label="Stroke color"
              value={activeStrokeHex}
              onChange={(e) => {
                setColorTarget("STROKE");
                applyColorValue(e.target.value, "STROKE");
              }}
              className="h-4 w-5 cursor-pointer rounded border border-slate-500/30 bg-transparent p-0"
            />
          </label>

          <label className="inline-flex h-6 shrink-0 items-center gap-1 text-[11px] font-medium">
            <span className={mutedLabel}>Fill</span>
            <input
              type="color"
              aria-label="Fill color"
              value={activeFillHex}
              onChange={(e) => {
                setColorTarget("FILL");
                applyColorValue(e.target.value, "FILL");
              }}
              className="h-4 w-5 cursor-pointer rounded border border-slate-500/30 bg-transparent p-0"
            />
          </label>

          <label className="inline-flex h-6 shrink-0 items-center gap-1 text-[11px] font-medium">
            <span className={mutedLabel}>Wt</span>
            <input
              type="number"
              aria-label="Stroke width"
              min={0.5}
              max={12}
              step={0.5}
              value={currentStrokeWidth}
              onChange={(e) => {
                const wt = Math.max(0.5, Number(e.target.value) || 1);
                onUpdateShape({ strokeWidth: wt });
              }}
              className={`h-6 w-12 rounded border px-1.5 text-[11px] font-normal ${pillClass}`}
            />
          </label>

          <div
            className="inline-flex shrink-0 items-center gap-1"
            role="group"
            aria-label="Stitch preset"
          >
            {STITCH_OPTIONS.map((st) => {
              const active = currentStitch === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() =>
                    onUpdateShape({
                      stitchPreset: st.id,
                      dashArray: STITCH_DASH_MAP[st.id],
                    })
                  }
                  className={`inline-flex h-6 shrink-0 items-center whitespace-nowrap rounded border px-2 text-[11px] font-medium transition ${
                    active ? activePillClass : pillClass
                  }`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setMoreOpen((o) => !o)}
            className={`inline-flex h-6 shrink-0 items-center whitespace-nowrap rounded border px-2 text-[11px] font-medium ${
              moreOpen ? activePillClass : pillClass
            }`}
          >
            {moreOpen ? "Less" : "More"}
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <div className="inline-flex shrink-0 items-center gap-1">
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() =>
                onZoomChange(Math.max(MIN_ZOOM, Math.round(zoomPct / 1.25)))
              }
              className={`inline-flex h-6 items-center rounded border px-1.5 text-[11px] font-medium ${pillClass}`}
            >
              -
            </button>
            <span className="min-w-[38px] text-center text-[11px] font-medium">
              {zoomPct}%
            </span>
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() =>
                onZoomChange(Math.min(MAX_ZOOM, Math.round(zoomPct * 1.25)))
              }
              className={`inline-flex h-6 items-center rounded border px-1.5 text-[11px] font-medium ${pillClass}`}
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={onExportSvg}
            className={`inline-flex h-6 shrink-0 items-center gap-1 whitespace-nowrap rounded border px-2 text-[11px] font-medium transition ${pillClass}`}
          >
            <AlgoSketchToolIcon tool="EXPORT" size={12} />
            <span>SVG</span>
          </button>
        </div>
      </div>

      {moreOpen && (
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 border-t border-slate-500/20 pt-1.5 text-[11px] font-medium">
          <button
            type="button"
            onClick={() => setSwatchOpen((o) => !o)}
            className={`inline-flex h-6 items-center gap-1.5 rounded border px-2 text-[11px] font-medium ${
              swatchOpen ? activePillClass : pillClass
            }`}
          >
            <span
              className="h-3 w-3 rounded-xs border border-slate-500/40"
              style={{
                backgroundColor:
                  colorTarget === "FILL" ? activeFillHex : activeStrokeHex,
              }}
            />
            <span>Swatches</span>
          </button>

          <button
            type="button"
            onClick={handleSwap}
            className={`inline-flex h-6 items-center rounded border px-2 text-[11px] font-medium ${pillClass}`}
          >
            Swap (X)
          </button>

          <button
            type="button"
            onClick={handleResetDefault}
            className={`inline-flex h-6 items-center rounded border px-2 text-[11px] font-medium ${pillClass}`}
          >
            Default (D)
          </button>

          <button
            type="button"
            onClick={() => setGradOpen((o) => !o)}
            style={gradPreviewStyle}
            className={`inline-flex h-6 items-center rounded border px-2 text-[11px] font-medium ${
              gradSpec.kind !== "none" ? "text-white drop-shadow" : pillClass
            }`}
          >
            Grad ({gradSpec.kind === "none" ? "Off" : gradSpec.kind})
          </button>

          {onSelectTool && (
            <button
              type="button"
              onClick={() => onSelectTool("eyedropper")}
              className={`inline-flex h-6 items-center rounded border px-2 text-[11px] font-medium ${
                activeTool === "eyedropper" ? activePillClass : pillClass
              }`}
            >
              Picker (I)
            </button>
          )}

          {selectedShape && (
            <div className="inline-flex items-center gap-1">
              <span className={mutedLabel}>Corner</span>
              <input
                type="number"
                aria-label="Corner radius"
                min={0}
                max={80}
                step={2}
                value={currentCornerRadius}
                onChange={(e) =>
                  onUpdateShape({
                    cornerRadius: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className={`h-6 w-12 rounded border px-1.5 text-[11px] font-normal ${pillClass}`}
              />
              {CORNER_STYLES.map((cs) => (
                <button
                  key={cs}
                  type="button"
                  onClick={() => onUpdateShape({ cornerStyle: cs })}
                  className={`inline-flex h-6 items-center rounded border px-1.5 text-[11px] font-medium ${
                    currentCornerStyle === cs ? activePillClass : pillClass
                  }`}
                >
                  {cs.slice(0, 3)}
                </button>
              ))}
            </div>
          )}

          {selectedCount >= 2 &&
            BOOLEAN_OPS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => onBooleanOp(b.id)}
                className={`inline-flex h-6 items-center rounded border px-2 text-[11px] font-medium ${pillClass}`}
              >
                {b.label}
              </button>
            ))}

          <button
            type="button"
            onClick={onToggleMirror}
            aria-pressed={mirrorEnabled}
            className={`inline-flex h-6 items-center rounded border px-2 text-[11px] font-medium ${
              mirrorEnabled ? activePillClass : pillClass
            }`}
          >
            Mirror
          </button>
          <button
            type="button"
            onClick={onToggleGrid}
            aria-pressed={showGrid}
            className={`inline-flex h-6 items-center rounded border px-2 text-[11px] font-medium ${
              showGrid ? activePillClass : pillClass
            }`}
          >
            Grid
          </button>
          <button
            type="button"
            onClick={onToggleRulers}
            aria-pressed={showRulers}
            className={`inline-flex h-6 items-center rounded border px-2 text-[11px] font-medium ${
              showRulers ? activePillClass : pillClass
            }`}
          >
            Rulers
          </button>
          <button
            type="button"
            onClick={onToggleSnap}
            aria-pressed={snapEnabled}
            className={`inline-flex h-6 items-center rounded border px-2 text-[11px] font-medium ${
              snapEnabled ? activePillClass : pillClass
            }`}
          >
            Snap
          </button>
          {onTogglePrintTiles && (
            <button
              type="button"
              onClick={onTogglePrintTiles}
              aria-pressed={showPrintTiles}
              className={`inline-flex h-6 items-center rounded border px-2 text-[11px] font-medium ${
                showPrintTiles ? activePillClass : pillClass
              }`}
            >
              Tiles
            </button>
          )}

          {artboardSize && onResizeArtboard && (
            <div className="inline-flex items-center gap-1">
              <span className={mutedLabel}>Board</span>
              {ARTBOARD_PRESETS.map((preset) => {
                const isCurrent =
                  artboardSize.width === preset.width &&
                  artboardSize.height === preset.height;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => onResizeArtboard(preset.width, preset.height)}
                    className={`inline-flex h-6 items-center rounded border px-1.5 text-[11px] font-medium ${
                      isCurrent ? activePillClass : pillClass
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {moreOpen && swatchOpen && (
        <div
          role="dialog"
          aria-label="Direct-Click Swatches & Pattern Box"
          className={`mt-1.5 w-full max-w-md space-y-2 rounded-lg border p-2 shadow-lg ${popoverClass}`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 text-[11px]">
              <span className={mutedLabel}>Target:</span>
              <button
                type="button"
                onClick={() => setColorTarget("FILL")}
                className={`rounded border px-2 py-0.5 text-[11px] font-medium ${
                  colorTarget === "FILL" ? activePillClass : pillClass
                }`}
              >
                Fill
              </button>
              <button
                type="button"
                onClick={() => setColorTarget("STROKE")}
                className={`rounded border px-2 py-0.5 text-[11px] font-medium ${
                  colorTarget === "STROKE" ? activePillClass : pillClass
                }`}
              >
                Stroke
              </button>
            </div>
            <button
              type="button"
              onClick={() => setSwatchOpen(false)}
              className={`rounded border px-2 py-0.5 text-[11px] font-medium ${pillClass}`}
            >
              Done
            </button>
          </div>

          <div className="grid grid-cols-10 gap-1">
            {DIRECT_SWATCH_TILES.map((tile) => (
              <button
                key={tile.id}
                type="button"
                onClick={() => applyColorValue(tile.value)}
                title={`${tile.label} (${tile.value})`}
                aria-label={tile.label}
                className="relative h-5 w-full shrink-0 overflow-hidden rounded-xs border border-slate-500/50 transition hover:scale-105"
                style={{
                  backgroundColor: tile.isNone ? "#ffffff" : tile.value,
                }}
              >
                {tile.isNone && (
                  <span className="absolute inset-0 flex items-center justify-center text-[11px] font-medium text-rose-600">
                    /
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="space-y-1.5 border-t border-slate-500/20 pt-1.5 text-[11px]">
            <div className="flex items-center justify-between gap-2">
              <span className={mutedLabel}>Pattern Tiles:</span>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1">
                  <span className={mutedLabel}>Size {tileSize}px</span>
                  <input
                    type="range"
                    min={6}
                    max={24}
                    value={tileSize}
                    onChange={(e) => setTileSize(Number(e.target.value))}
                    className="w-14 accent-emerald-600"
                  />
                </label>
                <label className="inline-flex items-center gap-1">
                  <span className={mutedLabel}>Shift {tileOffset}px</span>
                  <input
                    type="range"
                    min={0}
                    max={12}
                    value={tileOffset}
                    onChange={(e) => setTileOffset(Number(e.target.value))}
                    className="w-14 accent-emerald-600"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-1">
              {PATTERN_PRESETS.map((pt) => (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => {
                    setPatternKind(pt.id);
                    onUpdateShape({
                      fill: activeFillHex,
                      dashArray: pt.id === "none" ? undefined : "4 2",
                    });
                  }}
                  style={getPatternCss(
                    pt.id,
                    activeStrokeHex,
                    activeFillHex,
                    tileSize,
                    tileOffset
                  )}
                  className={`h-7 rounded border px-1 text-[11px] font-medium ${
                    patternKind === pt.id
                      ? "ring-2 ring-amber-400"
                      : "border-slate-500/40"
                  }`}
                >
                  <span className="rounded bg-black/60 px-1 py-0.5 text-white">
                    {pt.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {moreOpen && gradOpen && (
        <div className="mt-1.5 flex flex-wrap items-center gap-3 border-t border-slate-500/20 pt-1.5 text-[11px]">
          <div className="flex items-center gap-1">
            {(["none", "linear", "radial"] as GradientKind[]).map((gk) => (
              <button
                key={gk}
                type="button"
                onClick={() => applyGradient({ ...gradSpec, kind: gk })}
                className={`inline-flex h-6 items-center rounded border px-2 text-[11px] font-medium capitalize ${
                  gradSpec.kind === gk ? activePillClass : pillClass
                }`}
              >
                {gk}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-1 font-medium">
            <span className={mutedLabel}>Start</span>
            <input
              type="color"
              aria-label="Gradient start color"
              value={gradSpec.stops[0]?.color ?? "#2f4538"}
              onChange={(e) => updateStopColor(0, e.target.value)}
              className="h-5 w-6 cursor-pointer rounded border border-slate-500/30 bg-transparent p-0"
            />
          </label>

          <label className="inline-flex items-center gap-1 font-medium">
            <span className={mutedLabel}>End</span>
            <input
              type="color"
              aria-label="Gradient end color"
              value={gradSpec.stops[1]?.color ?? "#d97706"}
              onChange={(e) => updateStopColor(1, e.target.value)}
              className="h-5 w-6 cursor-pointer rounded border border-slate-500/30 bg-transparent p-0"
            />
          </label>

          {gradSpec.kind === "linear" && (
            <label className="inline-flex items-center gap-1.5 font-medium">
              <span className={mutedLabel}>Angle: {gradSpec.angleDeg}°</span>
              <input
                type="range"
                min={0}
                max={360}
                value={gradSpec.angleDeg}
                onChange={(e) =>
                  applyGradient({ ...gradSpec, angleDeg: Number(e.target.value) })
                }
                className="w-24 accent-emerald-600"
              />
            </label>
          )}

          {gradSpec.kind !== "none" && (
            <div
              className="h-4 w-28 rounded border border-slate-500/30"
              style={gradPreviewStyle}
              title="Gradient preview"
            />
          )}
        </div>
      )}
    </div>
  );
}