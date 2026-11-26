"use client";
import { f360Label } from "../../lib/fashion360Labels";
import React, { useMemo, useState } from "react";
import {
  RASTER_TOOL_CATALOG_99,
  RasterBuildStatus,
} from "./algoswatch/algotintaRegistry";
import { PANTONE_LIBRARY, SwatchItem, saveToFDrive } from "./studioTypes";

type WeaveOverlay = "none" | "jersey-240" | "pique-220" | "twill-280" | "rib-1x1";

interface AlgoTintaStudioProps {
  styleCode: string;
  styleName: string;
  onStatus: (msg: string) => void;
}

export default function AlgoSwatchStudio({
  styleCode,
  styleName,
  onStatus,
}: AlgoTintaStudioProps) {
  const [showRegistry, setShowRegistry] = useState<boolean>(false);
  const [registryFilter, setRegistryFilter] = useState<"ALL" | RasterBuildStatus>("ALL");
  const [registrySearch, setRegistrySearch] = useState<string>("");

  const [swatchImgUrl, setSwatchImgUrl] = useState<string | null>(null);
  const [selectedPantone, setSelectedPantone] = useState<SwatchItem>(PANTONE_LIBRARY[0]);
  const [tintStrength, setTintStrength] = useState<number>(25);
  const [weaveOverlay, setWeaveOverlay] = useState<WeaveOverlay>("jersey-240");

  const [hueDeg, setHueDeg] = useState<number>(0);
  const [satPct, setSatPct] = useState<number>(105);
  const [brightPct, setBrightPct] = useState<number>(100);
  const [contrastPct, setContrastPct] = useState<number>(100);
  const [exposurePct, setExposurePct] = useState<number>(100);

  const registryCounts = useMemo(() => {
    const active = RASTER_TOOL_CATALOG_99.filter((t) => t.status === "Active").length;
    const nextUp = RASTER_TOOL_CATALOG_99.filter((t) => t.status === "Next Up").length;
    const planned = RASTER_TOOL_CATALOG_99.filter((t) => t.status === "Planned").length;
    const total = RASTER_TOOL_CATALOG_99.length;
    const balancePct = Number((((total - active) / total) * 100).toFixed(1));
    return { total, active, nextUp, planned, balancePct };
  }, []);

  const filteredTools = useMemo(() => {
    const q = registrySearch.trim().toLowerCase();
    return RASTER_TOOL_CATALOG_99.filter((item) => {
      const statusOk = registryFilter === "ALL" || item.status === registryFilter;
      const queryOk =
        !q ||
        `#${item.num}`.includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.suite.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.apparelUse.toLowerCase().includes(q);
      return statusOk && queryOk;
    });
  }, [registryFilter, registrySearch]);

  const skuColorwayMatrix = useMemo(() => {
    return PANTONE_LIBRARY.map((sw, index) => {
      const isBase = sw.code === selectedPantone.code;
      const estimatedDeltaE = isBase
        ? 0.0
        : Number(((index + 1) * 0.28 + Math.abs(hueDeg) * 0.01).toFixed(2));
      const skuCode = `${styleCode}-C${String(index + 1).padStart(2, "0")}`;
      return {
        skuCode,
        swatch: sw,
        estimatedDeltaE,
        withinTolerance: estimatedDeltaE <= 1.5,
      };
    });
  }, [styleCode, selectedPantone, hueDeg]);

  const resetAdjustments = () => {
    setHueDeg(0);
    setSatPct(100);
    setBrightPct(100);
    setContrastPct(100);
    setExposurePct(100);
    setTintStrength(0);
    setWeaveOverlay("none");
    onStatus("Reset AlgoSwatch colorway & exposure adjustments.");
  };

  const saveColorwaySpec = async () => {
    const payload = {
      styleCode,
      styleName,
      studio: "AlgoSwatch (Photoshop, Lightroom & Lightroom Classic)",
      pantoneSwatch: selectedPantone,
      tintStrengthPct: tintStrength,
      weaveOverlay,
      adjustments: {
        hueDeg,
        satPct,
        brightPct,
        contrastPct,
        exposurePct,
      },
      skuColorwayMatrix,
      exportedAt: new Date().toISOString(),
    };
    await saveToFDrive(
      `${styleCode}_${selectedPantone.code.replace(/\s+/g, "_")}_LabDip.json`,
      JSON.stringify(payload, null, 2),
      `${styleCode}\\colorways`,
      onStatus
    );
  };

  const combinedBrightness = Math.round((brightPct * exposurePct) / 100);
  const computedFilter = `hue-rotate(${hueDeg}deg) saturate(${satPct}%) brightness(${combinedBrightness}%) contrast(${contrastPct}%)`;

  const weavePatternStyle: React.CSSProperties =
    weaveOverlay === "jersey-240"
      ? {
          backgroundImage:
            "radial-gradient(rgba(15, 23, 42, 0.22) 1px, transparent 1px), radial-gradient(rgba(255, 255, 255, 0.16) 1px, transparent 1px)",
          backgroundSize: "6px 6px",
          backgroundPosition: "0 0, 3px 3px",
        }
      : weaveOverlay === "pique-220"
      ? {
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(15, 23, 42, 0.14) 0px, rgba(15, 23, 42, 0.14) 1px, transparent 1px, transparent 5px), repeating-linear-gradient(90deg, rgba(15, 23, 42, 0.14) 0px, rgba(15, 23, 42, 0.14) 1px, transparent 1px, transparent 5px)",
        }
      : weaveOverlay === "twill-280"
      ? {
          backgroundImage:
            "repeating-linear-gradient(45deg, rgba(15, 23, 42, 0.18) 0px, rgba(15, 23, 42, 0.18) 1.5px, transparent 1.5px, transparent 7px)",
        }
      : weaveOverlay === "rib-1x1"
      ? {
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(15, 23, 42, 0.2) 0px, rgba(15, 23, 42, 0.2) 2px, rgba(255, 255, 255, 0.14) 2px, rgba(255, 255, 255, 0.14) 5px)",
        }
      : {};

  return (
    <div className="space-y-3 text-xs">
      {/* 99-Tool & Apparel Gap Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 px-3 py-2 rounded-lg border border-slate-800 text-[11px]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold text-white">
            94 Raster/Photo + 5 Apparel Gap Catalog:
          </span>
          <span className="text-emerald-400">Active: {registryCounts.active}</span>
          <span className="text-amber-300">Next Up: {registryCounts.nextUp}</span>
          <span className="text-slate-400">Planned: {registryCounts.planned}</span>
          <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 font-semibold">
            Balance Remaining: {registryCounts.balancePct}% ({registryCounts.total - registryCounts.active}/{registryCounts.total} items)
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShowRegistry((v) => !v)}
          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 font-medium"
        >
          {showRegistry ? "Hide 99-Tool Catalog" : "Inspect All 99 Tools & Gaps"}
        </button>
      </div>

      {/* Expandable 99-Tool & Gap Inspector */}
      {showRegistry && (
        <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(["ALL", "Active", "Next Up", "Planned"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setRegistryFilter(st)}
                  className={`px-2.5 py-1 rounded text-[11px] ${
                    registryFilter === st
                      ? "bg-amber-500 text-slate-950 font-semibold"
                      : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <input
              value={registrySearch}
              onChange={(e) => setRegistrySearch(e.target.value)}
              placeholder="Search #1..#99, Photoshop/Lightroom/Gap..."
              className="px-3 py-1 rounded bg-slate-950 border border-slate-700 text-xs w-64"
            />
          </div>

          <div className="max-h-60 overflow-y-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 pr-1">
            {filteredTools.map((t) => (
              <div
                key={t.num}
                className="p-2 rounded bg-slate-950 border border-slate-800 flex flex-col justify-between gap-1"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold text-white text-[11px]">
                    #{t.num} {t.name} {t.shortcut ? `(${t.shortcut})` : ""}
                  </span>
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded shrink-0 ${
                      t.status === "Active"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : t.status === "Next Up"
                        ? "bg-amber-500/20 text-amber-300"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {t.status}
                  </span>
                </div>
                <div className="text-[10px] text-amber-300/80">{t.suite} • {t.category}</div>
                <div className="text-[10px] text-slate-300">{t.apparelUse}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-amber-400">
            AlgoSwatch (Photoshop, Lightroom & Lightroom Classic)
          </span>
          <span className="text-slate-400">
            • {styleCode} — {styleName}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={resetAdjustments}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700"
          >
            Reset Lab-Dip
          </button>
          <button
            type="button"
            onClick={saveColorwaySpec}
            className="px-3 py-1 rounded bg-amber-500 text-slate-950 font-semibold"
          >SAVE</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 bg-slate-900 p-4 rounded-lg border border-slate-800">
        {/* Left Controls: Image Upload, Grading & Fabric Weave */}
        <div className="lg:col-span-4 space-y-3">
          <div>
            <label className="block text-slate-300 font-medium mb-1">
              Upload Fabric Swatch or Garment Photo
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setSwatchImgUrl(URL.createObjectURL(f));
                  onStatus(`Loaded image "${f.name}" into AlgoSwatch.`);
                }
              }}
              className="block w-full text-slate-300 text-[11px] file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:bg-slate-800 file:text-amber-300 hover:file:bg-slate-700"
            />
          </div>

          <div>
            <div className="flex justify-between text-slate-400">
              <span>Hue Shift</span>
              <span className="text-amber-400">{hueDeg}°</span>
            </div>
            <input
              type="range"
              min={-180}
              max={180}
              value={hueDeg}
              onChange={(e) => setHueDeg(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <div className="flex justify-between text-slate-400">
              <span>Saturation</span>
              <span className="text-amber-400">{satPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={200}
              value={satPct}
              onChange={(e) => setSatPct(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <div className="flex justify-between text-slate-400">
              <span>Exposure</span>
              <span className="text-amber-400">{exposurePct}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={150}
              value={exposurePct}
              onChange={(e) => setExposurePct(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <div className="flex justify-between text-slate-400">
              <span>Brightness</span>
              <span className="text-amber-400">{brightPct}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={150}
              value={brightPct}
              onChange={(e) => setBrightPct(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <div className="flex justify-between text-slate-400">
              <span>Contrast</span>
              <span className="text-amber-400">{contrastPct}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={150}
              value={contrastPct}
              onChange={(e) => setContrastPct(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="pt-1 border-t border-slate-800 space-y-2">
            <div className="flex justify-between text-slate-300 font-medium">
              <span>Pantone Lab-Dip Tint ({selectedPantone.code})</span>
              <span className="text-emerald-400">{tintStrength}%</span>
            </div>
            <div className="grid grid-cols-2 gap-1">
              {PANTONE_LIBRARY.map((sw) => (
                <button
                  key={sw.code}
                  type="button"
                  onClick={() => setSelectedPantone(sw)}
                  className={`flex items-center gap-1.5 p-1 rounded border text-left ${
                    selectedPantone.code === sw.code
                      ? "border-amber-400 bg-slate-800 text-white"
                      : "border-slate-700 bg-slate-900 text-slate-100"
                  }`}
                >
                  <span
                    style={{ backgroundColor: sw.hex }}
                    className="w-3.5 h-3.5 rounded border border-white/30 shrink-0"
                  />
                  <span className="text-[10px] truncate">{sw.code}</span>
                </button>
              ))}
            </div>
            <input
              type="range"
              min={0}
              max={80}
              value={tintStrength}
              onChange={(e) => setTintStrength(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="pt-1 border-t border-slate-800 space-y-1.5">
            <label className="block text-slate-300 font-medium">
              Fabric Texture / Weave Overlay
            </label>
            <select
              value={weaveOverlay}
              onChange={(e) => setWeaveOverlay(e.target.value as WeaveOverlay)}
              className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs"
            >
              <option value="jersey-240">240 GSM Single Jersey Knit</option>
              <option value="pique-220">220 GSM Polo Pique Mesh</option>
              <option value="twill-280">280 GSM Diagonal Twill</option>
              <option value="rib-1x1">1x1 Rib Trim Texture</option>
              <option value="none">No Texture Overlay</option>
            </select>
          </div>
        </div>

        {/* Right Preview Stage + Multi-SKU Colorway Matrix */}
        <div className="lg:col-span-8 flex flex-col gap-4 bg-slate-950 rounded-lg border border-slate-800 p-4">
          <div className="flex items-center justify-center min-h-[260px] relative overflow-hidden rounded-lg border border-slate-800/80 bg-slate-900/40 p-3">
            {swatchImgUrl ? (
              <div className="relative flex items-center justify-center w-full h-full">
                <img
                  src={swatchImgUrl}
                  alt="Lab-dip colorway preview"
                  style={{ filter: computedFilter }}
                  className="max-h-64 rounded shadow-lg object-contain"
                />
                {tintStrength > 0 && (
                  <div
                    style={{
                      backgroundColor: selectedPantone.hex,
                      opacity: tintStrength / 140,
                      mixBlendMode: "color",
                    }}
                    className="pointer-events-none absolute inset-0 rounded"
                  />
                )}
                {weaveOverlay !== "none" && (
                  <div
                    style={{ ...weavePatternStyle, opacity: 0.45 }}
                    className="pointer-events-none absolute inset-0 rounded"
                  />
                )}
              </div>
            ) : (
              <div className="w-full max-w-md space-y-2.5 text-center">
                <div
                  style={{ backgroundColor: selectedPantone.hex }}
                  className="h-32 w-full rounded-lg border border-slate-700 relative overflow-hidden flex items-end justify-between p-3 shadow-inner"
                >
                  {weaveOverlay !== "none" && (
                    <div
                      style={{ ...weavePatternStyle, opacity: 0.5 }}
                      className="pointer-events-none absolute inset-0"
                    />
                  )}
                  <span className="relative z-10 text-xs font-semibold px-2 py-0.5 rounded bg-slate-950/75 text-white">
                    {selectedPantone.code} — {selectedPantone.name}
                  </span>
                  <span className="relative z-10 text-[10px] px-2 py-0.5 rounded bg-slate-950/75 text-amber-300">
                    {weaveOverlay}
                  </span>
                </div>
                <p className="text-slate-400 text-[11px]">
                  Upload a fabric or garment photo on the left for live grading, or preview the
                  active Pantone swatch &amp; weave texture above.
                </p>
              </div>
            )}
          </div>

          {/* Multi-SKU Colorway Sheet & Delta-E Matrix */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-white">
                Multi-SKU Colorway Matrix ({skuColorwayMatrix.length} Variants)
              </span>
              <span className="text-slate-400">
                Click any SKU chip to switch active lab-dip colorway
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {skuColorwayMatrix.map((row) => (
                <button
                  key={row.skuCode}
                  type="button"
                  onClick={() => setSelectedPantone(row.swatch)}
                  className={`p-2 rounded border text-left space-y-1 transition ${
                    row.swatch.code === selectedPantone.code
                      ? "border-amber-400 bg-slate-900 text-white"
                      : "border-slate-700 bg-slate-900 text-slate-100 hover:border-slate-500"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-semibold text-[10px] text-white truncate">
                      {row.skuCode}
                    </span>
                    <span
                      style={{ backgroundColor: row.swatch.hex }}
                      className="w-3.5 h-3.5 rounded-full border border-white/30 shrink-0"
                    />
                  </div>
                  <div className="text-[10px] text-slate-300 truncate">{row.swatch.name}</div>
                  <div className="flex items-center justify-between text-[9px]">
                    <span className="text-slate-400">{row.swatch.code}</span>
                    <span className={row.withinTolerance ? "text-emerald-400" : "text-amber-300"}>
                      Î”E {row.estimatedDeltaE}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}






