"use client";

import { AlgoSketchToolIcon } from "../algosketch/AlgoSketchIcons";
import { f360Label } from "../../lib/fashion360Labels";
import React, { useMemo, useState } from "react";
import { renderVectorShape } from "./AlgoSketchStudio";
import {
  SUTRA_TOOL_CATALOG_91,
  SutraBuildStatus,
} from "./algodrape/algosutraRegistry";
import {
  ARTBOARD_H,
  ARTBOARD_W,
  PANTONE_LIBRARY,
  SwatchItem,
  VectorShape,
  saveToFDrive,
} from "./studioTypes";

type GarmentCategory = "Loungewear" | "Sleepwear" | "Innerwear" | "Polo & Tees";
type DrapePreset = "Relaxed Drape" | "Structured Boxy" | "Second-Skin Stretch" | "Crisp Placket";

interface AlgoSutraStudioProps {
  styleCode: string;
  styleName: string;
  fabricSpec: string;
  setFabricSpec: React.Dispatch<React.SetStateAction<string>>;
  fabricGsm: number;
  setFabricGsm: React.Dispatch<React.SetStateAction<number>>;
  shrinkage: string;
  setShrinkage: React.Dispatch<React.SetStateAction<string>>;
  targetFobInr: number;
  shapes: VectorShape[];
  onStatus: (msg: string) => void;
}

export default function AlgoDrapeStudio({
  styleCode,
  styleName,
  fabricSpec,
  setFabricSpec,
  fabricGsm,
  setFabricGsm,
  shrinkage,
  setShrinkage,
  targetFobInr,
  shapes,
  onStatus,
}: AlgoSutraStudioProps) {
  const [showRegistry, setShowRegistry] = useState<boolean>(false);
  const [registryFilter, setRegistryFilter] = useState<"ALL" | SutraBuildStatus>("ALL");
  const [registrySearch, setRegistrySearch] = useState<string>("");

  const [category, setCategory] = useState<GarmentCategory>("Loungewear");
  const [drapePreset, setDrapePreset] = useState<DrapePreset>("Relaxed Drape");
  const [yarnCount, setYarnCount] = useState<string>("40s Combed Compact");
  const [stretchPct, setStretchPct] = useState<number>(8);
  const [yieldPerPieceKg, setYieldPerPieceKg] = useState<number>(0.24);
  const [samMinutes, setSamMinutes] = useState<number>(11.5);
  const [batchUnits] = useState<number>(50);
  const [activeSwatch, setActiveSwatch] = useState<SwatchItem>(PANTONE_LIBRARY[0]);

  const registryCounts = useMemo(() => {
    const active = SUTRA_TOOL_CATALOG_91.filter((t) => t.status === "Active").length;
    const nextUp = SUTRA_TOOL_CATALOG_91.filter((t) => t.status === "Next Up").length;
    const planned = SUTRA_TOOL_CATALOG_91.filter((t) => t.status === "Planned").length;
    const total = SUTRA_TOOL_CATALOG_91.length;
    const balancePct = Number((((total - active) / total) * 100).toFixed(1));
    return { total, active, nextUp, planned, balancePct };
  }, []);

  const filteredTools = useMemo(() => {
    const q = registrySearch.trim().toLowerCase();
    return SUTRA_TOOL_CATALOG_91.filter((item) => {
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

  const batchMetrics = useMemo(() => {
    const totalBulkKg = Number((yieldPerPieceKg * batchUnits * 1.05).toFixed(2)); // +5% cutting/shrinkage allowance
    const totalSamMins = Number((samMinutes * batchUnits).toFixed(1));
    const totalFobBatchInr = Math.round(targetFobInr * batchUnits);
    const drapeStiffnessLabel =
      fabricGsm >= 260 ? "Heavy / Structured" : fabricGsm >= 200 ? "Medium Knit Drape" : "Light / Fluid";
    return {
      totalBulkKg,
      totalSamMins,
      totalFobBatchInr,
      drapeStiffnessLabel,
    };
  }, [yieldPerPieceKg, batchUnits, samMinutes, targetFobInr, fabricGsm]);

  const saveMaterialSpec = async () => {
    const payload = {
      studio: "AlgoDrape (3D Garment & Material Studio)",
      styleCode,
      styleName,
      category,
      drapePreset,
      fabricSpec,
      fabricGsm,
      yarnCount,
      shrinkage,
      stretchPct,
      yieldPerPieceKg,
      samMinutes,
      batchUnits,
      targetFobInr,
      pantoneSwatch: activeSwatch,
      batchMetrics,
      syncedFlatShapes: shapes.length,
      exportedAt: new Date().toISOString(),
    };
    await saveToFDrive(
      `${styleCode}_AlgoSutra_3D_Material.json`,
      JSON.stringify(payload, null, 2),
      `${styleCode}\\materials`,
      onStatus
    );
  };

  return (
    <div className="space-y-3 text-xs">
      {/* 86 Substance 3D + 5 Algowear Gap Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 px-3 py-2 rounded-lg border border-slate-800 text-[11px]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold text-white">
            86 Substance 3D + 5 Apparel Gap Catalog:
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
          {showRegistry ? "Hide 91-Tool Catalog" : "Inspect All 91 Tools & Gaps"}
        </button>
      </div>

      {/* Expandable 91-Tool & Gap Inspector */}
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
              placeholder="Search #1..#91, Sampler/Designer/Painter/Gap..."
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
                    #{t.num} {t.name}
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
                <div className="text-[10px] text-amber-300/80">
                  {t.suite} • {t.category}
                </div>
                <div className="text-[10px] text-slate-300">{t.apparelUse}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
        <div>
          <span className="font-semibold text-amber-400">
            AlgoDrape (3D Garment &amp; Material Studio)
          </span>
          <span className="text-slate-400 ml-2">
            • {styleCode} — {styleName}
          </span>
        </div>
        <button
          type="button"
          onClick={saveMaterialSpec}
          className="px-3 py-1 rounded bg-amber-500 text-slate-950 font-semibold"
        >SAVE</button>
      </div>

      {/* Fabric, Drape & 50-Unit Batch Parameters */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 bg-slate-900 p-4 rounded-lg border border-slate-800">
        <div className="lg:col-span-6 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 text-[10px]">Garment Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GarmentCategory)}
                className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700"
              >
                <option value="Loungewear">Loungewear</option>
                <option value="Sleepwear">Sleepwear</option>
                <option value="Innerwear">Innerwear</option>
                <option value="Polo & Tees">Polo &amp; Tees</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 text-[10px]">Drape &amp; Fit Preset</label>
              <select
                value={drapePreset}
                onChange={(e) => setDrapePreset(e.target.value as DrapePreset)}
                className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700"
              >
                <option value="Relaxed Drape">Relaxed Drape</option>
                <option value="Structured Boxy">Structured Boxy</option>
                <option value="Second-Skin Stretch">Second-Skin Stretch</option>
                <option value="Crisp Placket">Crisp Placket</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-400 text-[10px]">Fabric Composition &amp; Weave/Knit</label>
            <input
              value={fabricSpec}
              onChange={(e) => setFabricSpec(e.target.value)}
              className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label className="block text-slate-400 text-[10px]">GSM</label>
              <input
                type="number"
                value={fabricGsm}
                onChange={(e) => setFabricGsm(Math.max(80, Number(e.target.value) || 240))}
                className="w-full mt-1 px-2 py-1.5 rounded bg-slate-950 border border-slate-700"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-[10px]">Yield / Pc (kg)</label>
              <input
                type="number"
                step="0.01"
                value={yieldPerPieceKg}
                onChange={(e) => setYieldPerPieceKg(Math.max(0.05, Number(e.target.value) || 0.24))}
                className="w-full mt-1 px-2 py-1.5 rounded bg-slate-950 border border-slate-700"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-[10px]">Stitch SAM (min)</label>
              <input
                type="number"
                step="0.5"
                value={samMinutes}
                onChange={(e) => setSamMinutes(Math.max(1, Number(e.target.value) || 11.5))}
                className="w-full mt-1 px-2 py-1.5 rounded bg-slate-950 border border-slate-700"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-[10px]">Stretch (%)</label>
              <input
                type="number"
                value={stretchPct}
                onChange={(e) => setStretchPct(Math.max(0, Number(e.target.value) || 0))}
                className="w-full mt-1 px-2 py-1.5 rounded bg-slate-950 border border-slate-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 text-[10px]">Shrinkage Allowance</label>
              <input
                value={shrinkage}
                onChange={(e) => setShrinkage(e.target.value)}
                className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-[10px]">Yarn Count / Spec</label>
              <input
                value={yarnCount}
                onChange={(e) => setYarnCount(e.target.value)}
                className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700"
              />
            </div>
          </div>

          <div className="space-y-1.5 pt-1">
            <div className="text-slate-400 text-[10px]">3D Material Swatch Shade</div>
            <div className="flex flex-wrap gap-1.5">
              {PANTONE_LIBRARY.map((sw) => (
                <button
                  key={sw.code}
                  type="button"
                  onClick={() => setActiveSwatch(sw)}
                  className={`flex items-center gap-1 px-2 py-1 rounded border text-[10px] ${
                    activeSwatch.code === sw.code
                      ? "border-amber-400 bg-slate-800 text-white font-semibold"
                      : "border-slate-800 bg-slate-950 text-slate-300"
                  }`}
                >
                  <span
                    style={{ backgroundColor: sw.hex }}
                    className="w-3 h-3 rounded-full border border-white/30"
                  />
                  <span>{sw.code}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right 3D Staging Card + 50-Unit Micro-Batch Readout */}
        <div className="lg:col-span-6 space-y-3 bg-slate-950 p-4 rounded-lg border border-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold text-white">
                3D Drape &amp; 50-Unit Batch Staging ({category})
              </div>
              <div className="text-[11px] text-slate-400">
                {drapePreset} • {batchMetrics.drapeStiffnessLabel} • Stretch {stretchPct}%
              </div>
            </div>
            <span
              style={{ backgroundColor: activeSwatch.hex }}
              className="px-2.5 py-1 rounded text-[10px] font-semibold text-white border border-white/20"
            >
              {activeSwatch.code}
            </span>
          </div>

          <div className="bg-white rounded border border-slate-700 p-2">
            <svg
              viewBox={`0 0 ${ARTBOARD_W} ${ARTBOARD_H}`}
              className="w-full h-40"
            >
              {shapes.map((s) => renderVectorShape(s))}
            </svg>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
              <div className="text-[10px] text-slate-400">50u Fabric Req.</div>
              <div className="text-sm font-bold text-white mt-0.5">{batchMetrics.totalBulkKg} kg</div>
            </div>
            <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
              <div className="text-[10px] text-slate-400">50u Stitch SAM</div>
              <div className="text-sm font-bold text-amber-300 mt-0.5">{batchMetrics.totalSamMins}m</div>
            </div>
            <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
              <div className="text-[10px] text-slate-400">50u Batch FOB</div>
              <div className="text-sm font-bold text-emerald-400 mt-0.5">
                ₹{batchMetrics.totalFobBatchInr.toLocaleString()}
              </div>
            </div>
            <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
              <div className="text-[10px] text-slate-400">Weave / GSM</div>
              <div className="text-sm font-bold text-sky-300 mt-0.5">{fabricGsm} GSM</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}






