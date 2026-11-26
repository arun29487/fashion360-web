"use client";
import { f360Label } from "../lib/fashion360Labels";
import React, { useEffect, useState } from "react";

interface Props {
  organizationId?: string;
  selectedWorkflow?: string;
}

interface ShootRow {
  id: string;
  shoot_code: string;
  fg_code: string;
  studio_location: string;
  shot_count: number;
  qc_status: string;
}

export default function PhotoshootOmnichannelCatalogUi({ organizationId, selectedWorkflow }: Props) {
  const [shootCode, setShootCode] = useState("SHT-SS26-01");
  const [fgCode, setFgCode] = useState("FG-LW-2026-01");
  const [studioLocation, setStudioLocation] = useState("Bengaluru Studio A");
  const [shotCount, setShotCount] = useState("14");
  const [shoots, setShoots] = useState<ShootRow[]>([]);
  const [statusMsg, setStatusMsg] = useState("");

  async function loadShoots() {
    try {
      const qs = organizationId ? `?organizationId=${encodeURIComponent(organizationId)}` : "";
      const res = await fetch(`/api/photoshoot-catalog${qs}`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.shoots)) setShoots(data.shoots);
    } catch {
      setStatusMsg("Unable to load shoot records right now.");
    }
  }

  useEffect(() => {
    loadShoots();
  }, [organizationId]);

  async function handleSaveShoot(e: React.FormEvent) {
    e.preventDefault();
    if (!organizationId) {
      setStatusMsg("Select an Organization ID in the top bar first.");
      return;
    }
    const res = await fetch("/api/photoshoot-catalog", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "CREATE_SHOOT",
        organizationId,
        shootCode,
        fgCode,
        studioLocation,
        shotCount: Number(shotCount) || 12
      })
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg("Error: " + (data?.error || "Could not save shoot"));
      return;
    }
    setStatusMsg(`Saved Shoot ${shootCode} to Supabase.`);
    await loadShoots();
  }

  return (
    <section className="space-y-5 rounded-xl border border-slate-800 bg-slate-900/75 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold">{selectedWorkflow || f360Label("CatalogTitle")}</h3>
          <p className="text-xs text-slate-600">Live Supabase-backed studio lookbook shoots &amp; marketplace catalog readiness.</p>
        </div>
        <span className="rounded border border-slate-700 px-2.5 py-1 text-[11px] font-bold">{f360Label("CatalogBadge")}</span>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 px-3.5 py-2 text-xs text-amber-200">{statusMsg}</div>
      )}

      <form onSubmit={handleSaveShoot} className="grid gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4 md:grid-cols-4">
        <div>
          <label className="block text-xs font-medium text-slate-300">Shoot Code</label>
          <input value={shootCode} onChange={(e) => setShootCode(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">FG Code</label>
          <input value={fgCode} onChange={(e) => setFgCode(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">Studio &amp; Shots</label>
          <div className="mt-1 flex gap-1.5">
            <input value={studioLocation} onChange={(e) => setStudioLocation(e.target.value)} className="w-2/3 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
            <input type="number" value={shotCount} onChange={(e) => setShotCount(e.target.value)} className="w-1/3 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
          </div>
        </div>
        <div className="flex items-end">
          <button type="submit" className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500">
            + Save Shoot to DB
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-stone-200 bg-stone-100 text-slate-700">
            <tr>
              <th className="px-3 py-2.5">Shoot &amp; FG</th>
              <th className="px-3 py-2.5">Studio</th>
              <th className="px-3 py-2.5">Shots</th>
              <th className="px-3 py-2.5">QC Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-slate-900/50">
            {shoots.length > 0 ? shoots.map((s) => (
              <tr key={s.id}>
                <td className="px-3 py-2.5 font-mono font-bold">{s.shoot_code} &middot; {s.fg_code}</td>
                <td className="px-3 py-2.5">{s.studio_location}</td>
                <td className="px-3 py-2.5">{s.shot_count}</td>
                <td className="px-3 py-2.5 font-bold">{s.qc_status}</td>
              </tr>
            )) : (
              <tr><td colSpan={4} className="px-3 py-4 text-center text-slate-600">No Supabase shoot logs yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}



