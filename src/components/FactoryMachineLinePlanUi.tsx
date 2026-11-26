"use client";
import { f360Label } from "../lib/fashion360Labels";
import React, { useEffect, useState } from "react";

interface Props {
  organizationId?: string;
  selectedWorkflow?: string;
}

interface LinePlanRow {
  id: string;
  line_code: string;
  fg_code: string;
  machine_count: number;
  target_daily_pcs: number;
  sam_minutes: number;
  line_efficiency_pct: number;
}

export default function FactoryMachineLinePlanUi({ organizationId, selectedWorkflow }: Props) {
  const [lineCode, setLineCode] = useState("LINE-01");
  const [fgCode, setFgCode] = useState("FG-LW-2026-01");
  const [machineCount, setMachineCount] = useState("24");
  const [targetDailyPcs, setTargetDailyPcs] = useState("650");
  const [samMinutes, setSamMinutes] = useState("12.5");
  const [lineEfficiencyPct, setLineEfficiencyPct] = useState("74");
  const [plans, setPlans] = useState<LinePlanRow[]>([]);
  const [statusMsg, setStatusMsg] = useState("");

  async function loadPlans() {
    try {
      const qs = organizationId ? `?organizationId=${encodeURIComponent(organizationId)}` : "";
      const res = await fetch(`/api/factory-line-plan${qs}`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.plans)) setPlans(data.plans);
    } catch {
      setStatusMsg("Unable to sync line plans right now.");
    }
  }

  useEffect(() => {
    loadPlans();
  }, [organizationId]);

  async function handleSavePlan(e: React.FormEvent) {
    e.preventDefault();
    if (!organizationId) {
      setStatusMsg("Select an Organization ID in the top bar first.");
      return;
    }
    const res = await fetch("/api/factory-line-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "SAVE_LINE_PLAN",
        organizationId,
        lineCode,
        fgCode,
        machineCount: Math.max(20, Number(machineCount) || 24),
        targetDailyPcs: Number(targetDailyPcs) || 600,
        samMinutes: Number(samMinutes) || 12.5,
        lineEfficiencyPct: Number(lineEfficiencyPct) || 72
      })
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg("Error: " + (data?.error || "Could not save line plan"));
      return;
    }
    setStatusMsg(`Saved Line Plan ${lineCode} (${Math.max(20, Number(machineCount) || 24)} machines) to Supabase.`);
    await loadPlans();
  }

  return (
    <section className="space-y-5 rounded-xl border border-slate-800 bg-slate-900/75 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold">{selectedWorkflow || f360Label("LinePlanTitle")}</h3>
          <p className="text-xs text-slate-600">Live Supabase-backed Tiruppur sewing line allocation (minimum 20+ machines per line).</p>
        </div>
        <span className="rounded border border-slate-700 px-2.5 py-1 text-[11px] font-bold">{f360Label("LinePlanBadge")}</span>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 px-3.5 py-2 text-xs text-amber-200">{statusMsg}</div>
      )}

      <form onSubmit={handleSavePlan} className="grid gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4 md:grid-cols-3">
        <div>
          <label className="block text-xs font-medium text-slate-300">Line Code &amp; FG Code</label>
          <div className="mt-1 flex gap-1.5">
            <input value={lineCode} onChange={(e) => setLineCode(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
            <input value={fgCode} onChange={(e) => setFgCode(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">Machines (20+) &amp; Daily Target Pcs</label>
          <div className="mt-1 flex gap-1.5">
            <input type="number" min={20} value={machineCount} onChange={(e) => setMachineCount(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
            <input type="number" value={targetDailyPcs} onChange={(e) => setTargetDailyPcs(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">SAM (min) &amp; Line Eff %</label>
          <div className="mt-1 flex gap-1.5">
            <input type="number" step="0.1" value={samMinutes} onChange={(e) => setSamMinutes(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
            <input type="number" step="0.1" value={lineEfficiencyPct} onChange={(e) => setLineEfficiencyPct(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
          </div>
        </div>
        <div className="md:col-span-3 flex justify-end">
          <button type="submit" className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500">
            + Save Line Plan to DB
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-stone-200 bg-stone-100 text-slate-700">
            <tr>
              <th className="px-3 py-2.5">Line &amp; FG</th>
              <th className="px-3 py-2.5">Machines</th>
              <th className="px-3 py-2.5">Target Pcs/Day</th>
              <th className="px-3 py-2.5">SAM / Eff %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-slate-900/50">
            {plans.length > 0 ? plans.map((p) => (
              <tr key={p.id}>
                <td className="px-3 py-2.5 font-mono font-bold">{p.line_code} &middot; {p.fg_code}</td>
                <td className="px-3 py-2.5">{p.machine_count} MCH</td>
                <td className="px-3 py-2.5">{p.target_daily_pcs} pcs</td>
                <td className="px-3 py-2.5">{p.sam_minutes}m / {p.line_efficiency_pct}%</td>
              </tr>
            )) : (
              <tr><td colSpan={4} className="px-3 py-4 text-center text-slate-600">No Supabase line plans yet. Save your first 20+ machine line plan above.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}



