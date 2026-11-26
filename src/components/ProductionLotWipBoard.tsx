"use client";
import { f360Label } from "../lib/fashion360Labels";

import React, { useEffect, useState } from 'react';
import { fetchLotWipBoard, LotWipRow } from '@/services/sewingMesService';

interface ProductionLotWipBoardProps {
  organizationId?: string;
}

export default function ProductionLotWipBoard({ organizationId }: ProductionLotWipBoardProps) {
  const [rows, setRows] = useState<LotWipRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchLotWipBoard(organizationId);
      setRows(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch LOT WIP data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [organizationId]);

  const totalPlanned = rows.reduce((sum, r) => sum + (r.planned_lot_qty || 0), 0);
  const totalCut = rows.reduce((sum, r) => sum + (r.actual_cut_qty || 0), 0);
  const totalSewn = rows.reduce((sum, r) => sum + (r.sewn_good_qty || 0), 0);
  const totalPacked = rows.reduce((sum, r) => sum + (r.packed_qty || 0), 0);

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-slate-100">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold tracking-tight">{f360Label("ProductionLotWipTitle")}</h2>
          <p className="text-xs text-slate-600">Live floor progression across Cutting, Sewing, Packing &amp; Dispatch</p>
        </div>
        <button
          type="button"
          onClick={loadData}
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium hover:bg-slate-800"
        >
          Refresh WIP
        </button>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
          <div className="text-[11px] text-slate-600">{f360Label("PlannedLotQty")}</div>
          <div className="mt-1 text-lg font-bold">{totalPlanned.toLocaleString()}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
          <div className="text-[11px] text-slate-600">{f360Label("ActualCutQty")}</div>
          <div className="mt-1 text-lg font-bold text-amber-300">{totalCut.toLocaleString()}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
          <div className="text-[11px] text-slate-600">{f360Label("SewnGoodQty")}</div>
          <div className="mt-1 text-lg font-bold text-emerald-300">{totalSewn.toLocaleString()}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
          <div className="text-[11px] text-slate-600">{f360Label("PackedReadyQty")}</div>
          <div className="mt-1 text-lg font-bold text-sky-300">{totalPacked.toLocaleString()}</div>
        </div>
      </div>

      {loading ? (
        <div className="py-6 text-center text-xs text-slate-600">Loading production LOT WIP...</div>
      ) : error ? (
        <div className="rounded-lg border border-rose-800 bg-rose-950/50 p-3 text-xs text-rose-200">{error}</div>
      ) : rows.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-600">No production LOTs found yet.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-stone-200 text-slate-700">
              <tr>
                <th className="py-2 pr-3">LOT</th>
                <th className="py-2 pr-3">PO / SKU</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3 text-right">Cut</th>
                <th className="py-2 pr-3 text-right">Sewn</th>
                <th className="py-2 pr-3 text-right">Sewing WIP</th>
                <th className="py-2 pr-3 text-right">Packed</th>
                <th className="py-2 text-right">Line Eff %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {rows.map((row) => (
                <tr key={row.production_lot_id} className="hover:bg-slate-900/40">
                  <td className="py-2 pr-3 font-medium text-white">{row.lot_code}</td>
                  <td className="py-2 pr-3 text-slate-300">
                    {row.po_number} · {row.fg_code}
                  </td>
                  <td className="py-2 pr-3">
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-200">
                      {row.lot_status}
                    </span>
                  </td>
                  <td className="py-2 pr-3 text-right">{row.actual_cut_qty}</td>
                  <td className="py-2 pr-3 text-right text-emerald-300">{row.sewn_good_qty}</td>
                  <td className="py-2 pr-3 text-right text-amber-300">{row.sewing_wip_qty}</td>
                  <td className="py-2 pr-3 text-right text-sky-300">{row.packed_qty}</td>
                  <td className="py-2 text-right font-semibold">
                    {row.avg_line_efficiency_pct != null ? `${row.avg_line_efficiency_pct}%` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

