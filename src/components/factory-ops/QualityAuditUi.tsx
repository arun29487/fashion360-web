"use client";
import React, { useEffect, useState, useCallback } from "react";

interface Props {
  organizationId?: string;
  selectedWorkflow?: string;
}

interface QualityAuditRecord {
  id: string;
  table: string;
  gateType: string;
  refId: string;
  metric: string;
  status: string;
  notes: string;
  timestamp: string;
}

export default function QualityAuditUi({ organizationId, selectedWorkflow }: Props) {
  const [gateType, setGateType] = useState<string>("Fabric 4-Point Roll QC (<=24 pts)");
  const [lotOrRollId, setLotOrRollId] = useState<string>("LOT-SUP-240-A1 / ROLL-01");
  const [defectPointsOrDhu, setDefectPointsOrDhu] = useState<string>("14 pts (Pass <=24)");
  const [verdict, setVerdict] = useState<string>("PASS — Cleared for Next Gate");
  const [notes, setNotes] = useState<string>("Shade band A; moisture/metal/AQL check verified");
  const [lastLogged, setLastLogged] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [records, setRecords] = useState<QualityAuditRecord[]>([]);

  const loadRecords = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      const query = organizationId
        ? `?organizationId=${encodeURIComponent(organizationId)}`
        : "";
      const res = await fetch(`/api/quality-audit${query}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to load quality audit records");
      }
      setRecords(Array.isArray(data.records) ? data.records : []);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Could not load records");
    } finally {
      setIsLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  async function handleLogAudit(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg("");
    setLastLogged("");

    try {
      const res = await fetch("/api/quality-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId,
          gateType,
          lotOrRollId,
          defectPointsOrDhu,
          verdict,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to save quality gate log");
      }

      setLastLogged(
        `Saved to ${data.table}${organizationId ? ` [${organizationId}]` : ""}: ${gateType} on ${lotOrRollId} -> ${verdict} (${defectPointsOrDhu}).`
      );
      await loadRecords();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Error saving quality gate");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="space-y-4 rounded-xl border border-slate-500/25 p-5 text-xs text-inherit">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-500/25 pb-3">
        <div>
          <h3 className="text-base font-bold text-inherit">
            {selectedWorkflow || "Quality & Compliance Control Tower"}
          </h3>
          <p className="text-xs opacity-75">
            Dedicated quality &amp; audit gate module: 4-point fabric QC, inline DHU%, broken needle &amp; 1.2mm metal detector, &lt;=9% moisture, Pre-Final &amp; Final AQL 2.5.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-lg border border-emerald-600/40 bg-emerald-600/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 dark:text-emerald-200">
            Supabase Synced Quality Module
          </span>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-rose-600/40 bg-rose-600/10 px-3.5 py-2 text-xs font-medium text-rose-700 dark:text-rose-200">
          {errorMsg}
        </div>
      )}

      {lastLogged && (
        <div className="rounded-lg border border-emerald-600/40 bg-emerald-600/10 px-3.5 py-2 text-xs font-medium text-inherit">
          {lastLogged}
        </div>
      )}

      <form
        onSubmit={handleLogAudit}
        className="grid gap-3 rounded-xl border border-slate-500/25 p-4 md:grid-cols-3"
      >
        <div>
          <label className="block text-[11px] font-medium opacity-75">Quality Gate / Audit Type</label>
          <select
            value={gateType}
            onChange={(e) => setGateType(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-500/35 bg-transparent px-3 py-1.5 text-inherit"
          >
            <option value="Fabric 4-Point Roll QC (<=24 pts)" className="bg-white text-stone-900">
              Fabric 4-Point Roll QC (&lt;=24 pts)
            </option>
            <option value="Inline / Interim Roving DHU%" className="bg-white text-stone-900">
              Inline / Interim Roving DHU%
            </option>
            <option value="1.2mm Metal Detector & Broken Needle Check" className="bg-white text-stone-900">
              1.2mm Metal Detector &amp; Broken Needle Check
            </option>
            <option value="Moisture Check (<=9%) & Carton Audit" className="bg-white text-stone-900">
              Moisture Check (&lt;=9%) &amp; Carton Audit
            </option>
            <option value="Pre-Final & Final AQL 2.5 Inspection" className="bg-white text-stone-900">
              Pre-Final &amp; Final AQL 2.5 Inspection
            </option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium opacity-75">LOT / Roll / Carton ID</label>
          <input
            value={lotOrRollId}
            onChange={(e) => setLotOrRollId(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-500/35 bg-transparent px-3 py-1.5 font-mono text-inherit"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium opacity-75">Gate Verdict</label>
          <select
            value={verdict}
            onChange={(e) => setVerdict(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-500/35 bg-transparent px-3 py-1.5 text-inherit"
          >
            <option value="PASS — Cleared for Next Gate" className="bg-white text-stone-900">
              PASS — Cleared for Next Gate
            </option>
            <option value="HOLD — Rework / B-Grade Cage" className="bg-white text-stone-900">
              HOLD — Rework / B-Grade Cage
            </option>
            <option value="REJECT — Block Dispatch / Re-Inspect" className="bg-white text-stone-900">
              REJECT — Block Dispatch / Re-Inspect
            </option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium opacity-75">Points / DHU% / Reading</label>
          <input
            value={defectPointsOrDhu}
            onChange={(e) => setDefectPointsOrDhu(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-500/35 bg-transparent px-3 py-1.5 text-inherit"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-[11px] font-medium opacity-75">
            Inspector Remarks &amp; Corrective Action
          </label>
          <div className="mt-1 flex gap-2">
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="flex-1 rounded-lg border border-slate-500/35 bg-transparent px-3 py-1.5 text-inherit"
            />
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-emerald-700 px-4 py-1.5 font-bold text-white hover:bg-emerald-600 disabled:opacity-50"
            >
              {isSaving ? "Saving..." : "+ Log Gate"}
            </button>
          </div>
        </div>
      </form>

      <div className="rounded-xl border border-slate-500/25 p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-semibold text-inherit">
            Recent Quality Gate Logs ({records.length})
          </span>
          <button
            type="button"
            onClick={loadRecords}
            disabled={isLoading}
            className="rounded border border-slate-500/35 px-2.5 py-1 text-[11px] hover:bg-slate-500/10"
          >
            {isLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {records.length === 0 ? (
          <p className="text-[11px] opacity-70">
            {isLoading
              ? "Loading saved quality logs from Supabase..."
              : "No quality logs recorded yet. Log a gate above to store it in Supabase."}
          </p>
        ) : (
          <div className="space-y-2">
            {records.slice(0, 8).map((rec) => (
              <div
                key={`${rec.table}-${rec.id}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-500/20 px-3 py-2 text-[11px]"
              >
                <div>
                  <span className="font-semibold">{rec.gateType}</span>
                  <span className="mx-2 opacity-50">•</span>
                  <span className="font-mono">{rec.refId}</span>
                  <span className="mx-2 opacity-50">•</span>
                  <span>{rec.metric}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-slate-500/15 px-2 py-0.5 font-mono uppercase">
                    {rec.status}
                  </span>
                  <span className="opacity-60">{rec.table}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
