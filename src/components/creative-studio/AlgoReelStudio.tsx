"use client";
import { f360Label } from "../../lib/fashion360Labels";
import React, { useMemo, useState } from "react";
import {
  KINO_TOOL_CATALOG_97,
  KinoBuildStatus,
} from "./algoreel/algokinoRegistry";
import { PANTONE_LIBRARY, SwatchItem, saveToFDrive } from "./studioTypes";

type AspectPreset = "9:16 Reels / Shorts" | "1:1 Marketplace Feed" | "16:9 Buyer Teaser";
type AudioMixMode = "Clean Voiceover + Subtle Knit Bed" | "High-Energy Drop Beat" | "Studio De-Hum & Crisp Dialogue";

interface AlgoKinoStudioProps {
  styleCode: string;
  styleName: string;
  buyerBrand: string;
  fabricGsm: number;
  targetFobInr: number;
  onStatus: (msg: string) => void;
}

export default function AlgoReelStudio({
  styleCode,
  styleName,
  buyerBrand,
  fabricGsm,
  targetFobInr,
  onStatus,
}: AlgoKinoStudioProps) {
  const [showRegistry, setShowRegistry] = useState<boolean>(false);
  const [registryFilter, setRegistryFilter] = useState<"ALL" | KinoBuildStatus>("ALL");
  const [registrySearch, setRegistrySearch] = useState<string>("");

  const [aspectPreset, setAspectPreset] = useState<AspectPreset>("9:16 Reels / Shorts");
  const [audioMixMode, setAudioMixMode] = useState<AudioMixMode>(
    "Clean Voiceover + Subtle Knit Bed"
  );
  const [activeSwatch, setActiveSwatch] = useState<SwatchItem>(PANTONE_LIBRARY[0]);
  const [newShotNote, setNewShotNote] = useState<string>("");
  const [shots, setShots] = useState<string[]>([
    "00-03s: Hook — 50-unit micro-batch drop & live Pantone colorway flash",
    "03-08s: Macro weave, rib & topstitch detail on garment",
    "08-12s: 360° drape & fit movement shot with auto-captions",
    "12-15s: End-card with style code, fabric GSM & STR/reorder CTA",
  ]);

  const registryCounts = useMemo(() => {
    const active = KINO_TOOL_CATALOG_97.filter((t) => t.status === "Active").length;
    const nextUp = KINO_TOOL_CATALOG_97.filter((t) => t.status === "Next Up").length;
    const planned = KINO_TOOL_CATALOG_97.filter((t) => t.status === "Planned").length;
    const total = KINO_TOOL_CATALOG_97.length;
    const balancePct = Number((((total - active) / total) * 100).toFixed(1));
    return { total, active, nextUp, planned, balancePct };
  }, []);

  const filteredTools = useMemo(() => {
    const q = registrySearch.trim().toLowerCase();
    return KINO_TOOL_CATALOG_97.filter((item) => {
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

  const addShot = () => {
    const trimmed = newShotNote.trim();
    const entry = trimmed
      ? `${shots.length * 3}-${shots.length * 3 + 3}s: ${trimmed}`
      : `${shots.length * 3}-${shots.length * 3 + 3}s: ${styleCode} (${fabricGsm} GSM, ${activeSwatch.code}) detail & motion cut`;
    setShots((prev) => [...prev, entry]);
    setNewShotNote("");
    onStatus("Added shot to AlgoReel timeline plan.");
  };

  const removeShot = (idx: number) => {
    setShots((prev) => prev.filter((_, i) => i !== idx));
  };

  const saveKinoPlan = async () => {
    const payload = {
      studio: "AlgoReel (Video, Motion & Audio Studio)",
      styleCode,
      styleName,
      buyerBrand,
      fabricGsm,
      targetFobInr,
      aspectPreset,
      audioMixMode,
      featuredSwatch: activeSwatch,
      estimatedDurationSec: shots.length * 3,
      shots,
      exportedAt: new Date().toISOString(),
    };
    await saveToFDrive(
      `${styleCode}_AlgoKino_ReelPlan.json`,
      JSON.stringify(payload, null, 2),
      `${styleCode}\\motion`,
      onStatus
    );
  };

  return (
    <div className="space-y-3 text-xs">
      {/* 92 Video/Motion/Audio + 5 Algowear Gap Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 px-3 py-2 rounded-lg border border-slate-800 text-[11px]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold text-white">
            92 Video/Motion/Audio + 5 Agile Drop Gap Catalog:
          </span>
          <span className="text-emerald-400">Active: {registryCounts.active}</span>
          <span className="text-amber-300">Next Up: {registryCounts.nextUp}</span>
          <span className="text-slate-900 font-medium">Planned: {registryCounts.planned}</span>
          <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 font-semibold">
            Balance Remaining: {registryCounts.balancePct}% ({registryCounts.total - registryCounts.active}/{registryCounts.total} items)
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShowRegistry((v) => !v)}
          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 font-medium"
        >
          {showRegistry ? "Hide 97-Tool Catalog" : "Inspect All 97 Tools & Gaps"}
        </button>
      </div>

      {/* Expandable 97-Tool & Gap Inspector */}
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
              placeholder="Search #1..#97, Premiere/AE/Audition/Gap..."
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
                        : "bg-slate-800 text-slate-900 font-medium"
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

      {/* Main AlgoReel Workspace */}
      <div className="space-y-4 bg-slate-900 p-4 rounded-lg border border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-white">
              AlgoReel (Video, Motion &amp; Audio Studio)
            </h3>
            <p className="text-[11px] text-slate-900 font-medium">
              {styleCode} — {styleName} • Channel: {buyerBrand} • {fabricGsm} GSM • Est. Length:{" "}
              <strong className="text-amber-700">{shots.length === 4 ? 15 : shots.length * 3}s</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={saveKinoPlan}
            className="px-3 py-1.5 rounded bg-amber-500 text-slate-950 font-semibold"
          >SAVE</button>
        </div>

        {/* Aspect Ratio, Audio Mix & Featured Swatch Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-slate-900 font-medium text-[10px]">Aspect Ratio &amp; Reframe Target</label>
            <select
              value={aspectPreset}
              onChange={(e) => setAspectPreset(e.target.value as AspectPreset)}
              className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700"
            >
              <option value="9:16 Reels / Shorts">9:16 Reels / Shorts</option>
              <option value="1:1 Marketplace Feed">1:1 Marketplace Feed</option>
              <option value="16:9 Buyer Teaser">16:9 Buyer Teaser</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-900 font-medium text-[10px]">Audio Mix &amp; Spectral Cleanup</label>
            <select
              value={audioMixMode}
              onChange={(e) => setAudioMixMode(e.target.value as AudioMixMode)}
              className="w-full mt-1 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700"
            >
              <option value="Clean Voiceover + Subtle Knit Bed">Clean Voiceover + Subtle Knit Bed</option>
              <option value="High-Energy Drop Beat">High-Energy Drop Beat</option>
              <option value="Studio De-Hum & Crisp Dialogue">Studio De-Hum &amp; Crisp Dialogue</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-900 font-medium text-[10px]">Featured Colorway Overlay</label>
            <div className="flex flex-wrap gap-1 mt-1">
              {PANTONE_LIBRARY.slice(0, 6).map((sw) => (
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
                    className="w-2.5 h-2.5 rounded-full"
                  />
                  <span>{sw.code.split(" ")[0]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Shot List & Timeline Sequence */}
        <ul className="space-y-1.5">
          {shots.map((s, i) => (
            <li
              key={i}
              className="p-2.5 rounded bg-slate-950 border border-slate-800 flex items-center justify-between gap-2"
            >
              <span className="text-slate-900 font-semibold">{s}</span>
              <button
                type="button"
                onClick={() => removeShot(i)}
                className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white font-semibold text-[10px]"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>

        {/* Add Shot Bar */}
        <div className="flex flex-wrap gap-2">
          <input
            value={newShotNote}
            onChange={(e) => setNewShotNote(e.target.value)}
            placeholder="Optional custom shot note (or click + Add Shot for auto SKU/GSM beat)..."
            className="flex-1 min-w-[220px] px-3 py-1.5 rounded bg-white text-slate-900 placeholder:text-slate-600 border border-slate-400"
          />
          <button
            type="button"
            onClick={addShot}
            className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 font-medium"
          >
            + Add Shot
          </button>
        </div>

        {/* Live Data-Bound Reel Metadata Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
            <div className="text-[10px] text-slate-900 font-medium">Format &amp; Audio Bus</div>
            <div className="font-semibold text-slate-900 mt-0.5">
              {aspectPreset} • {audioMixMode}
            </div>
          </div>
          <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
            <div className="text-[10px] text-slate-900 font-medium">Live Spec Stamp</div>
            <div className="font-semibold text-amber-300 mt-0.5">
              {styleCode} • {fabricGsm} GSM • FOB ₹{targetFobInr}
            </div>
          </div>
          <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
            <div className="text-[10px] text-slate-900 font-medium">Active Colorway Callout</div>
            <div className="font-semibold text-emerald-400 mt-0.5">
              {activeSwatch.code} ({activeSwatch.name})
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}









