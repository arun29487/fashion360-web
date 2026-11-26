const fs = require("fs");
const path = require("path");

const target = path.join("src", "components", "factory-ops", "FactoryOperationUi.tsx");

const tsx = `"use client";
import React, { useEffect, useMemo, useState } from "react";

interface Props {
  organizationId?: string;
}

interface SubStep {
  id: string;
  label: string;
  done: boolean;
}

interface StageItem {
  id: number;
  code: string;
  title: string;
  tag: string;
  zoneId: "Z1" | "Z2" | "Z3" | "Z4";
  pass: number;
  rework: number;
  reject: number;
  subSteps: SubStep[];
}

interface ScanEntry {
  id: string;
  timestamp: string;
  barcode: string;
  operator: string;
  part: string;
  note: string;
}

const ZONES: { id: "Z1" | "Z2" | "Z3" | "Z4"; title: string; range: string }[] = [
  { id: "Z1", title: "Zone A · Pre-Bulk & Stores", range: "01–03" },
  { id: "Z2", title: "Zone B · Cutting & Embellishment", range: "04–05" },
  { id: "Z3", title: "Zone C · Sewing & Wet/QC", range: "06–08" },
  { id: "Z4", title: "Zone D · Finishing, Packing & Final Audit", range: "09–12" },
];

const INITIAL_STAGES: StageItem[] = [
  { id: 1, code: "01", title: "Pre-Production Submissions & Approvals", tag: "Submission & Approval", zoneId: "Z1", pass: 1000, rework: 0, reject: 0, subSteps: [
    { id: "s1-1", label: "Tech Pack & Graded POM Lock", done: true },
    { id: "s1-2", label: "Lab Dip & Strike-Off Sign-Off", done: true },
    { id: "s1-3", label: "PP Sample Buyer Approval", done: false },
  ]},
  { id: 2, code: "02", title: "Sampling & Pilot Run", tag: "Submission & Approval", zoneId: "Z1", pass: 999, rework: 1, reject: 1, subSteps: [
    { id: "s2-1", label: "Size-Set Sample Check", done: true },
    { id: "s2-2", label: "25-Pc Pilot Line Run", done: true },
    { id: "s2-3", label: "TOP Sample Dispatch Log", done: false },
  ]},
  { id: 3, code: "03", title: "Sourcing Store & 4-Point Gate", tag: "Submission & Approval", zoneId: "Z1", pass: 992, rework: 0, reject: 8, subSteps: [
    { id: "s3-1", label: "Fabric Roll GRN & GSM Check", done: true },
    { id: "s3-2", label: "4-Point Inspection (<=24 pts)", done: true },
    { id: "s3-3", label: "Trims Bin Count & Shade Banding", done: true },
    { id: "s3-4", label: "24h Relaxation Hold Release", done: true },
  ]},
  { id: 4, code: "04", title: "Cutting & Barcode Birth", tag: "BDL-* + FG/CHD", zoneId: "Z2", pass: 984, rework: 4, reject: 8, subSteps: [
    { id: "s4-1", label: "CAD Marker Lay & Spreading", done: true },
    { id: "s4-2", label: "Panel Numbering & Shade Match", done: true },
    { id: "s4-3", label: "Bundle QR (BDL-*) & Child Piece Tagging", done: true },
  ]},
  { id: 5, code: "05", title: "Print / Embroidery Panels", tag: "CHD-* -> CHD-*", zoneId: "Z2", pass: 978, rework: 3, reject: 6, subSteps: [
    { id: "s5-1", label: "Outward Gatepass to Print/Emb", done: true },
    { id: "s5-2", label: "Panel Return & Count Check", done: false },
  ]},
  { id: 6, code: "06", title: "Sewing Line LOT Telemetry", tag: "CHD-* SCAN = FG", zoneId: "Z3", pass: 968, rework: 7, reject: 10, subSteps: [
    { id: "s6-1", label: "20+ Machine Line Balancing & SAM Target", done: true },
    { id: "s6-2", label: "Inline 7-Pc Roving Inspection", done: true },
    { id: "s6-3", label: "Broken Needle & Bobbin Log", done: true },
    { id: "s6-4", label: "End-of-Line Output Scan", done: true },
  ]},
  { id: 7, code: "07", title: "Washing & Post-Wash QC", tag: "FG MOTHER", zoneId: "Z3", pass: 962, rework: 4, reject: 6, subSteps: [
    { id: "s7-1", label: "Wash Cycle & Softener Log", done: true },
    { id: "s7-2", label: "Post-Wash Shade & Handfeel QC", done: false },
  ]},
  { id: 8, code: "08", title: "Checking & Rework / B-Grade", tag: "FG / REWORK", zoneId: "Z3", pass: 956, rework: 5, reject: 6, subSteps: [
    { id: "s8-1", label: "Measurement & Stitch Audit", done: true },
    { id: "s8-2", label: "Rework Loop Closure", done: true },
    { id: "s8-3", label: "B-Grade Segregation Lock", done: true },
  ]},
  { id: 9, code: "09", title: "Trimming", tag: "FINISHING MOTH", zoneId: "Z4", pass: 954, rework: 1, reject: 2, subSteps: [
    { id: "s9-1", label: "Loose Thread Clipping", done: true },
    { id: "s9-2", label: "Care Label & Size Tab Check", done: false },
  ]},
  { id: 10, code: "10", title: "Ironing & Moisture Gate", tag: "FINISHING", zoneId: "Z4", pass: 952, rework: 1, reject: 2, subSteps: [
    { id: "s10-1", label: "Steam Pressing & Folding", done: true },
    { id: "s10-2", label: "Moisture <= 12% Gate", done: false },
  ]},
  { id: 11, code: "11", title: "Packing & Carton Mother QR", tag: "FG -> CTN-*", zoneId: "Z4", pass: 950, rework: 0, reject: 2, subSteps: [
    { id: "s11-1", label: "1.2mm Ferrous Metal Detector Pass", done: true },
    { id: "s11-2", label: "Polybag Barcode & Hangtag Scan", done: true },
    { id: "s11-3", label: "Carton Mother QR (CTN-*) Seal", done: false },
  ]},
  { id: 12, code: "12", title: "Pre-Final & Final Inspection", tag: "CTN-* AUDIT", zoneId: "Z4", pass: 948, rework: 0, reject: 2, subSteps: [
    { id: "s12-1", label: "Pre-Final AQL 2.5 Audit", done: true },
    { id: "s12-2", label: "Buyer QA Final Sign-Off & ASN", done: false },
  ]},
];

function hydrateStages(raw: unknown): StageItem[] {
  if (!Array.isArray(raw) || raw.length === 0) return INITIAL_STAGES;
  return INITIAL_STAGES.map((base, i) => {
    const match = (raw[i] || raw.find((r: any) => Number(r?.id ?? r?.stage_no ?? r?.stageNumber) === base.id)) as any;
    if (!match) return base;
    const passNum = Number(match.pass ?? match.pass_qty ?? match.passed ?? base.pass);
    const rwkNum = Number(match.rework ?? match.rework_qty ?? base.rework);
    const rejNum = Number(match.reject ?? match.reject_qty ?? base.reject);
    return {
      ...base,
      title: typeof match.title === "string" && match.title.trim() ? match.title : base.title,
      tag: typeof match.tag === "string" && match.tag.trim() ? match.tag : base.tag,
      pass: Number.isFinite(passNum) && passNum > 0 ? passNum : base.pass,
      rework: Number.isFinite(rwkNum) ? rwkNum : base.rework,
      reject: Number.isFinite(rejNum) ? rejNum : base.reject,
    };
  });
}

export default function FactoryOperationUi({ organizationId }: Props) {
  const [lotCode, setLotCode] = useState("LOT-TPR-2026-01");
  const [poTarget, setPoTarget] = useState(1000);
  const [stages, setStages] = useState<StageItem[]>(INITIAL_STAGES);
  const [expanded, setExpanded] = useState<number[]>([6]);
  const [barcode, setBarcode] = useState("BDL-0412-FG01");
  const [operator, setOperator] = useState("Line-02 Supervisor");
  const [part, setPart] = useState("Front & Sleeve Bundle");
  const [note, setNote] = useState("Inline roving pass • 0 broken needles");
  const [scanLogs, setScanLogs] = useState<ScanEntry[]>([
    {
      id: "init-scan",
      timestamp: "09:15 IST",
      barcode: "CTN-2026-0041",
      operator: "Packing QA-01",
      part: "Master Carton 24 pcs",
      note: "1.2mm metal detector clear • Carton QR sealed",
    },
  ]);
  const [banner, setBanner] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const qs = organizationId ? "?organizationId=" + encodeURIComponent(organizationId) : "";
        const resp = await fetch("/api/factory-operation" + qs, { cache: "no-store" });
        if (!resp.ok) return;
        const json = await resp.json();
        if (!alive) return;
        if (json?.lotCode) setLotCode(String(json.lotCode));
        if (Array.isArray(json?.stages) && json.stages.length > 0) {
          setStages(hydrateStages(json.stages));
        }
      } catch {
        // Keep seeded floor telemetry
      }
    })();
    return () => {
      alive = false;
    };
  }, [organizationId]);

  const bottleneckId = useMemo(() => {
    let topId: number | null = null;
    let topScore = 0;
    for (const st of stages) {
      const score = st.rework + st.reject * 2;
      if (score > topScore) {
        topScore = score;
        topId = st.id;
      }
    }
    return topId;
  }, [stages]);

  const finalPass = stages[stages.length - 1]?.pass ?? 0;
  const yieldRate = poTarget > 0 ? ((finalPass / poTarget) * 100).toFixed(1) : "0.0";
  const belowBuffer = finalPass < Math.round(poTarget * 0.95);

  function toggleStage(id: number) {
    setExpanded((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function focusStage(id: number) {
    setExpanded((prev) => (prev.includes(id) ? prev : [...prev, id]));
    const el = document.getElementById("zone-stage-" + id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function stepCount(id: number, key: "pass" | "rework" | "reject", diff: number) {
    setStages((prev) =>
      prev.map((st) => (st.id === id ? { ...st, [key]: Math.max(0, st[key] + diff) } : st))
    );
  }

  function toggleCheck(stageId: number, subId: string) {
    setStages((prev) =>
      prev.map((st) =>
        st.id === stageId
          ? {
              ...st,
              subSteps: st.subSteps.map((sub) =>
                sub.id === subId ? { ...sub, done: !sub.done } : sub
              ),
            }
          : st
      )
    );
  }

  async function submitScan(e: React.FormEvent) {
    e.preventDefault();
    if (!barcode.trim()) return;
    setBusy(true);
    const entry: ScanEntry = {
      id: "scan-" + Date.now(),
      timestamp: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) + " IST",
      barcode: barcode.trim(),
      operator: operator.trim() || "Line Supervisor",
      part: part.trim() || "Garment Bundle",
      note: note.trim() || "Barcode scan logged",
    };
    setScanLogs((prev) => [entry, ...prev.slice(0, 9)]);
    try {
      await fetch("/api/factory-operation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: organizationId || null,
          lotCode,
          scan: entry,
          stages,
        }),
      });
      setBanner("Logged " + entry.barcode + " (" + entry.part + ") to live floor ledger.");
    } catch {
      setBanner("Logged " + entry.barcode + " locally.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Active Production LOT
          </div>
          <input
            type="text"
            value={lotCode}
            onChange={(e) => setLotCode(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-sm font-bold text-slate-900"
          />
        </div>

        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            PO Target / Final Pass
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <input
              type="number"
              value={poTarget}
              onChange={(e) => setPoTarget(Math.max(1, Number(e.target.value)))}
              className="w-24 rounded-lg border border-slate-300 px-2 py-1 text-sm font-bold text-slate-900"
            />
            <span className="text-sm font-bold text-emerald-700">
              -&gt; {finalPass} pcs ({yieldRate}%)
            </span>
          </div>
        </div>

        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            +/- 5% PO Tolerance Watch
          </div>
          <div className="mt-2">
            {belowBuffer ? (
              <span className="rounded-md bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-800">
                ALERT: Below 95% Buffer ({finalPass}/{poTarget})
              </span>
            ) : (
              <span className="rounded-md bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                WITHIN +/-5% TOLERANCE ({yieldRate}%)
              </span>
            )}
          </div>
        </div>

        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Primary Bottleneck Stage
          </div>
          <div className="mt-2">
            {bottleneckId ? (
              <button
                type="button"
                onClick={() => focusStage(bottleneckId)}
                className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Stage {String(bottleneckId).padStart(2, "0")} · Jump to Inspect
              </button>
            ) : (
              <span className="text-xs font-semibold text-emerald-700">Zero Bottlenecks</span>
            )}
          </div>
        </div>
      </div>

      <form
        onSubmit={submitScan}
        className="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 sm:grid-cols-5"
      >
        <input
          type="text"
          value={barcode}
          onChange={(e) => setBarcode(e.target.value)}
          placeholder="ROL / BDL / CHD / FG / CTN"
          className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900"
        />
        <input
          type="text"
          value={operator}
          onChange={(e) => setOperator(e.target.value)}
          placeholder="Operator / Line"
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
        />
        <input
          type="text"
          value={part}
          onChange={(e) => setPart(e.target.value)}
          placeholder="Bundle / Part / Carton"
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
        />
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="QC / Roving Note"
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
        >
          {busy ? "Logging..." : "+ Log Live Barcode Scan"}
        </button>
      </form>

      {banner && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-900">
          {banner}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold uppercase tracking-wide text-slate-800">
            12-Stage Line Flow &amp; Bottleneck Strip (Click Any Stage to Jump)
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Normal Flow
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-600" /> Highest Rwk/Rej Bottleneck
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {stages.map((st) => {
            const isBottleneck = bottleneckId === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => focusStage(st.id)}
                className={
                  isBottleneck
                    ? "flex flex-col justify-between rounded-lg border border-rose-400 bg-rose-50 p-2.5 text-left ring-1 ring-rose-300 transition"
                    : "flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 text-left transition hover:border-emerald-500 hover:bg-emerald-50/40"
                }
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-xs font-bold text-slate-900">{st.code}</span>
                  {isBottleneck && (
                    <span className="rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      Bottleneck
                    </span>
                  )}
                </div>
                <div className="mt-1 truncate text-[11px] font-medium text-slate-700" title={st.title}>
                  {st.title}
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11px] tabular-nums">
                  <span className="font-bold text-emerald-700">{st.pass} pass</span>
                  <span className="text-slate-500">
                    {st.rework}r · {st.reject}x
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4">
        {ZONES.map((zone) => {
          const zoneStages = stages.filter((s) => s.zoneId === zone.id);
          const zoneOut = zoneStages[zoneStages.length - 1]?.pass ?? 0;
          const zoneRwk = zoneStages.reduce((sum, s) => sum + s.rework, 0);
          const zoneRej = zoneStages.reduce((sum, s) => sum + s.reject, 0);

          return (
            <div
              key={zone.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                    {zone.id}
                  </span>
                  <span className="text-xs font-bold text-slate-900">{zone.title}</span>
                  <span className="text-[11px] text-slate-500">({zone.range})</span>
                </div>
                <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                  <span className="font-bold text-emerald-700">Zone Out: {zoneOut} pcs</span>
                  <span className="text-amber-700">Rwk: {zoneRwk}</span>
                  <span className="text-rose-700">Rej: {zoneRej}</span>
                </div>
              </div>

              <div className="divide-y divide-slate-200">
                {zoneStages.map((st) => {
                  const isOpen = expanded.includes(st.id);
                  const isBottleneck = bottleneckId === st.id;
                  const doneCount = st.subSteps.filter((sub) => sub.done).length;
                  const totalCount = st.subSteps.length;
                  const pct = Math.round((doneCount / Math.max(1, totalCount)) * 100);

                  return (
                    <div
                      key={st.id}
                      id={"zone-stage-" + st.id}
                      className={isBottleneck ? "bg-rose-50/40" : "bg-white"}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                        <button
                          type="button"
                          onClick={() => toggleStage(st.id)}
                          className="flex flex-1 flex-wrap items-center gap-2.5 text-left"
                        >
                          <span className="font-mono text-xs font-bold text-slate-500">
                            {isOpen ? "[-]" : "[+]"}
                          </span>
                          <span className="text-sm font-bold text-slate-900">
                            {st.code}. {st.title}
                          </span>
                          <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-800">
                            {st.tag}
                          </span>
                          {isBottleneck && (
                            <span className="rounded bg-rose-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                              Bottleneck
                            </span>
                          )}
                        </button>

                        <div className="flex flex-wrap items-center gap-4">
                          <div className="flex min-w-[120px] items-center gap-2">
                            <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-200">
                              <div
                                className="h-full rounded-full bg-emerald-600 transition-all"
                                style={{ width: pct + "%" }}
                              />
                            </div>
                            <span className="text-[11px] font-medium text-slate-600">
                              {doneCount}/{totalCount}
                            </span>
                          </div>

                          <div className="font-mono text-xs tabular-nums text-slate-700">
                            <span className="font-bold text-emerald-700">{st.pass} pass</span>
                            {" · "}
                            <span className="text-amber-700">{st.rework} rwk</span>
                            {" · "}
                            <span className="text-rose-700">{st.reject} rej</span>
                          </div>
                        </div>
                      </div>

                      {isOpen && (
                        <div className="border-t border-slate-100 bg-slate-50/80 px-4 py-3">
                          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              {st.subSteps.map((sub) => (
                                <label
                                  key={sub.id}
                                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800"
                                >
                                  <input
                                    type="checkbox"
                                    checked={sub.done}
                                    onChange={() => toggleCheck(st.id, sub.id)}
                                    className="h-3.5 w-3.5 accent-emerald-700"
                                  />
                                  <span className={sub.done ? "line-through text-slate-400" : ""}>
                                    {sub.label}
                                  </span>
                                </label>
                              ))}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => stepCount(st.id, "pass", 1)}
                                className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                              >
                                +1 Pass
                              </button>
                              <button
                                type="button"
                                onClick={() => stepCount(st.id, "rework", 1)}
                                className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100"
                              >
                                +1 Rwk
                              </button>
                              <button
                                type="button"
                                onClick={() => stepCount(st.id, "reject", 1)}
                                className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-800 hover:bg-rose-100"
                              >
                                +1 Rej
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-700">
          Recent 5-Tier Barcode Scan Ledger
        </div>
        <div className="divide-y divide-slate-100 text-xs">
          {scanLogs.map((log) => (
            <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <div className="flex items-center gap-2">
                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono font-bold text-slate-800">
                  {log.barcode}
                </span>
                <span className="font-semibold text-slate-800">{log.part}</span>
                <span className="text-slate-500">({log.operator})</span>
              </div>
              <div className="text-slate-600">
                {log.note} · <span className="font-mono text-[11px]">{log.timestamp}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
`;

fs.writeFileSync(target, tsx, "utf8");
console.log("Successfully wrote clean Option A FactoryOperationUi.tsx");
