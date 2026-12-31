"use client";

import React from "react";

interface SampleGatesPanelProps {
  sampleType: string;
  sampleStyleRef: string;
  sampleStatus: string;
  sampleComments: string;
  samples: Record<string, unknown>[];
  onSampleTypeChange: (val: string) => void;
  onSampleStyleRefChange: (val: string) => void;
  onSampleStatusChange: (val: string) => void;
  onSampleCommentsChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function SampleGatesPanel({
  sampleType,
  sampleStyleRef,
  sampleStatus,
  sampleComments,
  samples,
  onSampleTypeChange,
  onSampleStyleRefChange,
  onSampleStatusChange,
  onSampleCommentsChange,
  onSubmit,
}: SampleGatesPanelProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <form
        onSubmit={onSubmit}
        className="space-y-3 rounded-lg border border-slate-800 bg-slate-950 p-4 lg:col-span-5"
      >
        <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400">
          Approve / Log Sample Gate
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">
              Sample Gate
            </label>
            <select
              value={sampleType}
              onChange={(e) => onSampleTypeChange(e.target.value)}
              className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
            >
              <option value="FIT_SAMPLE">Fit Sample</option>
              <option value="PP_SAMPLE">Pre-Production (PP)</option>
              <option value="TOP_SAMPLE">Top of Production (TOP)</option>
              <option value="GPT_LAB">GPT / Wash Lab Test</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">
              Gate Verdict
            </label>
            <select
              value={sampleStatus}
              onChange={(e) => onSampleStatusChange(e.target.value)}
              className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
            >
              <option value="approved">Approved</option>
              <option value="approved_with_comments">
                Approved w/ Comments
              </option>
              <option value="rejected_resubmit">Rejected — Resubmit</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-[11px] text-slate-600 mb-1">
            Style Reference
          </label>
          <input
            type="text"
            value={sampleStyleRef}
            onChange={(e) => onSampleStyleRefChange(e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
            required
          />
        </div>
        <div>
          <label className="block text-[11px] text-slate-600 mb-1">
            QA / Fit Comments
          </label>
          <textarea
            rows={2}
            value={sampleComments}
            onChange={(e) => onSampleCommentsChange(e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-lg bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
        >
          + Log Sample Gate Decision
        </button>
      </form>

      <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950 p-4 lg:col-span-7">
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-300">
          Sample Gate History ({samples.length})
        </h3>
        {samples.length === 0 ? (
          <p className="text-xs text-slate-500">No sample gates logged yet.</p>
        ) : (
          samples.map((s, i) => (
            <div
              key={String(s.id ?? i)}
              className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">
                  {String(s.sample_type ?? "SAMPLE")} &bull;{" "}
                  {String(s.style_reference ?? "")}
                </span>
                <span className="rounded bg-emerald-950 px-2 py-0.5 text-[10px] text-emerald-300">
                  {String(s.status ?? "pending")}
                </span>
              </div>
              {Boolean(s.comments) && (
                <p className="mt-1 text-[11px] text-slate-600">
                  {String(s.comments)}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}