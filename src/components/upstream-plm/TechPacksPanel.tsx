"use client";

import React from "react";

interface TechPacksPanelProps {
  styleCode: string;
  styleName: string;
  garmentCategory: string;
  targetGsm: string;
  targetFobInr: string;
  bomNotes: string;
  techPacks: Record<string, unknown>[];
  onStyleCodeChange: (val: string) => void;
  onStyleNameChange: (val: string) => void;
  onGarmentCategoryChange: (val: string) => void;
  onTargetGsmChange: (val: string) => void;
  onTargetFobInrChange: (val: string) => void;
  onBomNotesChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function TechPacksPanel({
  styleCode,
  styleName,
  garmentCategory,
  targetGsm,
  targetFobInr,
  bomNotes,
  techPacks,
  onStyleCodeChange,
  onStyleNameChange,
  onGarmentCategoryChange,
  onTargetGsmChange,
  onTargetFobInrChange,
  onBomNotesChange,
  onSubmit,
}: TechPacksPanelProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <form
        onSubmit={onSubmit}
        className="space-y-3 rounded-lg border border-slate-800 bg-slate-950 p-4 lg:col-span-5"
      >
        <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
          Create Style Tech Pack
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">
              Style Code
            </label>
            <input
              type="text"
              value={styleCode}
              onChange={(e) => onStyleCodeChange(e.target.value)}
              className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              required
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">
              Category
            </label>
            <input
              type="text"
              value={garmentCategory}
              onChange={(e) => onGarmentCategoryChange(e.target.value)}
              className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
            />
          </div>
        </div>
        <div>
          <label className="block text-[11px] text-slate-600 mb-1">
            Style Description
          </label>
          <input
            type="text"
            value={styleName}
            onChange={(e) => onStyleNameChange(e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">
              Fabric GSM
            </label>
            <input
              type="number"
              value={targetGsm}
              onChange={(e) => onTargetGsmChange(e.target.value)}
              className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">
              Target FOB (₹)
            </label>
            <input
              type="number"
              value={targetFobInr}
              onChange={(e) => onTargetFobInrChange(e.target.value)}
              className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
            />
          </div>
        </div>
        <div>
          <label className="block text-[11px] text-slate-600 mb-1">
            BOM &amp; Trim Spec
          </label>
          <textarea
            rows={2}
            value={bomNotes}
            onChange={(e) => onBomNotesChange(e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-lg bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
        >
          + Save Tech Pack to Supabase
        </button>
      </form>

      <div className="rounded-lg border border-slate-800 bg-slate-950 p-4 lg:col-span-7">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-300">
          Tech Pack Registry ({techPacks.length})
        </h3>
        {techPacks.length === 0 ? (
          <p className="text-xs text-slate-500">
            No tech packs logged yet. Use the form on the left to add your first
            style pack.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-600">
                <tr>
                  <th className="py-2 pr-3">Style Code</th>
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">GSM</th>
                  <th className="py-2 pr-3">FOB ₹</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-200">
                {techPacks.map((tp, i) => (
                  <tr key={String(tp.id ?? i)}>
                    <td className="py-2 pr-3 font-mono text-emerald-300">
                      {String(tp.style_code ?? tp.code ?? "STYLE")}
                    </td>
                    <td className="py-2 pr-3">
                      {String(tp.style_name ?? tp.name ?? "-")}
                    </td>
                    <td className="py-2 pr-3">{String(tp.gsm ?? "-")}</td>
                    <td className="py-2 pr-3">
                      ₹{String(tp.target_fob_inr ?? tp.fob_cost ?? "-")}
                    </td>
                    <td className="py-2">
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px]">
                        {String(tp.status ?? "draft")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}