"use client";
import React, { useEffect, useMemo, useState } from "react";

interface Props {
  organizationId?: string;
  selectedWorkflow?: string;
}

interface SubActivity {
  id: string;
  title: string;
  gateOrTarget: string;
  done: boolean;
}

interface StageItem {
  id: number;
  name: string;
  barcodeTier: string;
  gateRule: string;
  passedQty: number;
  rejectedQty: number;
  reworkQty: number;
  subActivities: SubActivity[];
}

interface ScanLogItem {
  time: string;
  code: string;
  stage: string;
  line: string;
  operator: string;
  part: string;
  note: string;
}

const INITIAL_STAGES: StageItem[] = [
  {
    id: 1,
    name: "01. Pre-Production Submissions & Approvals",
    barcodeTier: "Submission & Approval",
    gateRule: "All pre-prod submissions approved before bulk cut",
    passedQty: 1000,
    rejectedQty: 0,
    reworkQty: 0,
    subActivities: [
      { id: "1a", title: "Lab dip submission & approval (shade & fastness)", gateOrTarget: "Submitted & approved", done: true },
      { id: "1b", title: "Bulk fabric quality & trims/packaging submission & approval", gateOrTarget: "Approved sign-off", done: true },
      { id: "1c", title: "Print / embroidery artwork size submission & approval", gateOrTarget: "Size spec approved", done: true },
      { id: "1d", title: "Print & embroidery strike-off submission & brand approval", gateOrTarget: "Brand approved", done: false }
    ]
  },
  {
    id: 2,
    name: "02. Sampling & Pilot Run",
    barcodeTier: "Submission & Approval",
    gateRule: "Pilot QA & TOP approval before bulk line run",
    passedQty: 1000,
    rejectedQty: 0,
    reworkQty: 0,
    subActivities: [
      { id: "2a", title: "Proto & Fit sample submission & approval", gateOrTarget: "Fit approved", done: true },
      { id: "2b", title: "Size Set & PP sample submission & approval", gateOrTarget: "PP approved", done: true },
      { id: "2c", title: "Photoshoot sample release & handover", gateOrTarget: "Handover logged", done: true },
      { id: "2d", title: "Pilot run (with QA sign-off) & TOP sample brand approval", gateOrTarget: "Pilot QA + TOP pass", done: false }
    ]
  },
  {
    id: 3,
    name: "03. Sourcing Store & 4-Point Gate",
    barcodeTier: "Submission & Approval",
    gateRule: "4-Pt <= 24, shade/GSM/shrinkage & CWO cutting issue",
    passedQty: 992,
    rejectedQty: 8,
    reworkQty: 0,
    subActivities: [
      { id: "3a", title: "Fabric 4-point roll inspection (<= 24 penalty points)", gateOrTarget: "<= 24 pts", done: true },
      { id: "3b", title: "Shade banding (A/B/C), GSM & shrinkage % verification", gateOrTarget: "Within spec", done: true },
      { id: "3c", title: "Roll/trim barcode + bin allocation & live stock balance (Inward - Issued = Balance)", gateOrTarget: "Ledger synced", done: true },
      { id: "3d", title: "Outward fabric/trim issue to floor strictly against active Cutting Work Order (CWO)", gateOrTarget: "CWO verified", done: true }
    ]
  },
  {
    id: 4,
    name: "04. Cutting & Barcode Birth",
    barcodeTier: "BDL-* + FG/CHD",
    gateRule: "Relaxation, marker, end-bit & FG+Child barcode birth",
    passedQty: 984,
    rejectedQty: 8,
    reworkQty: 4,
    subActivities: [
      { id: "4a", title: "Fabric roll receipt scan & 24-48 hr relaxation log", gateOrTarget: "Relaxation logged", done: true },
      { id: "4b", title: "Lay / marker plan execution & end-bit / wastage reconciliation", gateOrTarget: "End-bit reconciled", done: true },
      { id: "4c", title: "Bundle QR birth (BDL-*) & FG Mother (GAR-*) + Body-Part Child (CHD-*) barcode generation", gateOrTarget: "100% QR mapped", done: true }
    ]
  },
  {
    id: 5,
    name: "05. Print / Embroidery Panels",
    barcodeTier: "CHD-* -> CHD-*",
    gateRule: "Panel issue/receipt, QC & child-to-mother re-marriage",
    passedQty: 978,
    rejectedQty: 6,
    reworkQty: 3,
    subActivities: [
      { id: "5a", title: "Body-part child panel issue scan & return receipt scan", gateOrTarget: "Zero missing scan", done: true },
      { id: "5b", title: "Post-print / embroidery panel QC (registration, handfeel & placement)", gateOrTarget: "Panel QC pass", done: true },
      { id: "5c", title: "Rejected child panel replacement & re-marriage to FG Mother barcode", gateOrTarget: "Re-married", done: false }
    ]
  },
  {
    id: 6,
    name: "06. Sewing Line LOT Telemetry",
    barcodeTier: "CHD-* SCAN = FG",
    gateRule: "Line/operator/part output, DHU%, skill & needle log",
    passedQty: 968,
    rejectedQty: 10,
    reworkQty: 7,
    subActivities: [
      { id: "6a", title: "Line-wise, operator-wise & parts-wise daily planned vs. achieved output", gateOrTarget: "Live LOT scan", done: true },
      { id: "6b", title: "Live FG Mother + Body-Part Child scan progress & SAM efficiency tracking", gateOrTarget: "SAM tracked", done: true },
      { id: "6c", title: "Inline roving QC (DHU%), operator skill matrix & machine downtime/lost minutes log", gateOrTarget: "Telemetry logged", done: true },
      { id: "6d", title: "100% broken-needle fragment recovery & verification log", gateOrTarget: "100% matched", done: true }
    ]
  },
  {
    id: 7,
    name: "07. Washing & Post-Wash QC",
    barcodeTier: "FG MOTHER",
    gateRule: "Wash issue/receipt & post-wash shade/shrinkage/feel QC",
    passedQty: 962,
    rejectedQty: 6,
    reworkQty: 4,
    subActivities: [
      { id: "7a", title: "Garment issue scan to wash & return receipt scan", gateOrTarget: "Count matched", done: true },
      { id: "7b", title: "Piece count reconciliation & post-wash shade, shrinkage % & handfeel QC", gateOrTarget: "Spec approved", done: false }
    ]
  },
  {
    id: 8,
    name: "08. Checking & Rework / B-Grade",
    barcodeTier: "FG / REWORK",
    gateRule: "100% piece check, rework loop & B-grade cage segregation",
    passedQty: 956,
    rejectedQty: 6,
    reworkQty: 5,
    subActivities: [
      { id: "8a", title: "100% piece checking scan", gateOrTarget: "Every pc scanned", done: true },
      { id: "8b", title: "Rework Out -> Rework In loop tracking", gateOrTarget: "Zero stuck rework", done: true },
      { id: "8c", title: "Segregated B-Grade / Seconds cage logging & count lock", gateOrTarget: "Locked & counted", done: true }
    ]
  },
  {
    id: 9,
    name: "09. Trimming",
    barcodeTier: "FINISHING MOTH",
    gateRule: "Clean thread/excess trim & piece count reconciliation",
    passedQty: 954,
    rejectedQty: 2,
    reworkQty: 1,
    subActivities: [
      { id: "9a", title: "Loose thread & excess yarn trimming", gateOrTarget: "Clean trim", done: true },
      { id: "9b", title: "Trimmed piece count reconciliation into finishing flow", gateOrTarget: "Count reconciled", done: false }
    ]
  },
  {
    id: 10,
    name: "10. Ironing & Moisture Gate",
    barcodeTier: "FINISHING",
    gateRule: "Steam pressing, moisture <= 9% & Finishing Mother QR",
    passedQty: 952,
    rejectedQty: 2,
    reworkQty: 1,
    subActivities: [
      { id: "10a", title: "Steam pressing / ironing execution", gateOrTarget: "Press complete", done: true },
      { id: "10b", title: "Moisture check (<= 9%) & transition to Finishing Mother barcode", gateOrTarget: "Moisture <= 9%", done: false }
    ]
  },
  {
    id: 11,
    name: "11. Packing & Carton Mother QR",
    barcodeTier: "FG -> CTN-*",
    gateRule: "Trims pull, 1.2mm metal detector & Carton Mother scan",
    passedQty: 950,
    rejectedQty: 2,
    reworkQty: 0,
    subActivities: [
      { id: "11a", title: "Packing trims pull from Trims Store against BOM", gateOrTarget: "BOM trims pulled", done: true },
      { id: "11b", title: "1.2mm metal detector check + calibration log", gateOrTarget: "Pass + cal logged", done: true },
      { id: "11c", title: "Polybag/hangtag/SKU scan & Carton Mother (CTN-*) mapping (weight & assortment verification)", gateOrTarget: "Carton verified", done: false }
    ]
  },
  {
    id: 12,
    name: "12. Pre-Final & Final Inspection",
    barcodeTier: "CTN-* AUDIT",
    gateRule: "Pre-Final & Final AQL 2.5 gate before dispatch",
    passedQty: 948,
    rejectedQty: 2,
    reworkQty: 0,
    subActivities: [
      { id: "12a", title: "Pre-Final audit sign-off", gateOrTarget: "Pre-final cleared", done: true },
      { id: "12b", title: "Final Inspection (AQL 2.5 & carton check) gating dispatch handover", gateOrTarget: "AQL 2.5 pass", done: false }
    ]
  }
];

const DEFAULT_SCANS: ScanLogItem[] = [
  {
    time: "02:10",
    code: "GAR-LW01-0041",
    stage: "06. Sewing Line LOT Telemetry",
    line: "LINE-01-TIRUPPUR",
    operator: "OP-104 (Grade A)",
    part: "CHD-SLEEVE-L/R",
    note: "Scanned FG + Child match • SAM 86%"
  }
];

export default function FactoryOperationUi({ organizationId, selectedWorkflow }: Props) {
  const [poOrderQty, setPoOrderQty] = useState<number>(1000);
  const [stages, setStages] = useState<StageItem[]>(INITIAL_STAGES);
  const [expandedStageIds, setExpandedStageIds] = useState<number[]>([1, 3, 4, 6, 11]);
  const [scanCode, setScanCode] = useState<string>("GAR-LW01-0042");
  const [scanStageId, setScanStageId] = useState<number>(6);
  const [scanLine, setScanLine] = useState<string>("LINE-01-TIRUPPUR");
  const [scanOperator, setScanOperator] = useState<string>("OP-104 (Grade A)");
  const [scanPart, setScanPart] = useState<string>("CHD-FRONT-BACK");
  const [scanNotes, setScanNotes] = useState<string>("Inline roving pass • 0 broken needles");
  const [scanLogs, setScanLogs] = useState<ScanLogItem[]>(DEFAULT_SCANS);
  const [alertStatus, setAlertStatus] = useState<string>("");
  const [syncBadge, setSyncBadge] = useState<string>("Local State");

  useEffect(() => {
    const org = organizationId?.trim();
    if (!org) return;
    let active = true;
    fetch("/api/factory-operation?organizationId=" + encodeURIComponent(org))
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data) {
          if (active) setSyncBadge("DB Sync Pending");
          return;
        }
        if (typeof data.poOrderQty === "number" && data.poOrderQty > 0) {
          setPoOrderQty(data.poOrderQty);
        }
        if (Array.isArray(data.stages) && data.stages.length === 12) {
          setStages(data.stages);
        }
        if (Array.isArray(data.scans) && data.scans.length > 0) {
          setScanLogs(
            data.scans.map((row: Record<string, string>) => ({
              time: row.scan_time || "",
              code: row.barcode || "",
              stage: row.stage_name || "",
              line: row.line_code || "",
              operator: row.operator_code || "",
              part: row.child_part || "",
              note: row.telemetry_note || ""
            }))
          );
        }
        setSyncBadge("Supabase Synced");
      })
      .catch(() => {
        if (active) setSyncBadge("Offline Fallback");
      });
    return () => {
      active = false;
    };
  }, [organizationId]);

  async function saveState(nextPo: number, nextStages: StageItem[], newScan?: ScanLogItem) {
    const org = organizationId?.trim();
    if (!org) return;
    setSyncBadge("Saving...");
    try {
      const res = await fetch("/api/factory-operation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: org,
          poOrderQty: nextPo,
          stages: nextStages,
          scan: newScan
        })
      });
      setSyncBadge(res.ok ? "Supabase Synced" : "Save Error");
    } catch {
      setSyncBadge("Save Error");
    }
  }

  const totalRejected = useMemo(() => stages.reduce((sum, s) => sum + s.rejectedQty, 0), [stages]);
  const projectedGoodQty = Math.max(0, poOrderQty - totalRejected);
  const projectedPct = poOrderQty > 0 ? Number(((projectedGoodQty / poOrderQty) * 100).toFixed(1)) : 0;
  const minToleranceQty = Math.ceil(poOrderQty * 0.95);

  const toleranceBand = useMemo(() => {
    if (projectedPct < 95.5) {
      return {
        label: "RED — Breach Risk (<95.5% vs -5% Floor)",
        badgeClass: "border-rose-600/50 bg-rose-600/15 text-rose-700 dark:text-rose-200"
      };
    }
    if (projectedPct < 97.0) {
      return {
        label: "AMBER — Early Sourcing Replenishment (<97.0%)",
        badgeClass: "border-amber-600/50 bg-amber-500/15 text-amber-800 dark:text-amber-200"
      };
    }
    return {
      label: "GREEN — Within +/-5% PO Tolerance",
      badgeClass: "border-emerald-600/50 bg-emerald-600/15 text-emerald-800 dark:text-emerald-200"
    };
  }, [projectedPct]);

  function toggleStageExpand(stageId: number) {
    setExpandedStageIds((prev) =>
      prev.includes(stageId) ? prev.filter((id) => id !== stageId) : [...prev, stageId]
    );
  }

  function handlePoQtyChange(nextVal: number) {
    const cleanQty = Math.max(1, nextVal || 1);
    setPoOrderQty(cleanQty);
    void saveState(cleanQty, stages);
  }

  function toggleSubActivity(stageId: number, subId: string) {
    const nextStages = stages.map((s) => {
      if (s.id !== stageId) return s;
      return {
        ...s,
        subActivities: s.subActivities.map((sub) => (sub.id === subId ? { ...sub, done: !sub.done } : sub))
      };
    });
    setStages(nextStages);
    void saveState(poOrderQty, nextStages);
  }

  function adjustStageCount(stageId: number, field: "reworkQty" | "rejectedQty") {
    const nextStages = stages.map((s) => {
      if (s.id !== stageId) return s;
      if (field === "rejectedQty") {
        return { ...s, rejectedQty: s.rejectedQty + 1, passedQty: Math.max(0, s.passedQty - 1) };
      }
      return { ...s, reworkQty: s.reworkQty + 1 };
    });
    setStages(nextStages);
    void saveState(poOrderQty, nextStages);
  }

  function handleRecordScan(e: React.FormEvent) {
    e.preventDefault();
    const targetStage = stages.find((s) => s.id === Number(scanStageId)) || stages[5];
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const newEntry: ScanLogItem = {
      time: timeStr,
      code: scanCode.trim() || "GAR-LW01-0042",
      stage: targetStage.name,
      line: scanLine,
      operator: scanOperator,
      part: scanPart,
      note: scanNotes
    };
    setScanLogs((prev) => [newEntry, ...prev]);
    setAlertStatus(`Live scan logged & saved for ${newEntry.code} at ${targetStage.name} (${scanLine} • ${scanPart}).`);
    void saveState(poOrderQty, stages, newEntry);
  }

  function handleTriggerSourcingAlert() {
    setAlertStatus(
      `Sourcing Replenishment Alert dispatched${organizationId ? ` [${organizationId}]` : ""}: Projected good output is ${projectedGoodQty}/${poOrderQty} (${projectedPct}%, min -5% floor ${minToleranceQty}). Total stage rejections: ${totalRejected} pcs.`
    );
  }

  return (
    <section className="space-y-5 rounded-xl border border-slate-500/25 p-5 text-xs text-inherit">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-500/25 pb-3">
        <div>
          <h3 className="text-base font-bold text-inherit">
            {selectedWorkflow || "Factory Operation — 12-Stage MES & Barcode Genealogy"}
          </h3>
          <p className="text-xs opacity-75">
            Each stage has active sub-steps, barcode tier (ROL/TRM -&gt; BDL -&gt; CHD -&gt; GAR -&gt; CTN), +/-5% PO tolerance alerts &amp; scorecards.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg border border-slate-500/30 px-2.5 py-1.5 font-mono text-[11px] font-semibold">
            {syncBadge}
          </span>
          <span className={`rounded-lg border px-3 py-1.5 text-[11px] font-bold ${toleranceBand.badgeClass}`}>
            {toleranceBand.label} ({projectedPct}%)
          </span>
        </div>
      </div>

      {alertStatus && (
        <div className="rounded-lg border border-amber-600/40 bg-amber-500/10 px-3.5 py-2 text-xs font-medium text-inherit">
          {alertStatus}
        </div>
      )}

      <div className="grid gap-3 rounded-xl border border-slate-500/25 p-4 md:grid-cols-4">
        <div>
          <label className="block text-[11px] font-medium opacity-75">Buyer PO Order Qty (pcs)</label>
          <input
            type="number"
            min={1}
            value={poOrderQty}
            onChange={(e) => handlePoQtyChange(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-slate-500/35 bg-transparent px-3 py-1.5 font-mono font-bold text-inherit"
          />
        </div>
        <div className="rounded-lg border border-slate-500/25 p-2.5">
          <span className="text-[11px] font-medium opacity-75">Projected Good Qty</span>
          <p className="mt-0.5 text-sm font-bold text-emerald-700 dark:text-emerald-300">
            {projectedGoodQty} pcs ({projectedPct}%)
          </p>
        </div>
        <div className="rounded-lg border border-slate-500/25 p-2.5">
          <span className="text-[11px] font-medium opacity-75">-5% Floor / Total Stage Rejects</span>
          <p className="mt-0.5 text-sm font-bold text-inherit">
            {minToleranceQty} pcs floor • {totalRejected} rej
          </p>
        </div>
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={handleTriggerSourcingAlert}
            className="w-full rounded-lg bg-amber-600 px-3 py-2 text-xs font-bold text-white hover:bg-amber-500"
          >
            Alert Sourcing (&lt;97% / &lt;95.5%)
          </button>
        </div>
      </div>

      <form onSubmit={handleRecordScan} className="grid gap-3 rounded-xl border border-slate-500/25 p-4 md:grid-cols-3">
        <div>
          <label className="block text-[11px] font-medium opacity-75">Barcode (ROL / BDL / CHD / GAR / CTN)</label>
          <input
            value={scanCode}
            onChange={(e) => setScanCode(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-500/35 bg-transparent px-3 py-1.5 font-mono text-inherit"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium opacity-75">Production Stage (01–12)</label>
          <select
            value={scanStageId}
            onChange={(e) => setScanStageId(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-slate-500/35 bg-transparent px-3 py-1.5 text-inherit"
          >
            {stages.map((s) => (
              <option key={s.id} value={s.id} className="bg-white text-stone-900">
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-medium opacity-75">Line / Operator / Child Part</label>
          <div className="mt-1 flex gap-1.5">
            <input
              value={scanLine}
              onChange={(e) => setScanLine(e.target.value)}
              className="w-1/3 rounded-lg border border-slate-500/35 bg-transparent px-2 py-1.5 text-inherit"
            />
            <input
              value={scanOperator}
              onChange={(e) => setScanOperator(e.target.value)}
              className="w-1/3 rounded-lg border border-slate-500/35 bg-transparent px-2 py-1.5 text-inherit"
            />
            <input
              value={scanPart}
              onChange={(e) => setScanPart(e.target.value)}
              className="w-1/3 rounded-lg border border-slate-500/35 bg-transparent px-2 py-1.5 font-mono text-inherit"
            />
          </div>
        </div>
        <div className="md:col-span-2">
          <label className="block text-[11px] font-medium opacity-75">Gate / Telemetry Note (SAM, DHU%, Needle, Moisture, Metal)</label>
          <input
            value={scanNotes}
            onChange={(e) => setScanNotes(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-500/35 bg-transparent px-3 py-1.5 text-inherit"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            className="w-full rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600"
          >
            + Log Live Barcode Scan
          </button>
        </div>
      </form>

      <div className="space-y-2.5">
        {stages.map((s) => {
          const isOpen = expandedStageIds.includes(s.id);
          const doneSubCount = s.subActivities.filter((sub) => sub.done).length;
          return (
            <div key={s.id} className="rounded-xl border border-slate-500/25">
              <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
                <button
                  type="button"
                  onClick={() => toggleStageExpand(s.id)}
                  className="flex flex-1 flex-wrap items-center gap-2.5 text-left"
                >
                  <span className="font-mono text-[11px] font-bold opacity-70">{isOpen ? "[-]" : "[+]"}</span>
                  <span className="font-bold text-inherit">{s.name}</span>
                  <span className="rounded border border-emerald-600/30 bg-emerald-600/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-800 dark:text-emerald-200">
                    {s.barcodeTier}
                  </span>
                  <span className="rounded border border-slate-500/25 px-2 py-0.5 text-[10px] font-semibold opacity-80">
                    Sub-steps: {doneSubCount}/{s.subActivities.length}
                  </span>
                </button>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] font-medium">
                    {s.passedQty} pass • {s.reworkQty} rwk • {s.rejectedQty} rej
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustStageCount(s.id, "reworkQty")}
                    className="rounded border border-amber-600/40 px-2 py-0.5 text-[10px] font-semibold text-amber-800 hover:bg-amber-500/10 dark:text-amber-200"
                  >
                    +Rwk
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustStageCount(s.id, "rejectedQty")}
                    className="rounded border border-rose-600/40 px-2 py-0.5 text-[10px] font-semibold text-rose-700 hover:bg-rose-500/10 dark:text-rose-200"
                  >
                    +Rej
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="border-t border-slate-500/20 bg-slate-500/5 px-3.5 py-2.5">
                  <p className="mb-2 text-[11px] opacity-80">Gate Summary: {s.gateRule}</p>
                  <div className="grid gap-1.5 md:grid-cols-2">
                    {s.subActivities.map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => toggleSubActivity(s.id, sub.id)}
                        className="flex items-center justify-between rounded-lg border border-slate-500/20 px-2.5 py-1.5 text-left text-[11px] hover:bg-slate-500/10"
                      >
                        <span className="font-medium text-inherit">
                          {sub.done ? "[DONE] " : "[ACTIVE] "}
                          {sub.title}
                        </span>
                        <span className="ml-2 shrink-0 font-mono text-[10px] opacity-75">{sub.gateOrTarget}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-500/25 p-4">
          <h4 className="font-bold text-inherit">Live Zero-Follow-Up LOT Scan Feed</h4>
          <ul className="mt-2.5 space-y-2">
            {scanLogs.slice(0, 5).map((item, idx) => (
              <li key={`${item.code}-${idx}`} className="rounded-lg border border-slate-500/20 p-2.5 text-[11px]">
                <div className="flex justify-between font-mono font-bold text-emerald-700 dark:text-emerald-300">
                  <span>{item.code}</span>
                  <span>{item.time}</span>
                </div>
                <p className="mt-0.5 font-semibold text-inherit">
                  {item.stage} — {item.line}
                </p>
                <p className="opacity-80">
                  {item.operator} • {item.part} • {item.note}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-slate-500/25 p-4">
          <h4 className="font-bold text-inherit">Worker &amp; Department Scorecards</h4>
          <div className="mt-2.5 space-y-2 text-[11px]">
            <div className="rounded-lg border border-slate-500/20 p-2.5">
              <p className="font-bold text-inherit">Operator Scorecard (SAM + FTT + Skill Matrix)</p>
              <p className="mt-0.5 opacity-80">
                Excludes logged downtime; tracks FTT quality %, multi-machine skill grade &amp; 100% broken-needle fragment recovery.
              </p>
            </div>
            <div className="rounded-lg border border-slate-500/20 p-2.5">
              <p className="font-bold text-inherit">Department Scorecard (Store -&gt; Inspection)</p>
              <p className="mt-0.5 opacity-80">
                Tracks store issue SLA, cutting/wash wastage %, inline DHU%, &lt;=9% moisture, 1.2mm metal audit &amp; AQL 2.5 pass rate.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}