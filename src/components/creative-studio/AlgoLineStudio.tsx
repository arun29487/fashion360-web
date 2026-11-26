"use client";

import { AlgoSketchToolIcon } from "../algosketch/AlgoSketchIcons";
import { f360Label } from "../../lib/fashion360Labels";
import React, { useMemo, useState } from "react";
import { renderVectorShape } from "./AlgoSketchStudio";
import {
  FOLIO_TOOL_CATALOG_93,
  FolioBuildStatus,
} from "./algoline/algofolioRegistry";
import {
  ARTBOARD_H,
  ARTBOARD_W,
  PANTONE_LIBRARY,
  SwatchItem,
  VectorShape,
  saveToFDrive,
} from "./studioTypes";

type FolioMode =
  | "linesheet"
  | "lookbook"
  | "quick-card"
  | "factory-brief"
  | "qr-card";

type GridLayoutMode = "2-up" | "4-up" | "6-up";

interface AlgoFolioStudioProps {
  styleCode: string;
  setStyleCode: React.Dispatch<React.SetStateAction<string>>;
  styleName: string;
  setStyleName: React.Dispatch<React.SetStateAction<string>>;
  buyerBrand: string;
  setBuyerBrand: React.Dispatch<React.SetStateAction<string>>;
  targetFobInr: number;
  setTargetFobInr: React.Dispatch<React.SetStateAction<number>>;
  fabricSpec: string;
  fabricGsm: number;
  shapes: VectorShape[];
  onStatus: (msg: string) => void;
}

export default function AlgoLineStudio({
  styleCode,
  setStyleCode,
  styleName,
  setStyleName,
  buyerBrand,
  setBuyerBrand,
  targetFobInr,
  setTargetFobInr,
  fabricSpec,
  fabricGsm,
  shapes,
  onStatus,
}: AlgoFolioStudioProps) {
  const [showRegistry, setShowRegistry] = useState<boolean>(false);
  const [registryFilter, setRegistryFilter] = useState<"ALL" | FolioBuildStatus>("ALL");
  const [registrySearch, setRegistrySearch] = useState<string>("");

  const [folioMode, setFolioMode] = useState<FolioMode>("linesheet");
  const [gridLayout, setGridLayout] = useState<GridLayoutMode>("4-up");
  const [seasonLabel, setSeasonLabel] = useState<string>("SS27 Capsule Drop #01");
  const [batchSizeUnits, setBatchSizeUnits] = useState<number>(50);
  const [mrpInr, setMrpInr] = useState<number>(799);
  const [accentSwatch, setAccentSwatch] = useState<SwatchItem>(PANTONE_LIBRARY[0]);

  const registryCounts = useMemo(() => {
    const active = FOLIO_TOOL_CATALOG_93.filter((t) => t.status === "Active").length;
    const nextUp = FOLIO_TOOL_CATALOG_93.filter((t) => t.status === "Next Up").length;
    const planned = FOLIO_TOOL_CATALOG_93.filter((t) => t.status === "Planned").length;
    const total = FOLIO_TOOL_CATALOG_93.length;
    const balancePct = Number((((total - active) / total) * 100).toFixed(1));
    return { total, active, nextUp, planned, balancePct };
  }, []);

  const filteredTools = useMemo(() => {
    const q = registrySearch.trim().toLowerCase();
    return FOLIO_TOOL_CATALOG_93.filter((item) => {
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

  const cardCount = gridLayout === "2-up" ? 2 : gridLayout === "6-up" ? 6 : 4;

  const colorwayCards = useMemo(() => {
    return PANTONE_LIBRARY.slice(0, cardCount).map((sw, idx) => {
      const projectedStrPct = Math.max(42, Math.min(88, 76 - idx * 6));
      const reorderSignal = projectedStrPct >= 65 ? "Auto-Reorder 50u" : "Monitor STR";
      return {
        slotCode: `${styleCode}-V${idx + 1}`,
        swatch: sw,
        batchCostInr: targetFobInr * batchSizeUnits,
        lineValueInr: mrpInr * batchSizeUnits,
        projectedStrPct,
        reorderSignal,
      };
    });
  }, [styleCode, cardCount, targetFobInr, batchSizeUnits, mrpInr]);

  const saveFolioBundle = async () => {
    const payload = {
      studio: "AlgoLine (Linesheets, Lookbooks & Quick Cards)",
      folioMode,
      gridLayout,
      seasonLabel,
      styleCode,
      styleName,
      buyerBrand,
      fabricSpec,
      fabricGsm,
      batchSizeUnits,
      targetFobInr,
      mrpInr,
      shapeCountSynced: shapes.length,
      colorwayCards,
      exportedAt: new Date().toISOString(),
    };
    await saveToFDrive(
      `${styleCode}_AlgoFolio_${folioMode}.json`,
      JSON.stringify(payload, null, 2),
      `${styleCode}\\folios`,
      onStatus
    );
  };

  return (
    <div className="space-y-3 text-xs">
      {/* 93-Tool & Layout Gap Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 px-3 py-2 rounded-lg border border-slate-800 text-[11px]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold text-white">
            88 InDesign/Express + 5 Layout Gap Catalog:
          </span>
          <span className="text-emerald-400">Active: {registryCounts.active}</span>
          <span className="text-amber-700">Next Up: {registryCounts.nextUp}</span>
          <span className="text-slate-600">Planned: {registryCounts.planned}</span>
          <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 font-semibold">
            Balance Remaining: {registryCounts.balancePct}% ({registryCounts.total - registryCounts.active}/{registryCounts.total} items)
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShowRegistry((v) => !v)}
          className="px-2.5 py-1 rounded bg-stone-100 hover:bg-stone-200 border border-stone-300 text-slate-900 font-medium"
        >
          {showRegistry ? "Hide 93-Tool Catalog" : "Inspect All 93 Tools & Gaps"}
        </button>
      </div>

      {/* Expandable 93-Tool & Gap Inspector */}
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
                      : "bg-stone-100 hover:bg-stone-200 border border-stone-300 text-slate-900"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <input
              value={registrySearch}
              onChange={(e) => setRegistrySearch(e.target.value)}
              placeholder="Search #1..#93, InDesign/Express/Gap..."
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
                        ? "bg-amber-500/20 text-amber-700"
                        : "bg-stone-100 hover:bg-stone-200 border border-stone-300 text-slate-800"
                    }`}
                  >
                    {t.status}
                  </span>
                </div>
                <div className="text-[10px] text-amber-700/80">
                  {t.suite} • {t.category}
                </div>
                <div className="text-[10px] text-slate-700">{t.apparelUse}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Action & Channel View Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "linesheet", label: "Buyer Linesheet" },
              { id: "lookbook", label: "Seasonal Lookbook" },
              { id: "quick-card", label: "Quick Promo Card" },
              { id: "factory-brief", label: "Tiruppur Factory Brief" },
              { id: "qr-card", label: "QR Quick Card" },
            ] as { id: FolioMode; label: string }[]
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setFolioMode(m.id)}
              className={`px-2.5 py-1 rounded ${
                folioMode === m.id
                  ? "bg-amber-500 text-slate-950 font-semibold"
                  : "bg-stone-100 hover:bg-stone-200 border border-stone-300 text-slate-900"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["2-up", "4-up", "6-up"] as GridLayoutMode[]).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGridLayout(g)}
              className={`px-2 py-1 rounded ${
                gridLayout === g
                  ? "bg-indigo-600 text-white font-semibold"
                  : "bg-stone-100 hover:bg-stone-200 border border-stone-300 text-slate-900"
              }`}
            >
              {g}
            </button>
          ))}
          <button
            type="button"
            onClick={saveFolioBundle}
            className="px-3 py-1 rounded bg-amber-500 text-slate-950 font-semibold"
          >SAVE</button>
        </div>
      </div>

      {/* Metadata & Pricing Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 bg-slate-900 p-3 rounded-lg border border-slate-800">
        <div>
          <label className="block text-slate-600 text-[10px]">Style Code</label>
          <input
            value={styleCode}
            onChange={(e) => setStyleCode(e.target.value)}
            className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700"
          />
        </div>
        <div>
          <label className="block text-slate-600 text-[10px]">Garment Style Name</label>
          <input
            value={styleName}
            onChange={(e) => setStyleName(e.target.value)}
            className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700"
          />
        </div>
        <div>
          <label className="block text-slate-600 text-[10px]">Buyer / Channel</label>
          <input
            value={buyerBrand}
            onChange={(e) => setBuyerBrand(e.target.value)}
            className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700"
          />
        </div>
        <div>
          <label className="block text-slate-600 text-[10px]">Season / Capsule</label>
          <input
            value={seasonLabel}
            onChange={(e) => setSeasonLabel(e.target.value)}
            className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700"
          />
        </div>
        <div>
          <label className="block text-slate-600 text-[10px]">Target FOB (₹)</label>
          <input
            type="number"
            value={targetFobInr}
            onChange={(e) => setTargetFobInr(Number(e.target.value) || 0)}
            className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700"
          />
        </div>
        <div>
          <label className="block text-slate-600 text-[10px]">MRP (₹) / Batch</label>
          <div className="flex gap-1 mt-1">
            <input
              type="number"
              value={mrpInr}
              onChange={(e) => setMrpInr(Number(e.target.value) || 0)}
              className="w-1/2 px-2 py-1.5 rounded bg-slate-950 border border-slate-700"
            />
            <input
              type="number"
              value={batchSizeUnits}
              onChange={(e) => setBatchSizeUnits(Math.max(1, Number(e.target.value) || 50))}
              className="w-1/2 px-2 py-1.5 rounded bg-slate-950 border border-slate-700"
            />
          </div>
        </div>
      </div>

      {/* Accent Swatch Picker */}
      <div className="flex flex-wrap items-center gap-1.5 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
        <span className="text-slate-600 mr-1">Header Accent:</span>
        {PANTONE_LIBRARY.map((sw) => (
          <button
            key={sw.code}
            type="button"
            onClick={() => setAccentSwatch(sw)}
            className={`flex items-center gap-1 px-2 py-1 rounded border text-[10px] ${
              accentSwatch.code === sw.code
                ? "border-amber-400 bg-slate-800 text-white font-semibold"
                : "border-slate-800 bg-slate-950 text-slate-700"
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

      {/* Live Linesheet / Lookbook / Quick Card Sheet Preview */}
      <div className="p-4 rounded-lg bg-white text-slate-900 border border-slate-300 space-y-4">
        <div
          style={{ borderBottomColor: accentSwatch.hex }}
          className="flex flex-wrap items-center justify-between gap-2 border-b-2 pb-2.5"
        >
          <div>
            <div className="text-base font-bold tracking-tight">
              {styleCode} — {styleName}
            </div>
            <div className="text-[11px] text-slate-600">
              {buyerBrand} • {seasonLabel} • View: {folioMode.toUpperCase()} ({gridLayout})
            </div>
          </div>
          <div className="text-right text-[11px]">
            <div>
              Fabric: <strong>{fabricSpec}</strong> ({fabricGsm} GSM)
            </div>
            <div>
              FOB: <strong>₹{targetFobInr}</strong> | MRP: <strong>₹{mrpInr}</strong> | Batch:{" "}
              <strong>{batchSizeUnits} pcs</strong>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-5 bg-slate-50 border border-slate-200 rounded p-2">
            <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 mb-1">
              <span>Synced AlgoSketch Flat ({shapes.length} vector shapes)</span>
              {folioMode === "qr-card" && (
                <span className="px-1.5 py-0.5 rounded bg-slate-900 text-white font-mono">
                  QR: {styleCode}
                </span>
              )}
            </div>
            <svg
              viewBox={`0 0 ${ARTBOARD_W} ${ARTBOARD_H}`}
              className="w-full h-44 bg-white border border-slate-200 rounded"
            >
              {shapes.map((s) => renderVectorShape(s))}
            </svg>
          </div>

          <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {colorwayCards.map((card) => (
              <div
                key={card.slotCode}
                className="p-2.5 rounded border border-slate-200 bg-slate-50 flex items-center justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <div className="font-bold text-xs text-slate-900">{card.slotCode}</div>
                  <div className="text-[10px] text-slate-600">
                    {card.swatch.name} ({card.swatch.code})
                  </div>
                  <div className="text-[10px] text-slate-700">
                    Batch FOB: <strong>₹{card.batchCostInr.toLocaleString()}</strong> • Gross MRP:{" "}
                    <strong>₹{card.lineValueInr.toLocaleString()}</strong>
                  </div>
                  <div className="text-[10px] text-slate-600">
                    Proj. STR: <strong>{card.projectedStrPct}%</strong> •{" "}
                    <span className="font-semibold text-slate-800">{card.reorderSignal}</span>
                  </div>
                </div>
                <span
                  style={{ backgroundColor: card.swatch.hex }}
                  className="w-8 h-8 rounded border border-slate-300 shrink-0"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}








