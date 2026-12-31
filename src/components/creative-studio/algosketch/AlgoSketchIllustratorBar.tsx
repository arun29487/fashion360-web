"use client";

import React, { useState } from "react";
import {
  buildOffsetSeamShape,
  splitOrJoinPathShape,
  transformShapeAroundOrigin,
  TransformOrigin,
} from "./illustratorPathOps";
import { GarmentShape } from "./sketchTypes";
import {
  buildArchedPathTextSpec,
  convertTextShapeToOutlines,
  STUDIO_FONT_FAMILIES,
} from "./typographyAndBrandOps";
import {
  buildAopRepeatTiles,
  createCompoundKnockoutShape,
} from "./vectorPathOps";

type TextCaseMode = "UPPERCASE" | "TITLE_CASE" | "LOWERCASE";

function formatTextCase(input: string, mode: TextCaseMode): string {
  if (mode === "UPPERCASE") return input.toUpperCase();
  if (mode === "LOWERCASE") return input.toLowerCase();
  return input.replace(/\w\S*/g, (word) =>
    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
  );
}

interface AlgoSketchIllustratorBarProps {
  artboardWidth: number;
  artboardHeight: number;
  selectedShape: GarmentShape | null;
  onCreateShape: (shape: GarmentShape) => void;
  onReplaceShape: (updated: GarmentShape) => void;
  onStatus: (msg: string) => void;
  isLightTheme?: boolean;
}

export default function AlgoSketchIllustratorBar({
  artboardWidth,
  artboardHeight,
  selectedShape,
  onCreateShape,
  onReplaceShape,
  onStatus,
  isLightTheme = false,
}: AlgoSketchIllustratorBarProps) {
  const [originMode, setOriginMode] = useState<"piece" | "artboard">("piece");
  const [offsetPx, setOffsetPx] = useState<string>("12");
  const [joinMode, setJoinMode] = useState<"miter" | "round">("miter");
  const [fontFamily, setFontFamily] = useState<string>(
    STUDIO_FONT_FAMILIES[0] ?? "Inter, sans-serif"
  );
  const [fontSizePx, setFontSizePx] = useState<number>(18);
  const [caseMode, setCaseMode] = useState<TextCaseMode>("UPPERCASE");
  const [archBendDeg, setArchBendDeg] = useState<number>(28);

  const resolveOrigin = (sh: GarmentShape): TransformOrigin => {
    if (originMode === "artboard") {
      return { x: artboardWidth / 2, y: artboardHeight / 2 };
    }
    return {
      x: (sh.x ?? 0) + (sh.w ?? 80) / 2,
      y: (sh.y ?? 0) + (sh.h ?? 80) / 2,
    };
  };

  const requireSelection = (): GarmentShape | null => {
    if (!selectedShape) {
      onStatus(
        "Click a pattern piece or shape on the canvas first, then run the transform."
      );
      return null;
    }
    return selectedShape;
  };

  const handleReflect = () => {
    const sh = requireSelection();
    if (!sh) return;
    const reflected = transformShapeAroundOrigin(sh, resolveOrigin(sh), {
      reflectAxisX: artboardWidth / 2,
    });
    onCreateShape(reflected);
    onStatus(`Reflected "${sh.name}" across center-front axis`);
  };

  const handleRotate = (deg: number) => {
    const sh = requireSelection();
    if (!sh) return;
    const rotated = transformShapeAroundOrigin(sh, resolveOrigin(sh), {
      rotateDeg: deg,
    });
    onReplaceShape(rotated);
    onStatus(`Rotated "${sh.name}" by ${deg > 0 ? `+${deg}°` : `${deg}°`}`);
  };

  const handleScaleGrade = (factor: number) => {
    const sh = requireSelection();
    if (!sh) return;
    const scaled = transformShapeAroundOrigin(sh, resolveOrigin(sh), {
      scaleX: factor,
      scaleY: factor,
    });
    onReplaceShape(scaled);
    onStatus(`Scaled "${sh.name}" (${Math.round(factor * 100)}%)`);
  };

  const handleOffsetSeam = () => {
    const sh = requireSelection();
    if (!sh) return;
    const px = Number(offsetPx) || 12;
    const saShape = buildOffsetSeamShape(sh, {
      offsetPx: px,
      join: joinMode,
      dashed: true,
    });
    onCreateShape(saShape);
    onStatus(`Created ${px}px (${joinMode}) seam allowance on "${sh.name}"`);
  };

  const handlePathToggle = (mode: "split_open" | "join_close") => {
    const sh = requireSelection();
    if (!sh) return;
    const next = splitOrJoinPathShape(sh, mode);
    onReplaceShape(next);
    onStatus(
      mode === "join_close"
        ? `Joined path endpoints on "${sh.name}"`
        : `Split path into open segment on "${sh.name}"`
    );
  };

  const handleApplyTypography = () => {
    const sh = requireSelection();
    if (!sh) return;
    const rawLabel = sh.name || "ALGOWEAR SPEC";
    const formatted = formatTextCase(rawLabel, caseMode);
    onReplaceShape({
      ...sh,
      name: formatted,
      fontSize: fontSizePx,
    });
    onStatus(
      `Applied ${fontSizePx}px ${caseMode.toLowerCase()} typography to "${formatted}"`
    );
  };

  const handleArchedText = () => {
    const sh = requireSelection();
    if (!sh) return;
    const sourceText = sh.name || "ALGOWEAR NECK PRINT";
    const formatted = formatTextCase(sourceText, caseMode);
    const origin = resolveOrigin(sh);
    void buildArchedPathTextSpec({
      text: formatted,
      centerX: origin.x,
      centerY: origin.y,
      radiusPx: Math.max(48, Math.round(archBendDeg * 2.5)),
      arcSpanDeg: archBendDeg,
      fontSizePx,
    });
    onCreateShape({
      ...sh,
      id: `${sh.id}-arch-${Date.now()}`,
      name: `${formatted} (Arch ${archBendDeg}°)`,
      fontSize: fontSizePx,
      x: (sh.x ?? 120) + 16,
      y: (sh.y ?? 120) + 16,
    });
    onStatus(`Created arched path text (${archBendDeg}°) for "${formatted}"`);
  };

  const handleTextToOutlines = () => {
    const sh = requireSelection();
    if (!sh) return;
    const outlined = convertTextShapeToOutlines(sh);
    onCreateShape(outlined);
    onStatus(`Converted "${sh.name}" to outlines`);
  };

  const handleKnockout = () => {
    const sh = requireSelection();
    if (!sh) return;
    const hole = createCompoundKnockoutShape(sh, 12);
    onCreateShape(hole);
    onStatus(`Created knockout inside "${sh.name}"`);
  };

  const handleAopGrid = () => {
    const sh = requireSelection();
    if (!sh) return;
    const tiles = buildAopRepeatTiles(sh, {
      cols: 3,
      rows: 2,
      gapX: 16,
      gapY: 16,
      staggerAlternateRows: true,
    });
    tiles.forEach((tile) => onCreateShape(tile));
    onStatus(`Added ${tiles.length} AOP grid tiles from "${sh.name}"`);
  };

  const barClass = isLightTheme
    ? "border-[#d8d0c2] bg-[#f5f0e6] text-[#1d211e]"
    : "border-slate-700/70 bg-slate-900/90 text-slate-100";
  const selectClass = isLightTheme
    ? "border-[#c7bead] bg-white text-[#1d211e]"
    : "border-slate-700 bg-slate-950 text-slate-200";
  const neutralBtnClass = isLightTheme
    ? "border-[#b8afa0] bg-white text-[#1d211e] hover:bg-[#e9e2d2]"
    : "border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700";

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 border-b px-3 py-1 text-xs ${barClass}`}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-semibold text-amber-600 mr-0.5">
          Illustrator Path &amp; Transform:
        </span>
        <select
          aria-label="Transform Origin"
          value={originMode}
          onChange={(e) =>
            setOriginMode(e.target.value as "piece" | "artboard")
          }
          className={`rounded border px-2 py-0.5 text-[11px] font-medium ${selectClass}`}
        >
          <option value="piece">Origin: Piece Center</option>
          <option value="artboard">Origin: Center Axis</option>
        </select>

        <button
          type="button"
          onClick={handleReflect}
          className="rounded border border-sky-700 bg-sky-700 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-sky-800"
        >
          Reflect Axis
        </button>
        <button
          type="button"
          onClick={() => handleRotate(15)}
          className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${neutralBtnClass}`}
        >
          Rot +15°
        </button>
        <button
          type="button"
          onClick={() => handleRotate(-15)}
          className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${neutralBtnClass}`}
        >
          Rot -15°
        </button>
        <button
          type="button"
          onClick={() => handleScaleGrade(1.1)}
          className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${neutralBtnClass}`}
        >
          Grade +10%
        </button>

        <span className="mx-1 opacity-30">|</span>

        <select
          aria-label="Font Family"
          value={fontFamily}
          onChange={(e) => setFontFamily(e.target.value)}
          className={`rounded border px-1.5 py-0.5 text-[11px] font-medium ${selectClass}`}
        >
          {STUDIO_FONT_FAMILIES.map((fam) => (
            <option key={fam} value={fam}>
              {fam.split(",")[0]}
            </option>
          ))}
        </select>

        <input
          type="number"
          min={8}
          max={144}
          value={fontSizePx}
          onChange={(e) => setFontSizePx(Math.max(8, Number(e.target.value) || 18))}
          aria-label="Font Size px"
          title="Font size (px)"
          className={`w-12 rounded border px-1.5 py-0.5 font-mono text-[11px] ${selectClass}`}
        />

        <select
          aria-label="Text Case Mode"
          value={caseMode}
          onChange={(e) => setCaseMode(e.target.value as TextCaseMode)}
          className={`rounded border px-1.5 py-0.5 text-[11px] font-medium ${selectClass}`}
        >
          <option value="UPPERCASE">UPPERCASE</option>
          <option value="TITLE_CASE">Title Case</option>
          <option value="LOWERCASE">lowercase</option>
        </select>

        <button
          type="button"
          onClick={handleApplyTypography}
          className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${neutralBtnClass}`}
        >
          Apply Type
        </button>

        <input
          type="number"
          min={-90}
          max={90}
          value={archBendDeg}
          onChange={(e) => setArchBendDeg(Number(e.target.value) || 0)}
          aria-label="Arch Bend Degrees"
          title="Arch bend angle (deg)"
          className={`w-12 rounded border px-1.5 py-0.5 font-mono text-[11px] ${selectClass}`}
        />

        <button
          type="button"
          onClick={handleArchedText}
          className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${neutralBtnClass}`}
        >
          Arch Text
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-mono text-[10px] opacity-75 mr-1">
          {selectedShape ? `Target: ${selectedShape.name}` : "Target: None"}
        </span>
        <label className="text-[11px] font-medium opacity-85">SA (px):</label>
        <input
          type="number"
          value={offsetPx}
          onChange={(e) => setOffsetPx(e.target.value)}
          className={`w-14 rounded border px-1.5 py-0.5 text-[11px] font-medium ${selectClass}`}
        />
        <select
          aria-label="Corner Join Mode"
          value={joinMode}
          onChange={(e) => setJoinMode(e.target.value as "miter" | "round")}
          className={`rounded border px-1.5 py-0.5 text-[11px] font-medium ${selectClass}`}
        >
          <option value="miter">Miter</option>
          <option value="round">Round</option>
        </select>
        <button
          type="button"
          onClick={handleOffsetSeam}
          className="rounded border border-amber-700 bg-amber-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-amber-700"
        >
          Offset Seam
        </button>
        <button
          type="button"
          onClick={() => handlePathToggle("split_open")}
          className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${neutralBtnClass}`}
        >
          Split Path
        </button>
        <button
          type="button"
          onClick={() => handlePathToggle("join_close")}
          className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${neutralBtnClass}`}
        >
          Join Path
        </button>
        <button
          type="button"
          onClick={handleTextToOutlines}
          className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${neutralBtnClass}`}
        >
          Text -&gt; Outlines
        </button>
        <button
          type="button"
          onClick={handleKnockout}
          className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${neutralBtnClass}`}
        >
          Knockout
        </button>
        <button
          type="button"
          onClick={handleAopGrid}
          className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${neutralBtnClass}`}
        >
          AOP Grid
        </button>
      </div>
    </div>
  );
}