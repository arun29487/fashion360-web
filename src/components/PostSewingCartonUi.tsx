"use client";
import { f360Label } from "../lib/fashion360Labels";
import React, { useEffect, useState } from "react";

interface Props {
  organizationId?: string;
  selectedWorkflow?: string;
}

interface HangtagRow {
  id: string;
  hangtag_code: string;
  fg_code: string;
  store_code: string;
  mrp_inr: number;
  effective_price_inr: number;
  sync_state: string;
}

export default function PostSewingCartonUi({ organizationId, selectedWorkflow }: Props) {
  const [hangtagCode, setHangtagCode] = useState("ETAG-LW-01");
  const [fgCode, setFgCode] = useState("FG-LW-2026-01");
  const [storeCode, setStoreCode] = useState("STR-BLR-01");
  const [mrpInr, setMrpInr] = useState("1299");
  const [effectivePriceInr, setEffectivePriceInr] = useState("999");
  const [hangtags, setHangtags] = useState<HangtagRow[]>([]);
  const [statusMsg, setStatusMsg] = useState("");

  async function loadHangtags() {
    try {
      const qs = organizationId ? `?organizationId=${encodeURIComponent(organizationId)}` : "";
      const res = await fetch(`/api/phygital-hangtags${qs}`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.hangtags)) setHangtags(data.hangtags);
    } catch {
      setStatusMsg("Unable to load electronic hangtags right now.");
    }
  }

  useEffect(() => {
    loadHangtags();
  }, [organizationId]);

  async function handlePushTag(e: React.FormEvent) {
    e.preventDefault();
    if (!organizationId) {
      setStatusMsg("Select an Organization ID in the top bar first.");
      return;
    }
    const res = await fetch("/api/phygital-hangtags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "PUSH_HANGTAG",
        organizationId,
        hangtagCode,
        fgCode,
        storeCode,
        mrpInr: Number(mrpInr) || 1299,
        effectivePriceInr: Number(effectivePriceInr) || 999
      })
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg("Error: " + (data?.error || "Could not push electronic hangtag"));
      return;
    }
    setStatusMsg(`Synced E-Hangtag ${hangtagCode} (Rs. ${effectivePriceInr}) to Supabase.`);
    await loadHangtags();
  }

  return (
    <section className="space-y-5 rounded-xl border border-slate-800 bg-slate-900/75 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold">{selectedWorkflow || f360Label("PostSewingTitle")}</h3>
          <p className="text-xs text-slate-600">Live Supabase-backed phygital store touchpoints &amp; electronic shelf/hangtag price sync.</p>
        </div>
        <span className="rounded border border-slate-700 px-2.5 py-1 text-[11px] font-bold">{f360Label("PostSewingBadge")}</span>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 px-3.5 py-2 text-xs text-amber-200">{statusMsg}</div>
      )}

      <form onSubmit={handlePushTag} className="grid gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4 md:grid-cols-4">
        <div>
          <label className="block text-xs font-medium text-slate-300">Hangtag &amp; FG Code</label>
          <div className="mt-1 flex gap-1.5">
            <input value={hangtagCode} onChange={(e) => setHangtagCode(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
            <input value={fgCode} onChange={(e) => setFgCode(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">Store Code</label>
          <input value={storeCode} onChange={(e) => setStoreCode(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">MRP / Offer Price (Rs.)</label>
          <div className="mt-1 flex gap-1.5">
            <input type="number" value={mrpInr} onChange={(e) => setMrpInr(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
            <input type="number" value={effectivePriceInr} onChange={(e) => setEffectivePriceInr(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
          </div>
        </div>
        <div className="flex items-end">
          <button type="submit" className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500">
            + Sync E-Hangtag to DB
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-stone-200 bg-stone-100 text-slate-700">
            <tr>
              <th className="px-3 py-2.5">Hangtag &amp; FG</th>
              <th className="px-3 py-2.5">Store</th>
              <th className="px-3 py-2.5">MRP / Live Price</th>
              <th className="px-3 py-2.5">Sync State</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-slate-900/50">
            {hangtags.length > 0 ? hangtags.map((h) => (
              <tr key={h.id}>
                <td className="px-3 py-2.5 font-mono font-bold">{h.hangtag_code} &middot; {h.fg_code}</td>
                <td className="px-3 py-2.5">{h.store_code}</td>
                <td className="px-3 py-2.5">MRP Rs.{h.mrp_inr} &rarr; <strong>Rs.{h.effective_price_inr}</strong></td>
                <td className="px-3 py-2.5 font-bold">{h.sync_state}</td>
              </tr>
            )) : (
              <tr><td colSpan={4} className="px-3 py-4 text-center text-slate-600">No Supabase electronic hangtags yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}



