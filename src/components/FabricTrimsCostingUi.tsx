"use client";
import { f360Label } from "../lib/fashion360Labels";
import React, { useEffect, useState } from "react";

interface Props {
  organizationId?: string;
  selectedWorkflow?: string;
}

interface CostSheetRow {
  id: string;
  fg_code: string;
  fabric_cost_inr: number;
  trims_cost_inr: number;
  cmt_cost_inr: number;
  overhead_pct: number;
  margin_pct: number;
  computed_fob_inr: number;
}

interface NominationRow {
  id: string;
  fg_code: string;
  fabric_mill: string;
  trim_supplier: string;
  bom_spec: string;
  gate_status: string;
}

interface StoreBalanceRow {
  id: string;
  store_type: "FABRIC" | "TRIMS";
  fg_code: string;
  lot_or_bin: string;
  material_desc: string;
  unit: string;
  inward_qty: number;
  issued_qty: number;
  balance_qty: number;
}

export default function FabricTrimsCostingUi({ organizationId, selectedWorkflow }: Props) {
  const isNomination = selectedWorkflow === "Fabric & Trims Nomination";
  const isFabricStore = selectedWorkflow === "Store — Fabric Store";
  const isTrimsStore = selectedWorkflow === "Store — Trims Store";
  const isStoreLedger = isFabricStore || isTrimsStore;

  const [fgCode, setFgCode] = useState("FG-LW-2026-01");
  const [fabricCostInr, setFabricCostInr] = useState("118");
  const [trimsCostInr, setTrimsCostInr] = useState("24");
  const [cmtCostInr, setCmtCostInr] = useState("32");
  const [overheadPct, setOverheadPct] = useState("12");
  const [marginPct, setMarginPct] = useState("18");
  const [sheets, setSheets] = useState<CostSheetRow[]>([]);
  const [statusMsg, setStatusMsg] = useState("");

  const [fabricMill, setFabricMill] = useState("Tiruppur Knit Mills Pvt Ltd");
  const [trimSupplier, setTrimSupplier] = useState("YKK / Coats India Nominated");
  const [bomSpec, setBomSpec] = useState("240 GSM Supima Single Jersey • 100% Cotton");
  const [nominations, setNominations] = useState<NominationRow[]>([
    {
      id: "nom-1",
      fg_code: "FG-LW-2026-01",
      fabric_mill: "Tiruppur Knit Mills Pvt Ltd",
      trim_supplier: "YKK / Coats India Nominated",
      bom_spec: "240 GSM Supima Single Jersey • 100% Cotton",
      gate_status: "Linked to BOM"
    }
  ]);

  const [lotOrBin, setLotOrBin] = useState("LOT-SUP-240-A1");
  const [materialDesc, setMaterialDesc] = useState("240 GSM Supima Single Jersey (Classic Blue)");
  const [inwardQty, setInwardQty] = useState("420");
  const [issuedQty, setIssuedQty] = useState("145");
  const [storeRows, setStoreRows] = useState<StoreBalanceRow[]>([
    {
      id: "st-1",
      store_type: "FABRIC",
      fg_code: "FG-LW-2026-01",
      lot_or_bin: "LOT-SUP-240-A1",
      material_desc: "240 GSM Supima Single Jersey (Classic Blue)",
      unit: "kg",
      inward_qty: 420,
      issued_qty: 145,
      balance_qty: 275
    },
    {
      id: "st-2",
      store_type: "TRIMS",
      fg_code: "FG-LW-2026-01",
      lot_or_bin: "BIN-TRM-04",
      material_desc: "Woven Main Label + Care Label + 50-pc Polybag Pack",
      unit: "pcs",
      inward_qty: 1200,
      issued_qty: 350,
      balance_qty: 850
    }
  ]);

  const activeStoreType: "FABRIC" | "TRIMS" = isTrimsStore ? "TRIMS" : "FABRIC";
  const activeUnit = isTrimsStore ? "pcs" : "kg";
  const liveStoreBalance = Number(((Number(inwardQty) || 0) - (Number(issuedQty) || 0)).toFixed(2));
  const visibleStoreRows = storeRows.filter((r) => r.store_type === activeStoreType);
  const totalStoreBalance = visibleStoreRows.reduce((acc, r) => acc + r.balance_qty, 0);

  const previewFob = Number((
    ((Number(fabricCostInr) || 0) + (Number(trimsCostInr) || 0) + (Number(cmtCostInr) || 0)) *
    (1 + (Number(overheadPct) || 0) / 100) *
    (1 + (Number(marginPct) || 0) / 100)
  ).toFixed(2));

  async function loadSheets() {
    try {
      const qs = organizationId ? `?organizationId=${encodeURIComponent(organizationId)}` : "";
      const res = await fetch(`/api/fabric-trims-costing${qs}`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.sheets)) setSheets(data.sheets);
    } catch {
      setStatusMsg("Unable to sync cost sheets right now.");
    }
  }

  useEffect(() => {
    loadSheets();
  }, [organizationId]);

  useEffect(() => {
    if (isTrimsStore) {
      setLotOrBin("BIN-TRM-04");
      setMaterialDesc("Woven Main Label + Care Label + Hangtag");
      setInwardQty("1200");
      setIssuedQty("350");
    } else if (isFabricStore) {
      setLotOrBin("LOT-SUP-240-A1");
      setMaterialDesc("240 GSM Supima Single Jersey (Classic Blue)");
      setInwardQty("420");
      setIssuedQty("145");
    }
  }, [isFabricStore, isTrimsStore]);

  function handleSaveNomination(e: React.FormEvent) {
    e.preventDefault();
    setNominations((prev) => [
      {
        id: `nom-${Date.now()}`,
        fg_code: fgCode,
        fabric_mill: fabricMill,
        trim_supplier: trimSupplier,
        bom_spec: bomSpec,
        gate_status: "Linked to BOM"
      },
      ...prev
    ]);
    setStatusMsg(`Nominated ${fabricMill} & ${trimSupplier} for ${fgCode} and linked to BOM.`);
  }

  function handleSaveStoreEntry(e: React.FormEvent) {
    e.preventDefault();
    const inVal = Number(inwardQty) || 0;
    const outVal = Number(issuedQty) || 0;
    const balVal = Number((inVal - outVal).toFixed(2));
    setStoreRows((prev) => [
      {
        id: `st-${Date.now()}`,
        store_type: activeStoreType,
        fg_code: fgCode,
        lot_or_bin: lotOrBin,
        material_desc: materialDesc,
        unit: activeUnit,
        inward_qty: inVal,
        issued_qty: outVal,
        balance_qty: balVal
      },
      ...prev
    ]);
    setStatusMsg(`Updated ${isTrimsStore ? "Trims Store" : "Fabric Store"} ledger for ${lotOrBin}: Balance ${balVal} ${activeUnit}.`);
  }

  async function handleSaveSheet(e: React.FormEvent) {
    e.preventDefault();
    if (!organizationId) {
      setStatusMsg("Select an Organization ID in the top bar first.");
      return;
    }
    const res = await fetch("/api/fabric-trims-costing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "SAVE_COST_SHEET",
        organizationId,
        fgCode,
        fabricCostInr: Number(fabricCostInr) || 0,
        trimsCostInr: Number(trimsCostInr) || 0,
        cmtCostInr: Number(cmtCostInr) || 0,
        overheadPct: Number(overheadPct) || 0,
        marginPct: Number(marginPct) || 0
      })
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg("Error: " + (data?.error || "Could not save cost sheet"));
      return;
    }
    setStatusMsg(`Saved FOB Cost Sheet for ${fgCode} (Rs. ${data.sheet?.computed_fob_inr}) to Supabase.`);
    await loadSheets();
  }

  return (
    <section className="space-y-5 rounded-xl border border-slate-800 bg-slate-900/75 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold">{selectedWorkflow || "Fabric & Trims Dual-Role Library + FOB Costing Math"}</h3>
          <p className="text-xs text-slate-600">
            {isNomination
              ? "Assigns nominated fabric mills, trim suppliers, and BOM material specs prior to PO release."
              : isFabricStore
              ? "Factory fabric store inward roll receipts, GSM/lot checks, cutting issues, and live roll balance."
              : isTrimsStore
              ? "Factory trims store bin receipts, LOT/style issues, and live trim balance verification."
              : "Live Supabase-backed material costing & deterministic FOB formula engine."}
          </p>
        </div>
        <span className="rounded border border-slate-700 px-2.5 py-1 text-[11px] font-bold">
          {isNomination
            ? `BOM Gate: ${nominations.length} Nominated`
            : isStoreLedger
            ? `Total Balance Stock: ${totalStoreBalance} ${activeUnit}`
            : `Live FOB Preview: Rs. ${previewFob}`}
        </span>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 px-3.5 py-2 text-xs text-amber-200">{statusMsg}</div>
      )}

      {isStoreLedger ? (
        <>
          <form onSubmit={handleSaveStoreEntry} className="grid gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4 md:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">{f360Label("FgCode")}</label>
              <input value={fgCode} onChange={(e) => setFgCode(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">{isTrimsStore ? "Trim Bin / Lot ID" : "Fabric Roll / Dye Lot ID"}</label>
              <input value={lotOrBin} onChange={(e) => setLotOrBin(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">{isTrimsStore ? "Trim Item & BOM Spec" : "Fabric Quality / GSM / Shade"}</label>
              <input value={materialDesc} onChange={(e) => setMaterialDesc(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Inward Received ({activeUnit})</label>
              <input type="number" step="0.01" value={inwardQty} onChange={(e) => setInwardQty(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">{isTrimsStore ? `Issued to Line (${activeUnit})` : `Issued to Cutting (${activeUnit})`}</label>
              <input type="number" step="0.01" value={issuedQty} onChange={(e) => setIssuedQty(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
            </div>
            <div className="flex flex-col justify-between">
              <span className="block text-xs font-medium text-slate-700">Net Store Balance ({activeUnit})</span>
              <div className="mt-1 flex items-center justify-between rounded-lg border border-stone-300 bg-stone-100 px-3 py-2 text-xs font-bold">
                <span>{liveStoreBalance} {activeUnit}</span>
                <span className={liveStoreBalance >= 0 ? "text-emerald-700" : "text-rose-700"}>
                  {liveStoreBalance >= 0 ? "In Stock" : "Shortage"}
                </span>
              </div>
            </div>
            <div className="md:col-span-3 flex justify-end">
              <button type="submit" className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500">
                + Record Store Entry (Balance: {liveStoreBalance} {activeUnit})
              </button>
            </div>
          </form>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-stone-200 bg-stone-100 text-slate-700">
                <tr>
                  <th className="px-3 py-2.5">FG Code</th>
                  <th className="px-3 py-2.5">{isTrimsStore ? "Trim Bin / Lot" : "Roll / Dye Lot"}</th>
                  <th className="px-3 py-2.5">Material Spec</th>
                  <th className="px-3 py-2.5">Inward / Issued</th>
                  <th className="px-3 py-2.5">Balance Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-slate-900/50">
                {visibleStoreRows.map((r) => (
                  <tr key={r.id}>
                    <td className="px-3 py-2.5 font-mono font-bold">{r.fg_code}</td>
                    <td className="px-3 py-2.5 font-mono">{r.lot_or_bin}</td>
                    <td className="px-3 py-2.5">{r.material_desc}</td>
                    <td className="px-3 py-2.5">{r.inward_qty} {r.unit} in / {r.issued_qty} {r.unit} out</td>
                    <td className="px-3 py-2.5 font-bold text-emerald-700">{r.balance_qty} {r.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : isNomination ? (
        <>
          <form onSubmit={handleSaveNomination} className="grid gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">{f360Label("FgCode")}</label>
              <input value={fgCode} onChange={(e) => setFgCode(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Nominated Fabric Mill</label>
              <input value={fabricMill} onChange={(e) => setFabricMill(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Nominated Trim Supplier</label>
              <input value={trimSupplier} onChange={(e) => setTrimSupplier(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">BOM Fabric / Trim Spec</label>
              <input value={bomSpec} onChange={(e) => setBomSpec(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
            </div>
            <div className="md:col-span-2 flex justify-end">
              <button type="submit" className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500">
                + Link Nominated Supplier to BOM
              </button>
            </div>
          </form>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-stone-200 bg-stone-100 text-slate-700">
                <tr>
                  <th className="px-3 py-2.5">FG Code</th>
                  <th className="px-3 py-2.5">Nominated Fabric Mill</th>
                  <th className="px-3 py-2.5">Trim Supplier</th>
                  <th className="px-3 py-2.5">BOM Spec &amp; Gate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-slate-900/50">
                {nominations.map((n) => (
                  <tr key={n.id}>
                    <td className="px-3 py-2.5 font-mono font-bold">{n.fg_code}</td>
                    <td className="px-3 py-2.5">{n.fabric_mill}</td>
                    <td className="px-3 py-2.5">{n.trim_supplier}</td>
                    <td className="px-3 py-2.5 font-medium">{n.bom_spec} • <span className="font-bold text-emerald-700">{n.gate_status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <>
          <form onSubmit={handleSaveSheet} className="grid gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4 md:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">{f360Label("FgCode")}</label>
              <input value={fgCode} onChange={(e) => setFgCode(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Fabric / Trims / CMT (Rs./pc)</label>
              <div className="mt-1 flex gap-1.5">
                <input type="number" step="0.01" value={fabricCostInr} onChange={(e) => setFabricCostInr(e.target.value)} className="w-1/3 rounded-lg border border-slate-700 bg-slate-900 px-2 py-2 text-xs" />
                <input type="number" step="0.01" value={trimsCostInr} onChange={(e) => setTrimsCostInr(e.target.value)} className="w-1/3 rounded-lg border border-slate-700 bg-slate-900 px-2 py-2 text-xs" />
                <input type="number" step="0.01" value={cmtCostInr} onChange={(e) => setCmtCostInr(e.target.value)} className="w-1/3 rounded-lg border border-slate-700 bg-slate-900 px-2 py-2 text-xs" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Overhead % &amp; Margin %</label>
              <div className="mt-1 flex gap-1.5">
                <input type="number" step="0.1" value={overheadPct} onChange={(e) => setOverheadPct(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
                <input type="number" step="0.1" value={marginPct} onChange={(e) => setMarginPct(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
              </div>
            </div>
            <div className="md:col-span-3 flex justify-end">
              <button type="submit" className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500">
                + Save Cost Sheet (Rs. {previewFob}) to DB
              </button>
            </div>
          </form>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-stone-200 bg-stone-100 text-slate-700">
                <tr>
                  <th className="px-3 py-2.5">FG Code</th>
                  <th className="px-3 py-2.5">Fabric + Trims + CMT</th>
                  <th className="px-3 py-2.5">OH% / Margin%</th>
                  <th className="px-3 py-2.5">Computed FOB</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-slate-900/50">
                {sheets.length > 0 ? sheets.map((s) => (
                  <tr key={s.id}>
                    <td className="px-3 py-2.5 font-mono font-bold">{s.fg_code}</td>
                    <td className="px-3 py-2.5">Rs.{s.fabric_cost_inr} + Rs.{s.trims_cost_inr} + Rs.{s.cmt_cost_inr}</td>
                    <td className="px-3 py-2.5">{s.overhead_pct}% / {s.margin_pct}%</td>
                    <td className="px-3 py-2.5 font-bold">Rs. {Number(s.computed_fob_inr).toFixed(2)}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={4} className="px-3 py-4 text-center text-slate-600">No Supabase cost sheets yet. Save your first FOB cost sheet above.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
