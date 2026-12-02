"use client";

import React from "react";
import {
  cmToDisplayUnit,
  GarmentGender,
  isBottomCategory,
  MeasurementUnit,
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

  const isBottom = isBottomCategory(draftSheet.category);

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
              {gf === "ALL" ? "All (300)" : `${gf} (100)`}
            </button>
          ))}

          <input
            type="text"
            list="algosketch-300-silhouettes"
            value={silhouetteQuery}
            onChange={(e) => onSearchInputChange(e.target.value)}
            placeholder="Type few letters (e.g. polo, jogger, boxy, trunk, tank)..."
            className={`${fieldClass} w-64`}
          />
          <datalist id="algosketch-300-silhouettes">
            {filteredCatalog.map((item) => (
              <option
                key={item.id}
                value={item.name}
                label={`${item.gender} • ${item.bodyFit}`}
              />
            ))}
          </datalist>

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

      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {filteredCatalog.slice(0, 8).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectCatalogSilhouette(item)}
            className={
              isLightTheme
                ? "shrink-0 rounded border border-[#c5bcab] bg-white px-2 py-0.5 text-[10px] font-medium text-[#1d211e] hover:bg-[#e5dec9]"
                : "shrink-0 rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] font-medium text-slate-200 hover:bg-slate-800"
            }
          >
            {item.name}{" "}
            <span className="opacity-65">
              ({item.gender[0]} · {item.bodyFit[0]})
            </span>
          </button>
        ))}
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