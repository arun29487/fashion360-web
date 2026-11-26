"use client";
import { f360Label } from "../lib/fashion360Labels";
import React, { useState } from "react";

interface Props {
  organizationId?: string;
}

interface PlmThreadEntry {
  id: string;
  codeTag: string;
  sessionTitle: string;
  roomUrl: string;
  participants: string;
  decisionNote: string;
  timestamp: string;
  approvalState: "PENDING_SIGN_OFF" | "APPROVED_LOCKED" | "REVISION_REQUESTED";
}

export default function InPlmVideoThreadVaultUi({ organizationId }: Props) {
  const [codeTag, setCodeTag] = useState("#DSN-2026-014 / #FG-LW-01");
  const [sessionTitle, setSessionTitle] = useState("PP Sample Fit & Neck Rib Tension Review");
  const [participants, setParticipants] = useState("BLR Tech Design + Tiruppur Line-01 QA");
  const [decisionNote, setDecisionNote] = useState("Approved 1x1 rib neckband recovery; proceed to bulk cutting LOT-2026-001.");
  const [filterTag, setFilterTag] = useState("");

  const [entries, setEntries] = useState<PlmThreadEntry[]>([
    {
      id: "PLM-901",
      codeTag: "#DSN-2026-014 / #FG-LW-01",
      sessionTitle: "PP Sample Fit & Neck Rib Tension Review",
      roomUrl: "https://meet.jit.si/Fashion360-DSN-2026-014-PP-Review",
      participants: "BLR Tech Design + Tiruppur Line-01 QA",
      decisionNote: "Approved 1x1 rib neckband recovery; proceed to bulk cutting LOT-2026-001.",
      timestamp: "2026-11-21 04:15 IST",
      approvalState: "APPROVED_LOCKED"
    },
    {
      id: "PLM-902",
      codeTag: "#DSN-2026-019 / #FG-SL-04",
      sessionTitle: "Lab Dip Shade & Print Placement Sign-Off",
      roomUrl: "https://meet.jit.si/Fashion360-DSN-2026-019-LabDip",
      participants: "Brand Merchandiser + Tiruppur Dye House",
      decisionNote: "Option B shade approved under D65 light box; lock bulk dye recipe.",
      timestamp: "2026-11-21 03:30 IST",
      approvalState: "PENDING_SIGN_OFF"
    }
  ]);

  function handleCreateSession(e: React.FormEvent) {
    e.preventDefault();
    const cleanSlug = (codeTag.trim() || "DSN-NEW").replace(/[^a-zA-Z0-9-]+/g, "-").replace(/^-|-$/g, "");
    const nowStr = new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC";
    const next: PlmThreadEntry = {
      id: "PLM-" + String(Date.now()).slice(-4),
      codeTag: codeTag.trim() || "#DSN-NEW",
      sessionTitle: sessionTitle.trim() || "PLM Review Call",
      roomUrl: "https://meet.jit.si/Fashion360-" + cleanSlug + "-" + String(Date.now()).slice(-3),
      participants: participants.trim() || "Design & Factory Team",
      decisionNote: decisionNote.trim() || "Logged in zero-email PLM thread vault.",
      timestamp: nowStr,
      approvalState: "PENDING_SIGN_OFF"
    };
    setEntries((prev) => [next, ...prev]);
  }

  function cycleApproval(id: string) {
    const order: Array<PlmThreadEntry["approvalState"]> = ["PENDING_SIGN_OFF", "APPROVED_LOCKED", "REVISION_REQUESTED"];
    setEntries((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const idx = order.indexOf(row.approvalState);
        return { ...row, approvalState: order[(idx + 1) % order.length] };
      })
    );
  }

  const visibleEntries = filterTag.trim()
    ? entries.filter((e) => e.codeTag.toLowerCase().includes(filterTag.trim().toLowerCase()))
    : entries;

  const lockedCount = entries.filter((e) => e.approvalState === "APPROVED_LOCKED").length;

  return (
    <section className="space-y-5 rounded-xl border border-slate-800 bg-slate-900/75 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold">{f360Label("InPlmVaultTitle")}</h3>
          <p className="text-xs text-slate-600">Launch code-bound video fit/PP rooms and lock tamper-proof #DSN-* / #FG-* approval threads without external emails.</p>
        </div>
        <span className="rounded border border-slate-700 px-2.5 py-1 text-[11px] font-medium">Org: {organizationId || "PLM Collaboration"}</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-3 f360-surface-light">
          <div className="text-[11px] text-slate-600">{f360Label("IndexedDsnFgThreads")}</div>
          <div className="mt-1 text-lg font-bold">{entries.length} Threads</div>
        </div>
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-3 f360-surface-light">
          <div className="text-[11px] text-slate-600">{f360Label("ApprovedLockedSpecs")}</div>
          <div className="mt-1 text-lg font-bold">{lockedCount} Locked</div>
        </div>
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-3 f360-surface-light">
          <div className="text-[11px] text-slate-600">{f360Label("ExternalEmailDependency")}</div>
          <div className="mt-1 text-lg font-bold">{f360Label("ZeroEmailAuditValue")}</div>
        </div>
      </div>

      <form onSubmit={handleCreateSession} className="grid gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4 md:grid-cols-3">
        <div>
          <label className="block text-xs font-medium text-slate-300">#DSN-* / #FG-* Code Tag</label>
          <input value={codeTag} onChange={(e) => setCodeTag(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">Video Review Topic</label>
          <input value={sessionTitle} onChange={(e) => setSessionTitle(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">Participants (Brand / Factory)</label>
          <input value={participants} onChange={(e) => setParticipants(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-300">Approval Decision / Revision Ledger Note</label>
          <input value={decisionNote} onChange={(e) => setDecisionNote(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
        </div>
        <div className="flex items-end">
          <button type="submit" className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500">
            + Create Video Room &amp; Log Thread
          </button>
        </div>
      </form>

      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-600">Filter by #DSN-* or #FG-* Code:</span>
        <input value={filterTag} onChange={(e) => setFilterTag(e.target.value)} placeholder="e.g. DSN-2026-014" className="w-56 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs" />
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-stone-200 bg-stone-100 text-slate-700">
            <tr>
              <th className="px-3 py-2.5">Code Tag &amp; Session</th>
              <th className="px-3 py-2.5">Audit Decision Note</th>
              <th className="px-3 py-2.5">Video Room</th>
              <th className="px-3 py-2.5">Sign-Off Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-slate-900/50">
            {visibleEntries.map((row) => (
              <tr key={row.id}>
                <td className="px-3 py-2.5"><span className="font-mono font-bold">{row.codeTag}</span> &middot; {row.sessionTitle} ({row.participants})</td>
                <td className="px-3 py-2.5">{row.decisionNote} <span className="text-slate-600">[{row.timestamp}]</span></td>
                <td className="px-3 py-2.5">
                  <a href={row.roomUrl} target="_blank" rel="noreferrer" className="rounded border border-slate-700 px-2.5 py-1 text-[11px] font-bold underline">
                    Join Video
                  </a>
                </td>
                <td className="px-3 py-2.5">
                  <button type="button" onClick={() => cycleApproval(row.id)} className="rounded border border-slate-700 px-2 py-0.5 text-[11px] font-bold">
                    {row.approvalState}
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



