"use client";
import { f360Label } from "../lib/fashion360Labels";
import React, { useEffect, useState } from "react";

interface Props {
  organizationId?: string;
  selectedWorkflow?: string;
}

interface SnapshotRow {
  id: string;
  period_label: string;
  gross_revenue_inr: number;
  net_profit_inr: number;
  gross_margin_pct: number;
  ebitda_margin_pct: number;
}

export default function CxOProfitProtectionUi({ organizationId, selectedWorkflow }: Props) {
  const [periodLabel, setPeriodLabel] = useState("2026-11");
  const [grossRevenueInr, setGrossRevenueInr] = useState("88120000");
  const [netProfitInr, setNetProfitInr] = useState("30137040");
  const [ebitdaMarginPct, setEbitdaMarginPct] = useState("34.2");
  const [snapshots, setSnapshots] = useState<SnapshotRow[]>([]);
  const [statusMsg, setStatusMsg] = useState("");

  async function loadSnapshots() {
    try {
      const qs = organizationId ? `?organizationId=${encodeURIComponent(organizationId)}` : "";
      const res = await fetch(`/api/cxo-profit-funnel${qs}`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.snapshots)) setSnapshots(data.snapshots);
    } catch {
      setStatusMsg("Unable to sync CXO profit snapshots right now.");
    }
  }

  useEffect(() => {
    loadSnapshots();
  }, [organizationId]);

  async function handleSaveSnapshot(e: React.FormEvent) {
    e.preventDefault();
    if (!organizationId) {
      setStatusMsg("Select an Organization ID in the top bar first.");
      return;
    }
    const res = await fetch("/api/cxo-profit-funnel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "SAVE_SNAPSHOT",
        organizationId,
        periodLabel,
        grossRevenueInr: Number(grossRevenueInr) || 0,
        netProfitInr: Number(netProfitInr) || 0,
        ebitdaMarginPct: Number(ebitdaMarginPct) || 34.2
      })
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg("Error: " + (data?.error || "Could not save profit snapshot"));
      return;
    }
    setStatusMsg(`Saved CXO Profit Snapshot (${periodLabel}) to Supabase.`);
    await loadSnapshots();
  }

  return (
    <section className="space-y-5 rounded-xl border border-slate-800 bg-slate-900/75 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold">{selectedWorkflow || f360Label("CxoProfitTitle")}</h3>
          <p className="text-xs text-slate-600">{selectedWorkflow?.includes("Loss-Leakage") ? "Tracks fabric wastage, DHU% rework, markdown drag & marketplace penalty recovery by style code." : "Tracks end-to-end 30-day cycle from Design Code to 30-day STR across All-India zones & EBITDA."}</p>
        </div>
        <span className="rounded border border-slate-700 px-2.5 py-1 text-[11px] font-bold">{f360Label("CxoProfitBadge")}</span>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 px-3.5 py-2 text-xs text-amber-200">{statusMsg}</div>
      )}

      <form onSubmit={handleSaveSnapshot} className="grid gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4 md:grid-cols-4">
        <div>
          <label className="block text-xs font-medium text-slate-300">Period</label>
          <input value={periodLabel} onChange={(e) => setPeriodLabel(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">Gross Revenue / Net Profit (Rs.)</label>
          <div className="mt-1 flex gap-1.5">
            <input type="number" value={grossRevenueInr} onChange={(e) => setGrossRevenueInr(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
            <input type="number" value={netProfitInr} onChange={(e) => setNetProfitInr(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">EBITDA Margin %</label>
          <input type="number" step="0.1" value={ebitdaMarginPct} onChange={(e) => setEbitdaMarginPct(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div className="flex items-end">
          <button type="submit" className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500">
            + Save Snapshot to DB
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-stone-200 bg-stone-100 text-slate-700">
            <tr>
              <th className="px-3 py-2.5">Period</th>
              <th className="px-3 py-2.5">Gross Revenue</th>
              <th className="px-3 py-2.5">Net Profit</th>
              <th className="px-3 py-2.5">EBITDA %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-slate-900/50">
            {snapshots.length > 0 ? snapshots.map((s) => (
              <tr key={s.id}>
                <td className="px-3 py-2.5 font-mono font-bold">{s.period_label}</td>
                <td className="px-3 py-2.5">Rs. {Number(s.gross_revenue_inr).toLocaleString("en-IN")}</td>
                <td className="px-3 py-2.5">Rs. {Number(s.net_profit_inr).toLocaleString("en-IN")}</td>
                <td className="px-3 py-2.5 font-bold">{s.ebitda_margin_pct}%</td>
              </tr>
            )) : (
              <tr><td colSpan={4} className="px-3 py-4 text-center text-slate-600">No Supabase CXO snapshots yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}





