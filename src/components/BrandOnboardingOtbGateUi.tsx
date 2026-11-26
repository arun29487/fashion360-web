"use client";
import { f360Label } from "../lib/fashion360Labels";
import React, { useEffect, useState } from "react";

interface Props {
  organizationId?: string;
  selectedWorkflow?: string;
}

interface OtbGateRow {
  id: string;
  brand_name: string;
  season_code: string;
  fg_code: string;
  otb_budget_inr: number;
  committed_inr: number;
  target_fob_inr: number;
  quoted_fob_inr: number;
  cost_status: "PENDING" | "APPROVED" | "REJECTED";
  po_gate_state: "LOCKED" | "UNLOCKED_FOR_PO";
}

export default function BrandOnboardingOtbGateUi({ organizationId, selectedWorkflow }: Props) {
  const [brandName, setBrandName] = useState("Algowear House Label");
  const [seasonCode, setSeasonCode] = useState("SS26");
  const [fgCode, setFgCode] = useState("FG-LW-2026-01");
  const [otbBudgetInr, setOtbBudgetInr] = useState("1500000");
  const [committedInr, setCommittedInr] = useState("420000");
  const [targetFobInr, setTargetFobInr] = useState("240");
  const [quotedFobInr, setQuotedFobInr] = useState("228.92");
  const [gates, setGates] = useState<OtbGateRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  async function loadLiveGates() {
    setLoading(true);
    try {
      const qs = organizationId ? `?organizationId=${encodeURIComponent(organizationId)}` : "";
      const res = await fetch(`/api/sales-otb-gate${qs}`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.gates)) {
        setGates(data.gates);
      } else if (data?.error) {
        setStatusMsg("Supabase load notice: " + data.error);
      }
    } catch (err) {
      setStatusMsg("Network error loading OTB gates.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLiveGates();
  }, [organizationId]);

  async function handleSaveGate(e: React.FormEvent) {
    e.preventDefault();
    if (!organizationId) {
      setStatusMsg("Select an Organization ID in the top bar before saving to Supabase.");
      return;
    }
    setStatusMsg("Saving to Supabase...");
    const res = await fetch("/api/sales-otb-gate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "CREATE_GATE",
        organizationId,
        brandName,
        seasonCode,
        fgCode,
        otbBudgetInr: Number(otbBudgetInr) || 0,
        committedInr: Number(committedInr) || 0,
        targetFobInr: Number(targetFobInr) || 0,
        quotedFobInr: Number(quotedFobInr) || 0
      })
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg("Error: " + (data?.error || "Failed to save"));
      return;
    }
    setStatusMsg("Saved live to Supabase (PO Gate: LOCKED until Cost Approved).");
    await loadLiveGates();
  }

  async function handleApproveToggle(id: string, approve: boolean) {
    const res = await fetch("/api/sales-otb-gate", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, approve })
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg("Error: " + (data?.error || "Approval update failed"));
      return;
    }
    setStatusMsg(approve ? "Cost APPROVED in Supabase -> PO Gate UNLOCKED." : "Cost REJECTED -> PO Gate LOCKED.");
    await loadLiveGates();
  }

  const totalOtb = gates.reduce((s, r) => s + Number(r.otb_budget_inr || 0), 0);
  const totalCommitted = gates.reduce((s, r) => s + Number(r.committed_inr || 0), 0);
  const unlockedCount = gates.filter((r) => r.po_gate_state === "UNLOCKED_FOR_PO").length;

  return (
    <section className="space-y-5 rounded-xl border border-slate-800 bg-slate-900/75 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold">{selectedWorkflow || f360Label("OtbGateTitle")}</h3>
          <p className="text-xs text-slate-600">Live Supabase-backed OTB cap enforcement &amp; PO release lock until FOB costing is approved.</p>
        </div>
        <span className="rounded border border-slate-700 px-2.5 py-1 text-[11px] font-medium">Supabase Live &middot; {loading ? "Syncing..." : `${gates.length} Records`}</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
          <div className="text-[11px] text-slate-600">{f360Label("TotalSeasonOtbCap")}</div>
          <div className="mt-1 text-lg font-bold">Rs. {totalOtb.toLocaleString("en-IN")}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
          <div className="text-[11px] text-slate-600">{f360Label("CommittedOtbSpend")}</div>
          <div className="mt-1 text-lg font-bold">Rs. {totalCommitted.toLocaleString("en-IN")}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
          <div className="text-[11px] text-slate-600">{f360Label("PoUnlockedStyles")}</div>
          <div className="mt-1 text-lg font-bold">{unlockedCount} / {gates.length} Approved</div>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 px-3.5 py-2 text-xs text-amber-200">{statusMsg}</div>
      )}

      <form onSubmit={handleSaveGate} className="grid gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4 md:grid-cols-3">
        <div>
          <label className="block text-xs font-medium text-slate-300">Brand Tenant</label>
          <input value={brandName} onChange={(e) => setBrandName(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">Season &amp; FG Code</label>
          <div className="mt-1 flex gap-1.5">
            <input value={seasonCode} onChange={(e) => setSeasonCode(e.target.value)} className="w-1/3 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
            <input value={fgCode} onChange={(e) => setFgCode(e.target.value)} className="w-2/3 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">OTB Cap / Committed (Rs.)</label>
          <div className="mt-1 flex gap-1.5">
            <input type="number" value={otbBudgetInr} onChange={(e) => setOtbBudgetInr(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
            <input type="number" value={committedInr} onChange={(e) => setCommittedInr(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">Target FOB (Rs./pc)</label>
          <input type="number" step="0.01" value={targetFobInr} onChange={(e) => setTargetFobInr(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">Quoted FOB (Rs./pc)</label>
          <input type="number" step="0.01" value={quotedFobInr} onChange={(e) => setQuotedFobInr(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div className="flex items-end">
          <button type="submit" className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500">
            + Save OTB &amp; Cost Gate to DB
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-stone-200 bg-stone-100 text-slate-700">
            <tr>
              <th className="px-3 py-2.5">Brand &amp; FG Code</th>
              <th className="px-3 py-2.5">OTB Cap vs. Committed</th>
              <th className="px-3 py-2.5">Target vs. Quoted FOB</th>
              <th className="px-3 py-2.5">Cost &amp; PO Gate</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-slate-900/50">
            {gates.length > 0 ? gates.map((g) => (
              <tr key={g.id}>
                <td className="px-3 py-2.5"><span className="font-mono font-bold">{g.fg_code}</span> &middot; {g.brand_name} ({g.season_code})</td>
                <td className="px-3 py-2.5">Rs.{Number(g.otb_budget_inr).toLocaleString("en-IN")} cap / Rs.{Number(g.committed_inr).toLocaleString("en-IN")} used</td>
                <td className="px-3 py-2.5">Target Rs.{g.target_fob_inr} vs. Quoted <strong>Rs.{g.quoted_fob_inr}</strong></td>
                <td className="px-3 py-2.5 flex flex-wrap items-center gap-1.5">
                  <span className="rounded border border-slate-700 px-2 py-0.5 text-[11px] font-bold">{g.cost_status} ({g.po_gate_state})</span>
                  <button type="button" onClick={() => handleApproveToggle(g.id, true)} className="rounded bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white">Approve</button>
                  <button type="button" onClick={() => handleApproveToggle(g.id, false)} className="rounded bg-rose-700 px-2 py-0.5 text-[11px] font-bold text-white">Lock</button>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={4} className="px-3 py-4 text-center text-slate-600">No Supabase records yet. Save your first OTB &amp; Cost Gate row above.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}


