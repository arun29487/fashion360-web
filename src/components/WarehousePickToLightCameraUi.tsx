"use client";
import { f360Label } from "../lib/fashion360Labels";
import React, { useEffect, useState } from "react";

interface Props {
  organizationId?: string;
  selectedWorkflow?: string;
}

interface PickTaskRow {
  id: string;
  pick_order_code: string;
  bin_zone: string;
  fg_code: string;
  picked_qty: number;
  light_status: string;
}

export default function WmsScannerAndRackHeatmap({ organizationId, selectedWorkflow }: Props) {
  const [pickOrderCode, setPickOrderCode] = useState("PCK-SS26-01");
  const [binZone, setBinZone] = useState("ZONE-A-04");
  const [fgCode, setFgCode] = useState("FG-LW-2026-01");
  const [pickedQty, setPickedQty] = useState("50");
  const [cameraBayCode, setCameraBayCode] = useState("CAM-BAY-01");
  const [tasks, setTasks] = useState<PickTaskRow[]>([]);
  const [statusMsg, setStatusMsg] = useState("");

  async function loadTasks() {
    try {
      const qs = organizationId ? `?organizationId=${encodeURIComponent(organizationId)}` : "";
      const res = await fetch(`/api/wms-pick-camera${qs}`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.tasks)) setTasks(data.tasks);
    } catch {
      setStatusMsg("Unable to sync Pick-to-Light logs right now.");
    }
  }

  useEffect(() => {
    loadTasks();
  }, [organizationId]);

  async function handleLogPick(e: React.FormEvent) {
    e.preventDefault();
    if (!organizationId) {
      setStatusMsg("Select an Organization ID in the top bar first.");
      return;
    }
    const res = await fetch("/api/wms-pick-camera", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "LOG_PICK_AND_CAMERA",
        organizationId,
        pickOrderCode,
        binZone,
        fgCode,
        pickedQty: Number(pickedQty) || 50,
        cameraBayCode
      })
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg("Error: " + (data?.error || "Could not save pick log"));
      return;
    }
    setStatusMsg(`Verified Pick ${pickOrderCode} & Camera Log (${cameraBayCode}) in Supabase.`);
    await loadTasks();
  }

  return (
    <section className="space-y-5 rounded-xl border border-slate-800 bg-slate-900/75 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold">{selectedWorkflow || f360Label("PickToLightTitle")}</h3>
          <p className="text-xs text-slate-600">Live Supabase-backed Pick-to-Light bin verification &amp; CCTV bay audit trail.</p>
        </div>
        <span className="rounded border border-slate-700 px-2.5 py-1 text-[11px] font-bold">{f360Label("PickToLightBadge")}</span>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 px-3.5 py-2 text-xs text-amber-200">{statusMsg}</div>
      )}

      <form onSubmit={handleLogPick} className="grid gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4 md:grid-cols-4">
        <div>
          <label className="block text-xs font-medium text-slate-300">Pick Order &amp; Bin</label>
          <div className="mt-1 flex gap-1.5">
            <input value={pickOrderCode} onChange={(e) => setPickOrderCode(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
            <input value={binZone} onChange={(e) => setBinZone(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">FG Code &amp; Qty</label>
          <div className="mt-1 flex gap-1.5">
            <input value={fgCode} onChange={(e) => setFgCode(e.target.value)} className="w-2/3 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
            <input type="number" value={pickedQty} onChange={(e) => setPickedQty(e.target.value)} className="w-1/3 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">Camera Bay</label>
          <input value={cameraBayCode} onChange={(e) => setCameraBayCode(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div className="flex items-end">
          <button type="submit" className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500">
            + Verify Pick &amp; Camera Log
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-stone-200 bg-stone-100 text-slate-700">
            <tr>
              <th className="px-3 py-2.5">Pick Order</th>
              <th className="px-3 py-2.5">Bin / FG</th>
              <th className="px-3 py-2.5">Qty</th>
              <th className="px-3 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-slate-900/50">
            {tasks.length > 0 ? tasks.map((t) => (
              <tr key={t.id}>
                <td className="px-3 py-2.5 font-mono font-bold">{t.pick_order_code}</td>
                <td className="px-3 py-2.5">{t.bin_zone} &middot; {t.fg_code}</td>
                <td className="px-3 py-2.5">{t.picked_qty} pcs</td>
                <td className="px-3 py-2.5 font-bold">{t.light_status}</td>
              </tr>
            )) : (
              <tr><td colSpan={4} className="px-3 py-4 text-center text-slate-600">No Supabase Pick-to-Light tasks yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}



