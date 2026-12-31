"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  cmToDisplayUnit,
  GarmentGender,
  isBottomCategory,
  MeasurementUnit,
  SILHOUETTE_CATALOG,
  SilhouetteCatalogItem,
  UserMeasurementSheet,
} from "./blockGenerator";

export type GenderFilter = "ALL" | GarmentGender;

export interface ReferenceImageState {
  dataUrl: string;
  opacity: number;
  scalePct: number;
  fileName: string;
}

interface SilhouetteSpecDrawerProps {
  genderFilter: GenderFilter;
  onGenderFilterChange: (gf: GenderFilter) => void;
  silhouetteQuery: string;
  onSearchInputChange: (val: string) => void;
  filteredCatalog: SilhouetteCatalogItem[];
  onSelectCatalogSilhouette: (item: SilhouetteCatalogItem) => void;
  unit: MeasurementUnit;
  onUnitChange: (u: MeasurementUnit) => void;
  draftSheet: UserMeasurementSheet;
  onBlockNameChange: (name: string) => void;
  onUpdateMetricField: (
    field: keyof UserMeasurementSheet,
    rawInputValue: number
  ) => void;
  onSyncFrontAndBack: () => void;
  onSaveCustomBlock: () => void;
  referenceImage: ReferenceImageState | null;
  showBackUnderlayOnBoard: boolean;
  onUpdateReferenceImage: (
    updater: (prev: ReferenceImageState | null) => ReferenceImageState | null
  ) => void;
  isLightTheme?: boolean;
}

interface BlockPreviewSpec {
  bodyPath: string;
  detailPaths: string[];
  solidDetailPaths?: string[];
  tag: string;
}

function getBlockPreviewSpec(item: SilhouetteCatalogItem): BlockPreviewSpec {
  const n = item.name.toLowerCase();
  const cat = String(item.category).toUpperCase();
  const fit = String(item.bodyFit).toUpperCase();

  if (n.includes("sleep set") || n.includes("set top") || n.includes("co-ord")) {
    return {
      bodyPath:
        "M 18 10 L 34 10 L 38 16 L 42 30 L 34 32 L 32 22 L 32 46 L 14 46 L 14 22 L 12 32 L 4 30 L 8 16 Z M 56 50 L 94 50 L 97 92 L 78 92 L 75 68 L 72 92 L 53 92 Z",
      detailPaths: ["M 56 58 L 94 58"],
      solidDetailPaths: ["M 23 10 Q 23 15 18 15"],
      tag: "2-PC SET",
    };
  }

  if (
    cat.includes("BOTTOM") ||
    cat.includes("PANT") ||
    cat.includes("JOGGER") ||
    cat.includes("SHORT") ||
    cat.includes("SLEEP_BOTTOM") ||
    cat.includes("INNERWEAR") ||
    cat.includes("DENIM") ||
    n.includes("legging") ||
    n.includes("jogger") ||
    n.includes("trouser") ||
    n.includes("pant") ||
    n.includes("short") ||
    n.includes("trunk") ||
    n.includes("boxer") ||
    n.includes("brief") ||
    n.includes("boyshort")
  ) {
    const isShort =
      n.includes("short") ||
      n.includes("trunk") ||
      n.includes("boxer") ||
      n.includes("brief") ||
      n.includes("boyshort");
    const hemY = isShort ? 62 : 90;
    const isHighRise = n.includes("high-rise") || n.includes("high rise");
    const isFoldover = n.includes("foldover");
    const waistTopY = isHighRise ? 8 : 12;
    const bandBottomY = isFoldover ? 26 : waistTopY + 8;
    const crotchY = isShort ? 42 : 46;

    const bodyPath = `M 26 ${waistTopY} L 74 ${waistTopY} L 77 ${hemY} L 54 ${hemY} L 50 ${crotchY} L 46 ${hemY} L 23 ${hemY} Z`;
    const detailPaths: string[] = [
      `M 26 ${bandBottomY} L 74 ${bandBottomY}`,
      `M 50 ${bandBottomY + 2} L 50 ${crotchY}`,
    ];
    const solidDetailPaths: string[] = [];

    if (n.includes("stirrup")) {
      solidDetailPaths.push("M 23 90 L 23 96 L 46 96 L 46 90");
      solidDetailPaths.push("M 54 90 L 54 96 L 77 96 L 77 90");
    } else if (n.includes("7/8") || n.includes("ankle")) {
      solidDetailPaths.push("M 23 82 L 46 82", "M 54 82 L 77 82");
    } else if (n.includes("ribbed")) {
      detailPaths.push(`M 35 ${bandBottomY + 2} L 33 ${hemY}`, `M 65 ${bandBottomY + 2} L 67 ${hemY}`);
    } else if (n.includes("dolphin")) {
      detailPaths.push("M 24 62 Q 32 50 39 62", "M 76 62 Q 68 50 61 62");
    } else if (n.includes("drawstring")) {
      solidDetailPaths.push("M 47 20 L 44 31", "M 53 20 L 56 31");
    } else if (n.includes("9-inch") || n.includes("bike")) {
      detailPaths.push("M 25 50 L 48 50", "M 52 50 L 75 50");
    }

    let tag = isShort ? "BRIEF / SHORT" : "PANT";
    if (n.includes("brief")) tag = "BRIEF";
    else if (n.includes("trunk")) tag = "TRUNK";
    else if (n.includes("stirrup")) tag = "STIRRUP";
    else if (n.includes("7/8") || n.includes("ankle")) tag = "7/8 ANKLE";
    else if (n.includes("high-rise")) tag = "HIGH-RISE";
    else if (n.includes("foldover")) tag = "FOLDOVER";
    else if (n.includes("dolphin")) tag = "DOLPHIN HEM";
    else if (n.includes("drawstring")) tag = "DRAWSTRING";
    else if (n.includes("9-inch") || n.includes("bike")) tag = '9" BIKE';

    return { bodyPath, detailPaths, solidDetailPaths, tag };
  }

  const isCropped =
    fit.includes("CROPPED") ||
    n.includes("crop") ||
    n.includes("tank") ||
    n.includes("muscle");
  const isLongline =
    fit.includes("LONG") || n.includes("longline") || n.includes("tunic");
  const isBoxy =
    fit.includes("BOXY") ||
    n.includes("boxy") ||
    n.includes("oversized") ||
    n.includes("drop") ||
    n.includes("relaxed");

  const hemY = isCropped ? 66 : isLongline ? 92 : 84;
  const shoulderW = isBoxy ? 12 : 19;
  const leftX = shoulderW;
  const rightX = 100 - shoulderW;

  let neckPath = "M 41 12 Q 50 23 59 12";
  const solidDetailPaths: string[] = [];
  const detailPaths: string[] = [];

  if (n.includes("cuban")) {
    neckPath = "M 41 12 L 50 25 L 59 12";
    solidDetailPaths.push(
      "M 41 12 L 34 21 L 46 23",
      "M 59 12 L 66 21 L 54 23"
    );
  } else if (
    n.includes("quarter-zip") ||
    n.includes("quarter zip") ||
    n.includes("zip")
  ) {
    neckPath = "M 41 12 L 41 7 L 59 7 L 59 12";
    solidDetailPaths.push("M 50 7 L 50 35", "M 46 22 L 54 22");
  } else if (n.includes("polo") || n.includes("collar")) {
    neckPath = "M 40 12 L 50 22 L 60 12";
    solidDetailPaths.push(
      "M 50 22 L 50 36",
      "M 42 12 L 35 17 L 45 20",
      "M 58 12 L 65 17 L 55 20"
    );
  } else if (n.includes("v-neck") || n.includes("v neck")) {
    neckPath = "M 40 12 L 50 32 L 60 12";
  } else if (n.includes("scoop")) {
    neckPath = "M 39 12 Q 50 29 61 12";
  } else if (
    n.includes("hood") ||
    n.includes("mock") ||
    n.includes("turtle")
  ) {
    neckPath = "M 41 12 L 41 7 L 59 7 L 59 12";
  }

  if (n.includes("tipped")) {
    solidDetailPaths.push(
      "M 38 14 L 46 21",
      "M 62 14 L 54 21",
      `M ${leftX - 5} 34 L ${leftX + 5} 36`,
      `M ${rightX + 5} 34 L ${rightX - 5} 36`
    );
  }

  if (n.includes("waffle")) {
    detailPaths.push(
      "M 35 38 L 65 38",
      "M 35 49 L 65 49",
      "M 35 60 L 65 60",
      "M 42 32 L 42 70",
      "M 58 32 L 58 70"
    );
  } else if (n.includes("striped") || n.includes("stripe")) {
    solidDetailPaths.push(
      "M 30 40 L 70 40",
      "M 30 51 L 70 51",
      "M 30 62 L 70 62"
    );
  }

  const hemPath =
    n.includes("curved") || n.includes("scallop")
      ? `M ${leftX + 4} ${hemY} Q 50 ${hemY + 7} ${rightX - 4} ${hemY}`
      : `M ${leftX + 4} ${hemY} L ${rightX - 4} ${hemY}`;

  const isRaglan = n.includes("raglan");
  const sleeveH =
    n.includes("full") || n.includes("long-sleeve") || n.includes("long sleeve")
      ? 68
      : n.includes("3/4")
      ? 52
      : 39;

  const bodyPath = `
    M ${leftX + 9} 12
    ${neckPath.slice(1)}
    L ${rightX - 9} 12
    L ${rightX} 20
    L ${rightX + (isBoxy ? 6 : 2)} ${sleeveH}
    L ${rightX - 7} ${sleeveH + 2}
    L ${rightX - 6} 34
    L ${rightX - 4} ${hemY}
    ${hemPath.slice(1)}
    L ${leftX + 4} ${hemY}
    L ${leftX + 6} 34
    L ${leftX + 7} ${sleeveH + 2}
    L ${leftX - (isBoxy ? 6 : 2)} ${sleeveH}
    L ${leftX} 20
    Z
  `;

  if (isRaglan) {
    detailPaths.push(`M 42 13 L ${leftX + 7} 35`, `M 58 13 L ${rightX - 7} 35`);
  } else if (solidDetailPaths.length === 0 && detailPaths.length === 0) {
    detailPaths.push("M 50 24 L 50 76");
  }

  let tag = isBoxy
    ? "RELAXED / BOXY"
    : isCropped
    ? "CROPPED"
    : isLongline
    ? "LONGLINE"
    : "CLASSIC";
  if (n.includes("cuban")) tag = "CUBAN COLLAR";
  else if (n.includes("tipped")) tag = "TIPPED";
  else if (n.includes("waffle")) tag = "WAFFLE";
  else if (n.includes("striped") || n.includes("stripe")) tag = "STRIPED";
  else if (n.includes("quarter-zip") || n.includes("quarter zip")) tag = "1/4 ZIP";

  return { bodyPath, detailPaths, solidDetailPaths, tag };
}

function SilhouetteBlockThumbnail({
  item,
  sizeClass = "h-12 w-12",
  svgClass = "h-10 w-10",
}: {
  item: SilhouetteCatalogItem;
  isLightTheme?: boolean;
  sizeClass?: string;
  svgClass?: string;
}) {
  const spec = useMemo(() => getBlockPreviewSpec(item), [item]);
  const primaryStroke = "#34d399";
  const primaryFill = "rgba(16, 185, 129, 0.24)";
  const accentStroke = "#38bdf8";

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-lg border border-emerald-500/40 bg-[#0f172a] shadow-inner ${sizeClass}`}
    >
      <svg viewBox="0 0 100 100" className={svgClass} aria-hidden="true">
        <path
          d={spec.bodyPath}
          fill={primaryFill}
          stroke={primaryStroke}
          strokeWidth={4.2}
          strokeLinejoin="round"
        />
        {(spec.solidDetailPaths ?? []).map((d, idx) => (
          <path
            key={`s-${idx}`}
            d={d}
            fill="none"
            stroke={accentStroke}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
        {spec.detailPaths.map((d, idx) => (
          <path
            key={`d-${idx}`}
            d={d}
            fill="none"
            stroke={accentStroke}
            strokeWidth={2.4}
            strokeDasharray="3.5 2.5"
          />
        ))}
      </svg>
    </div>
  );
}

export default function SilhouetteSpecDrawer({
  genderFilter,
  onGenderFilterChange,
  silhouetteQuery,
  onSearchInputChange,
  filteredCatalog,
  onSelectCatalogSilhouette,
  unit,
  onUnitChange,
  draftSheet,
  onBlockNameChange,
  onUpdateMetricField,
  onSyncFrontAndBack,
  onSaveCustomBlock,
  referenceImage,
  showBackUnderlayOnBoard,
  onUpdateReferenceImage,
  isLightTheme = false,
}: SilhouetteSpecDrawerProps) {
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const [hoveredItem, setHoveredItem] = useState<SilhouetteCatalogItem | null>(
    null
  );
  const dropdownWrapperRef = useRef<HTMLDivElement | null>(null);

  const catalogCounts = useMemo(() => {
    let mens = 0;
    let womens = 0;
    let unisex = 0;
    for (const entry of SILHOUETTE_CATALOG) {
      if (entry.gender === "MENS") mens++;
      else if (entry.gender === "WOMENS") womens++;
      else if (entry.gender === "UNISEX") unisex++;
    }
    return {
      ALL: SILHOUETTE_CATALOG.length,
      MENS: mens,
      WOMENS: womens,
      UNISEX: unisex,
    };
  }, []);

  useEffect(() => {
    const onDocPointerDown = (e: MouseEvent) => {
      if (
        dropdownWrapperRef.current &&
        !dropdownWrapperRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    window.addEventListener("mousedown", onDocPointerDown);
    return () => window.removeEventListener("mousedown", onDocPointerDown);
  }, []);

  const drawerSurface = isLightTheme
    ? "shrink-0 border-b border-[#d5cec0] bg-[#efe9dd] px-3 py-2 text-[11px] text-[#1d211e] space-y-2"
    : "shrink-0 border-b border-slate-700 bg-slate-950/80 px-3 py-2 text-[11px] text-slate-100 space-y-2";
  const tabInactive = isLightTheme
    ? "border-[#cfc6b6] bg-[#ffffff] text-[#5d554b] hover:bg-[#efe9dd]"
    : "border-slate-800 bg-slate-950 text-slate-400 hover:bg-slate-800";
  const tabActive = isLightTheme
    ? "border-[#2f4538] bg-[#2f4538] text-[#f7f5f0]"
    : "border-emerald-500 bg-emerald-600 text-white";
  const fieldClass = isLightTheme
    ? "rounded border border-[#b8b0a2] bg-white px-2 py-1 text-[11px] text-[#1d211e]"
    : "rounded border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-slate-100";
  const builderBtnClass = isLightTheme
    ? "rounded-md border border-[#1f3b2c] bg-[#1f3b2c] px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs hover:bg-[#162b20]"
    : "rounded-md border border-emerald-500/60 bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-600";
  const menuSurface = isLightTheme
    ? "border-[#b8b0a2] bg-white text-[#1d211e]"
    : "border-slate-700 bg-slate-900 text-slate-100";
  const menuRowHover = isLightTheme
    ? "hover:bg-[#f3efe6]"
    : "hover:bg-slate-800";

  const isBottom = isBottomCategory(draftSheet.category);
  const previewItem =
    hoveredItem ??
    filteredCatalog.find(
      (i) => i.name.toLowerCase() === silhouetteQuery.trim().toLowerCase()
    ) ??
    filteredCatalog[0] ??
    null;

  return (
    <div className={drawerSurface}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["ALL", "MENS", "WOMENS", "UNISEX"] as GenderFilter[]).map((gf) => (
            <button
              key={gf}
              type="button"
              onClick={() => onGenderFilterChange(gf)}
              className={`rounded px-2 py-0.5 text-[10px] font-semibold border transition ${
                genderFilter === gf ? tabActive : tabInactive
              }`}
            >
              {gf === "ALL"
                ? `All (${catalogCounts.ALL})`
                : `${gf} (${catalogCounts[gf]})`}
            </button>
          ))}

          <div ref={dropdownWrapperRef} className="relative">
            <div className="flex items-center">
              <input
                type="text"
                value={silhouetteQuery}
                onFocus={() => setDropdownOpen(true)}
                onChange={(e) => {
                  onSearchInputChange(e.target.value);
                  setDropdownOpen(true);
                }}
                placeholder="Type few letters (e.g. polo, jogger, boxy, trunk, tank)..."
                className={`${fieldClass} w-64 pr-12`}
              />
              {silhouetteQuery && (
                <button
                  type="button"
                  aria-label="Clear silhouette filter to show full list"
                  title="Show full list"
                  onClick={() => {
                    onSearchInputChange("");
                    setHoveredItem(null);
                    setDropdownOpen(true);
                  }}
                  className="absolute right-6 px-1 text-[10px] font-bold opacity-75 hover:opacity-100"
                >
                  ✕
                </button>
              )}
              <button
                type="button"
                aria-label="Toggle silhouette dropdown"
                onClick={() => setDropdownOpen((o) => !o)}
                className="absolute right-1.5 px-1 text-[10px] opacity-75 hover:opacity-100"
              >
                ▼
              </button>
            </div>

            {dropdownOpen && (
              <div
                className={`absolute left-0 top-full z-50 mt-1 w-96 rounded-lg border shadow-xl ${menuSurface}`}
              >
                <div className="flex items-center justify-between gap-2 border-b border-slate-500/20 px-2.5 py-2">
                  {previewItem ? (
                    <div className="flex min-w-0 items-center gap-3">
                      <SilhouetteBlockThumbnail
                        item={previewItem}
                        isLightTheme={isLightTheme}
                        sizeClass="h-16 w-16"
                        svgClass="h-14 w-14"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-semibold">
                          {previewItem.name}
                        </div>
                        <div className="truncate font-mono text-[10px] opacity-75">
                          {previewItem.gender} • {previewItem.bodyFit} •{" "}
                          {getBlockPreviewSpec(previewItem).tag}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <span className="font-mono text-[10px] opacity-70">
                      {filteredCatalog.length} silhouettes
                    </span>
                  )}

                  <div className="flex shrink-0 items-center gap-1">
                    {silhouetteQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          onSearchInputChange("");
                          setHoveredItem(null);
                        }}
                        className={`rounded border px-2 py-0.5 text-[10px] font-medium ${tabInactive}`}
                      >
                        All ({filteredCatalog.length})
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDropdownOpen(false)}
                      className={`rounded border px-2 py-0.5 text-[10px] font-medium ${tabInactive}`}
                    >
                      Close
                    </button>
                  </div>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-500/10">
                  {filteredCatalog.length === 0 ? (
                    <div className="px-3 py-3 text-center text-[11px] opacity-70">
                      No matching silhouettes
                    </div>
                  ) : (
                    filteredCatalog.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setHoveredItem(item)}
                        onClick={() => {
                          setHoveredItem(item);
                          onSelectCatalogSilhouette(item);
                        }}
                        className={`flex w-full items-center gap-3 px-2.5 py-2 text-left transition ${menuRowHover}`}
                      >
                        <SilhouetteBlockThumbnail
                          item={item}
                          isLightTheme={isLightTheme}
                          sizeClass="h-12 w-12"
                          svgClass="h-10 w-10"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[11px] font-semibold">
                            {item.name}
                          </div>
                          <div className="truncate font-mono text-[10px] opacity-75">
                            {item.gender} • {item.bodyFit} •{" "}
                            {getBlockPreviewSpec(item).tag}
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <span className="font-mono text-[10px] opacity-75">
            {filteredCatalog.length} matches
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="font-medium opacity-80">Unit:</span>
          {(["cm", "in"] as MeasurementUnit[]).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => onUnitChange(u)}
              className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase border transition ${
                unit === u ? tabActive : tabInactive
              }`}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-1">
          <span className="font-medium opacity-80">Block Name:</span>
          <input
            type="text"
            value={draftSheet.blockName}
            onChange={(e) => onBlockNameChange(e.target.value)}
            className={`${fieldClass} w-44`}
          />
        </label>

        {isBottom ? (
          <>
            <label className="flex items-center gap-1">
              <span className="font-medium opacity-80">Waist ({unit}):</span>
              <input
                type="number"
                step="0.5"
                value={cmToDisplayUnit(draftSheet.waistCm, unit)}
                onChange={(e) =>
                  onUpdateMetricField("waistCm", Number(e.target.value))
                }
                className={`${fieldClass} w-16`}
              />
            </label>
            <label className="flex items-center gap-1">
              <span className="font-medium opacity-80">Outseam ({unit}):</span>
              <input
                type="number"
                step="0.5"
                value={cmToDisplayUnit(draftSheet.outseamCm, unit)}
                onChange={(e) =>
                  onUpdateMetricField("outseamCm", Number(e.target.value))
                }
                className={`${fieldClass} w-16`}
              />
            </label>
            <label className="flex items-center gap-1">
              <span className="font-medium opacity-80">Hem ({unit}):</span>
              <input
                type="number"
                step="0.5"
                value={cmToDisplayUnit(draftSheet.hemOpeningCm, unit)}
                onChange={(e) =>
                  onUpdateMetricField("hemOpeningCm", Number(e.target.value))
                }
                className={`${fieldClass} w-16`}
              />
            </label>
            <span className="font-mono text-[10px] opacity-80">
              Auto Back Rise: +{cmToDisplayUnit(draftSheet.backRiseExtraCm, unit)}{" "}
              {unit}
            </span>
          </>
        ) : (
          <>
            <label className="flex items-center gap-1">
              <span className="font-medium opacity-80">1/2 Chest ({unit}):</span>
              <input
                type="number"
                step="0.5"
                value={cmToDisplayUnit(draftSheet.halfChestCm, unit)}
                onChange={(e) =>
                  onUpdateMetricField("halfChestCm", Number(e.target.value))
                }
                className={`${fieldClass} w-16`}
              />
            </label>
            <label className="flex items-center gap-1">
              <span className="font-medium opacity-80">HPS Len ({unit}):</span>
              <input
                type="number"
                step="0.5"
                value={cmToDisplayUnit(draftSheet.hpsLengthCm, unit)}
                onChange={(e) =>
                  onUpdateMetricField("hpsLengthCm", Number(e.target.value))
                }
                className={`${fieldClass} w-16`}
              />
            </label>
            <label className="flex items-center gap-1">
              <span className="font-medium opacity-80">Shoulder ({unit}):</span>
              <input
                type="number"
                step="0.5"
                value={cmToDisplayUnit(draftSheet.acrossShoulderCm, unit)}
                onChange={(e) =>
                  onUpdateMetricField("acrossShoulderCm", Number(e.target.value))
                }
                className={`${fieldClass} w-16`}
              />
            </label>
            <label className="flex items-center gap-1">
              <span className="font-medium opacity-80">Sleeve ({unit}):</span>
              <input
                type="number"
                step="0.5"
                value={cmToDisplayUnit(draftSheet.sleeveLengthCm, unit)}
                onChange={(e) =>
                  onUpdateMetricField("sleeveLengthCm", Number(e.target.value))
                }
                className={`${fieldClass} w-16`}
              />
            </label>
            <label className="flex items-center gap-1">
              <span className="font-medium opacity-80">Neck Drop ({unit}):</span>
              <input
                type="number"
                step="0.25"
                value={cmToDisplayUnit(draftSheet.neckDropCm, unit)}
                onChange={(e) =>
                  onUpdateMetricField("neckDropCm", Number(e.target.value))
                }
                className={`${fieldClass} w-16`}
              />
            </label>
            <span className="font-mono text-[10px] opacity-80">
              Auto Back Neck: {cmToDisplayUnit(draftSheet.backNeckDropCm, unit)}{" "}
              {unit}
            </span>
          </>
        )}

        <button
          type="button"
          onClick={onSyncFrontAndBack}
          className={builderBtnClass}
        >
          Sync Front + Back
        </button>
        <button
          type="button"
          onClick={onSaveCustomBlock}
          className={
            isLightTheme
              ? "rounded border border-sky-700 bg-sky-700 px-2.5 py-1 font-semibold text-white hover:bg-sky-800"
              : "rounded border border-sky-500/50 bg-sky-900 px-2.5 py-1 font-semibold text-white hover:bg-sky-800"
          }
        >
          Save Block
        </button>
      </div>

      {referenceImage && (
        <div className="flex flex-wrap items-center gap-3 pt-1 border-t border-slate-500/30">
          <span
            className={
              isLightTheme
                ? "text-amber-900 font-semibold"
                : "text-amber-300 font-semibold"
            }
          >
            Front + Back Ref: {referenceImage.fileName} (
            {showBackUnderlayOnBoard ? "Back View" : "Front View"})
          </span>
          <label className="flex items-center gap-1">
            <span className="opacity-80">Opacity:</span>
            <input
              type="range"
              min={10}
              max={85}
              value={Math.round(referenceImage.opacity * 100)}
              onChange={(e) =>
                onUpdateReferenceImage((prev) =>
                  prev
                    ? { ...prev, opacity: Number(e.target.value) / 100 }
                    : null
                )
              }
            />
          </label>
          <label className="flex items-center gap-1">
            <span className="opacity-80">Scale:</span>
            <input
              type="range"
              min={30}
              max={160}
              value={referenceImage.scalePct}
              onChange={(e) =>
                onUpdateReferenceImage((prev) =>
                  prev ? { ...prev, scalePct: Number(e.target.value) } : null
                )
              }
            />
          </label>
          <button
            type="button"
            onClick={() => onUpdateReferenceImage(() => null)}
            className="rounded bg-rose-700 px-2 py-0.5 font-semibold text-white hover:bg-rose-800"
          >
            Remove Ref Image
          </button>
        </div>
      )}
    </div>
  );
}