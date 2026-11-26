"use client";
import { f360Label } from "../lib/fashion360Labels";
import React, { useEffect, useState } from "react";

interface Props {
  organizationId?: string;
  selectedWorkflow?: string;
}

interface LedgerRow {
  id: string;
  tenant_brand_name: string;
  workload_type: string;
  tokens_used: number;
  unit_rate_inr: number;
  charge_inr: number;
  billing_status: string;
}

export default function HybridSeatGpuBillingUi({ organizationId, selectedWorkflow }: Props) {
  const [tenantBrandName, setTenantBrandName] = useState("Algowear House Label");
  const [workloadType, setWorkloadType] = useState("CAD_TECHPACK_4_OPT");
  const [tokensUsed, setTokensUsed] = useState("2500");
  const [unitRateInr, setUnitRateInr] = useState("0.12");
  const [ledger, setLedger] = useState<LedgerRow[]>([]);
  const [statusMsg, setStatusMsg] = useState("");

  const previewCharge = Number(((Number(tokensUsed) || 0) * (Number(unitRateInr) || 0)).toFixed(2));

  async function loadLedger() {
    try {
      const qs = organizationId ? `?organizationId=${encodeURIComponent(organizationId)}` : "";
      const res = await fetch(`/api/hybrid-billing${qs}`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.ledger)) setLedger(data.ledger);
    } catch {
      setStatusMsg("Unable to sync GPU token billing ledger right now.");
    }
  }

  useEffect(() => {
    loadLedger();
  }, [organizationId]);

  async function handleMeterTokens(e: React.FormEvent) {
    e.preventDefault();
    if (!organizationId) {
      setStatusMsg("Select an Organization ID in the top bar first.");
      return;
    }
    const res = await fetch("/api/hybrid-billing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "METER_GPU_TOKENS",
        organizationId,
        tenantBrandName,
        workloadType,
        tokensUsed: Number(tokensUsed) || 1250,
        unitRateInr: Number(unitRateInr) || 0.12
      })
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg("Error: " + (data?.error || "Could not record GPU billing entry"));
      return;
    }
    setStatusMsg(`Recorded ${tokensUsed} GPU tokens (Rs. ${data.entry?.charge_inr}) to Supabase.`);
    await loadLedger();
  }

  const totalBilled = ledger.reduce((s, r) => s + Number(r.charge_inr || 0), 0);

  return (
    <section className="space-y-5 rounded-xl border border-slate-800 bg-slate-900/75 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold">{selectedWorkflow || f360Label("HybridSeatGpuTitle")}</h3>
          <p className="text-xs text-slate-600">Live Supabase-backed SaaS seat licensing &amp; style-option GPU credit metering.</p>
        </div>
        <span className="rounded border border-slate-700 px-2.5 py-1 text-[11px] font-bold">Total Metered: Rs. {totalBilled.toLocaleString("en-IN")}</span>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 px-3.5 py-2 text-xs text-amber-200">{statusMsg}</div>
      )}

      <form onSubmit={handleMeterTokens} className="grid gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4 md:grid-cols-4">
        <div>
          <label className="block text-xs font-medium text-slate-300">Tenant Brand</label>
          <input value={tenantBrandName} onChange={(e) => setTenantBrandName(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">AI Workload Type</label>
          <input value={workloadType} onChange={(e) => setWorkloadType(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">Tokens &amp; Rate (Rs.)</label>
          <div className="mt-1 flex gap-1.5">
            <input type="number" value={tokensUsed} onChange={(e) => setTokensUsed(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
            <input type="number" step="0.01" value={unitRateInr} onChange={(e) => setUnitRateInr(e.target.value)} className="w-1/2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs" />
          </div>
        </div>
        <div className="flex items-end">
          <button type="submit" className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500">
            + Meter Rs. {previewCharge} to DB
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-stone-200 bg-stone-100 text-slate-700">
            <tr>
              <th className="px-3 py-2.5">Tenant Brand</th>
              <th className="px-3 py-2.5">Workload</th>
              <th className="px-3 py-2.5">Tokens @ Rate</th>
              <th className="px-3 py-2.5">Charge &amp; Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-slate-900/50">
            {ledger.length > 0 ? ledger.map((l) => (
              <tr key={l.id}>
                <td className="px-3 py-2.5 font-bold">{l.tenant_brand_name}</td>
                <td className="px-3 py-2.5 font-mono">{l.workload_type}</td>
                <td className="px-3 py-2.5">{l.tokens_used} @ Rs.{l.unit_rate_inr}</td>
                <td className="px-3 py-2.5 font-bold">Rs. {Number(l.charge_inr).toFixed(2)} ({l.billing_status})</td>
              </tr>
            )) : (
              <tr><td colSpan={4} className="px-3 py-4 text-center text-slate-600">No Supabase GPU billing entries yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}


