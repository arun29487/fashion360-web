"use client";

import React from "react";

interface CuttingLotsPanelProps {
  lotNumber: string;
  lotStyleCode: string;
  plannedQty: string;
  actualCutQty: string;
  sewingLine: string;
  productionLots: Record<string, unknown>[];
  onLotNumberChange: (val: string) => void;
  onLotStyleCodeChange: (val: string) => void;
  onPlannedQtyChange: (val: string) => void;
  onActualCutQtyChange: (val: string) => void;
  onSewingLineChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function CuttingLotsPanel({
  lotNumber,
  lotStyleCode,
  plannedQty,
  actualCutQty,
  sewingLine,
  productionLots,
  onLotNumberChange,
  onLotStyleCodeChange,
  onPlannedQtyChange,
  onActualCutQtyChange,
  onSewingLineChange,
  onSubmit,
}: CuttingLotsPanelProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <form
        onSubmit={onSubmit}
        className="space-y-3 rounded-lg border border-slate-800 bg-slate-950 p-4 lg:col-span-5"
      >
        <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
          Release Bulk Cut LOT to Sewing Floor
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">
              LOT Number
            </label>
            <input
              type="text"
              value={lotNumber}
              onChange={(e) => onLotNumberChange(e.target.value)}
              className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              required
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">
              Style Code
            </label>
            <input
              type="text"
              value={lotStyleCode}
              onChange={(e) => onLotStyleCodeChange(e.target.value)}
              className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              required
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">
              Planned Order Qty
            </label>
            <input
              type="number"
              value={plannedQty}
              onChange={(e) => onPlannedQtyChange(e.target.value)}
              className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">
              Actual Cut Bundle Qty
            </label>
            <input
              type="number"
              value={actualCutQty}
              onChange={(e) => onActualCutQtyChange(e.target.value)}
              className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
            />
          </div>
        </div>
        <div>
          <label className="block text-[11px] text-slate-600 mb-1">
            Assigned Sewing Line
          </label>
          <input
            type="text"
            value={sewingLine}
            onChange={(e) => onSewingLineChange(e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-lg bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
        >
          + Release Cut LOT to Sewing WIP
        </button>
      </form>

      <div className="rounded-lg border border-slate-800 bg-slate-950 p-4 lg:col-span-7">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-300">
          Active Production LOTs ({productionLots.length})
        </h3>
        {productionLots.length === 0 ? (
          <p className="text-xs text-slate-500">
            No production LOTs released yet. Create one on the left and it will
            immediately appear in Sewing LOT WIP too.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-600">
                <tr>
                  <th className="py-2 pr-3">LOT #</th>
                  <th className="py-2 pr-3">Style</th>
                  <th className="py-2 pr-3">Planned</th>
                  <th className="py-2 pr-3">Cut Qty</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-200">
                {productionLots.map((lot, i) => (
                  <tr key={String(lot.id ?? i)}>
                    <td className="py-2 pr-3 font-mono text-emerald-300">
                      {String(lot.lot_number ?? "LOT")}
                    </td>
                    <td className="py-2 pr-3">
                      {String(lot.style_code ?? "-")}
                    </td>
                    <td className="py-2 pr-3">
                      {String(lot.planned_qty ?? 0)}
                    </td>
                    <td className="py-2 pr-3">
                      {String(lot.actual_cut_qty ?? 0)}
                    </td>
                    <td className="py-2">
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px]">
                        {String(lot.status ?? "planned")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}