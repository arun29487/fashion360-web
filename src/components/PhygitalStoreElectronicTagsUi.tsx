"use client";
import { f360Label } from "../lib/fashion360Labels";
import React, { useState } from "react";

interface Props {
  organizationId?: string;
}

interface HangtagSku {
  tagId: string;
  skuCode: string;
  storeZone: string;
  mrpInr: number;
  activePriceInr: number;
  storeStock: number;
  stylingPairing: string;
  syncState: "IN_SYNC" | "PENDING_PUSH";
}

export default function PhygitalStoreElectronicTagsUi({ organizationId }: Props) {
  const [tagId, setTagId] = useState("ETAG-104");
  const [skuCode, setSkuCode] = useState("FG-LW-2026-01-L");
  const [storeZone, setStoreZone] = useState("BLR Phygital Flagship - Lounge Wall");
  const [mrpInr, setMrpInr] = useState("999");
  const [hoPriceInr, setHoPriceInr] = useState("899");
  const [storeStock, setStoreStock] = useState("28");
  const [stylingPairing, setStylingPairing] = useState("Pair with Relaxed Knit Jogger (FG-LW-2026-02)");
  const [notice, setNotice] = useState<string>("");

  const [tags, setTags] = useState<HangtagSku[]>([
    {
      tagId: "ETAG-101",
      skuCode: "FG-LW-2026-01-S",
      storeZone: "BLR Phygital Flagship - Lounge Wall",
      mrpInr: 999,
      activePriceInr: 999,
      storeStock: 14,
      stylingPairing: "Pair with Cotton Crew Sock Pack (FG-ACC-11)",
      syncState: "IN_SYNC"
    },
    {
      tagId: "ETAG-102",
      skuCode: "FG-LW-2026-01-M",
      storeZone: "BLR Phygital Flagship - Lounge Wall",
      mrpInr: 999,
      activePriceInr: 899,
      storeStock: 21,
      stylingPairing: "Pair with Relaxed Knit Jogger (FG-LW-2026-02)",
      syncState: "IN_SYNC"
    }
  ]);

  function handleAddTag(e: React.FormEvent) {
    e.preventDefault();
    const next: HangtagSku = {
      tagId: tagId.trim().toUpperCase() || "ETAG-NEW",
      skuCode: skuCode.trim().toUpperCase() || "SKU-NEW",
      storeZone: storeZone.trim() || "Phygital Store Floor",
      mrpInr: Math.max(1, Number(mrpInr) || 999),
      activePriceInr: Math.max(1, Number(hoPriceInr) || 899),
      storeStock: Math.max(0, Number(storeStock) || 0),
      stylingPairing: stylingPairing.trim() || "Complete-the-look styling suggestion",
      syncState: "PENDING_PUSH"
    };
    setTags((prev) => [next, ...prev.filter((t) => t.tagId !== next.tagId)]);
    setNotice("Added electronic hangtag " + next.tagId + " in PENDING_PUSH. Click 1-Click HO Price Push to update tag.");
  }

  function handleOneClickPushAll() {
    const targetPrice = Math.max(1, Number(hoPriceInr) || 899);
    setTags((prev) =>
      prev.map((row) => ({
        ...row,
        activePriceInr: row.syncState === "PENDING_PUSH" ? row.activePriceInr : targetPrice,
        syncState: "IN_SYNC"
      }))
    );
    setNotice("1-Click HO Price Sync completed: all per-SKU electronic MRP hangtags updated to IN_SYNC.");
  }

  function syncSingleTag(id: string) {
    const targetPrice = Math.max(1, Number(hoPriceInr) || 899);
    setTags((prev) =>
      prev.map((row) =>
        row.tagId === id
          ? { ...row, activePriceInr: row.activePriceInr === row.mrpInr ? targetPrice : row.activePriceInr, syncState: "IN_SYNC" }
          : row
      )
    );
    setNotice("Electronic hangtag " + id + " synced from Head Office.");
  }

  const pendingCount = tags.filter((t) => t.syncState === "PENDING_PUSH").length;

  return (
    <section className="space-y-5 rounded-xl border border-slate-800 bg-slate-900/75 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold">{f360Label("PhygitalTagsTitle")}</h3>
          <p className="text-xs text-slate-600">1-click Head Office price push to per-SKU e-tags, live store rack stock, and styling tablet pairings.</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={handleOneClickPushAll} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500">
            1-Click HO Price Push
          </button>
          <span className="rounded border border-slate-700 px-2.5 py-1 text-[11px] font-medium">Org: {organizationId || "Phygital Retail"}</span>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
          <div className="text-[11px] text-slate-600">{f360Label("ActiveElectronicHangtags")}</div>
          <div className="mt-1 text-lg font-bold">{tags.length} Tags ({pendingCount} Pending)</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
          <div className="text-[11px] text-slate-600">{f360Label("StoreFloorUnits")}</div>
          <div className="mt-1 text-lg font-bold">{tags.reduce((s, r) => s + r.storeStock, 0)} pcs</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
          <div className="text-[11px] text-slate-600">{f360Label("HoPushPriceBenchmark")}</div>
          <div className="mt-1 text-lg font-bold">Rs. {Number(hoPriceInr) || 899}</div>
        </div>
      </div>

      {notice && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 px-3.5 py-2.5 text-xs text-amber-200">{notice}</div>
      )}

      <form onSubmit={handleAddTag} className="grid gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4 md:grid-cols-3">
        <div>
          <label className="block text-xs font-medium text-slate-300">Electronic Tag ID</label>
          <input value={tagId} onChange={(e) => setTagId(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">SKU Barcode</label>
          <input value={skuCode} onChange={(e) => setSkuCode(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">Store Zone / Rack</label>
          <input value={storeZone} onChange={(e) => setStoreZone(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div className="flex gap-2">
          <div className="w-1/2">
            <label className="block text-xs font-medium text-slate-300">Printed MRP (Rs.)</label>
            <input type="number" value={mrpInr} onChange={(e) => setMrpInr(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
          </div>
          <div className="w-1/2">
            <label className="block text-xs font-medium text-slate-300">HO Tag Price (Rs.)</label>
            <input type="number" value={hoPriceInr} onChange={(e) => setHoPriceInr(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">Store Stock (pcs)</label>
          <input type="number" value={storeStock} onChange={(e) => setStoreStock(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">Styling Tablet Pairing</label>
          <input value={stylingPairing} onChange={(e) => setStylingPairing(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div className="md:col-span-3 flex justify-end">
          <button type="submit" className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-500">
            + Link Electronic Hangtag
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-stone-200 bg-stone-100 text-slate-700">
            <tr>
              <th className="px-3 py-2.5">Tag &amp; SKU</th>
              <th className="px-3 py-2.5">MRP vs. Tag Price</th>
              <th className="px-3 py-2.5">Store Brain &amp; Styling</th>
              <th className="px-3 py-2.5">Sync Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-slate-900/50">
            {tags.map((row) => (
              <tr key={row.tagId}>
                <td className="px-3 py-2.5 font-mono font-bold">{row.tagId} &middot; {row.skuCode}</td>
                <td className="px-3 py-2.5">MRP Rs.{row.mrpInr} &rarr; <strong>Rs.{row.activePriceInr}</strong></td>
                <td className="px-3 py-2.5">{row.storeZone} ({row.storeStock} pcs) &middot; {row.stylingPairing}</td>
                <td className="px-3 py-2.5">
                  <button type="button" onClick={() => syncSingleTag(row.tagId)} className="rounded border border-slate-700 px-2 py-0.5 text-[11px] font-bold">
                    {row.syncState}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}


