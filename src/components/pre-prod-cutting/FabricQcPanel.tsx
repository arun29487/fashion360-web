"use client";

import React from "react";

interface FabricQcPanelProps {
  fabricLotNo: string;
  rollNo: string;
  inspectedYds: string;
  defectPoints: string;
  fabricInspections: Record<string, unknown>[];
  onFabricLotNoChange: (val: string) => void;
  onRollNoChange: (val: string) => void;
  onInspectedYdsChange: (val: string) => void;
  onDefectPointsChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function FabricQcPanel({
  fabricLotNo,
  rollNo,
  inspectedYds,
  defectPoints,
  fabricInspections,
  onFabricLotNoChange,
  onRollNoChange,
  onInspectedYdsChange,
  onDefectPointsChange,
  onSubmit,
}: FabricQcPanelProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <form
        onSubmit={onSubmit}
        className="space-y-3 rounded-lg border border-slate-800 bg-slate-950 p-4 lg:col-span-5"
      >
        <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
          4-Point Fabric Roll Inspection (&le;24 Pts Gate)
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">
              Fabric LOT #
            </label>
            <input
              type="text"
              value={fabricLotNo}
              onChange={(e) => onFabricLotNoChange(e.target.value)}
              className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              required
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">
              Roll Number
            </label>
            <input
              type="text"
              value={rollNo}
              onChange={(e) => onRollNoChange(e.target.value)}
              className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              required
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">
              Inspected Sq Yds
            </label>
            <input
              type="number"
              value={inspectedYds}
              onChange={(e) => onInspectedYdsChange(e.target.value)}
              className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">
              Total Defect Points
            </label>
            <input
              type="number"
              value={defectPoints}
              onChange={(e) => onDefectPointsChange(e.target.value)}
              className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full rounded-lg bg-amber-600 py-2 text-xs font-semibold text-white hover:bg-amber-500"
        >
          + Record 4-Point Inspection
        </button>
      </form>

      <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950 p-4 lg:col-span-7">
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-300">
          Fabric Roll Inspection Log ({fabricInspections.length})
        </h3>
        {fabricInspections.length === 0 ? (
          <p className="text-xs text-slate-500">
            No fabric rolls inspected yet.
          </p>
        ) : (
          fabricInspections.map((f, i) => (
            <div
              key={String(f.id ?? i)}
              className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 p-2.5 text-xs"
            >
              <div>
                <p className="font-semibold text-white">
                  {String(f.fabric_lot_no ?? "LOT")} &bull; Roll{" "}
                  {String(f.roll_number ?? "-")}
                </p>
                <p className="text-[11px] text-slate-600">
                  Points/100 sq yds:{" "}
                  {String(
                    f.points_per_100_sq_yds ?? f.total_defect_points ?? 0
                  )}
                </p>
              </div>
              <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                {String(f.qc_status ?? "LOGGED")}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}