"use client";

import React from "react";

interface TrendSignalsPanelProps {
  trendTitle: string;
  trendSource: string;
  trendCategory: string;
  trends: Record<string, unknown>[];
  onTrendTitleChange: (val: string) => void;
  onTrendSourceChange: (val: string) => void;
  onTrendCategoryChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function TrendSignalsPanel({
  trendTitle,
  trendSource,
  trendCategory,
  trends,
  onTrendTitleChange,
  onTrendSourceChange,
  onTrendCategoryChange,
  onSubmit,
}: TrendSignalsPanelProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <form
        onSubmit={onSubmit}
        className="space-y-3 rounded-lg border border-slate-800 bg-slate-950 p-4 lg:col-span-5"
      >
        <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
          Log Harvested Trend Signal
        </h3>
        <div>
          <label className="block text-[11px] text-slate-600 mb-1">
            Silhouette / Print / Trend Hook
          </label>
          <input
            type="text"
            value={trendTitle}
            onChange={(e) => onTrendTitleChange(e.target.value)}
            placeholder="e.g., Acid-Wash Boxy 240 GSM Polo"
            className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
            required
          />
        </div>
        <div>
          <label className="block text-[11px] text-slate-600 mb-1">
            Source Channel
          </label>
          <input
            type="text"
            value={trendSource}
            onChange={(e) => onTrendSourceChange(e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
          />
        </div>
        <div>
          <label className="block text-[11px] text-slate-600 mb-1">
            Cluster Category
          </label>
          <input
            type="text"
            value={trendCategory}
            onChange={(e) => onTrendCategoryChange(e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-lg bg-amber-600 py-2 text-xs font-semibold text-white hover:bg-amber-500"
        >
          + Log Trend Signal
        </button>
      </form>

      <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950 p-4 lg:col-span-7">
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-300">
          Recent Trend Signals ({trends.length})
        </h3>
        {trends.length === 0 ? (
          <p className="text-xs text-slate-500">
            No trend signals logged under this organization yet.
          </p>
        ) : (
          trends.map((t, i) => (
            <div
              key={String(t.id ?? i)}
              className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 p-2.5 text-xs"
            >
              <div>
                <p className="font-semibold text-white">
                  {String(t.trend_title ?? t.title ?? "Signal")}
                </p>
                <p className="text-[11px] text-slate-600">
                  {String(t.source_platform ?? "")} &bull;{" "}
                  {String(t.category ?? "")}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}