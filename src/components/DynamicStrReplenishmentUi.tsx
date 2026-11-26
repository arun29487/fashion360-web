"use client";
import { f360Label } from "../lib/fashion360Labels";

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export type StrActionSignal =
  | 'fast_seller_replenish'
  | 'level_1_markdown_15pct'
  | 'level_2_liquidation_35pct'
  | 'hold_monitor';

export interface SkuStrRow {
  organization_id: string;
  fg_sku_id: string;
  fg_code: string;
  size_label: string | null;
  colorway_name: string | null;
  available_qty: number;
  units_sold_30d: number;
  initial_or_active_batch_qty: number;
  str_30d_pct: number;
  action_signal: StrActionSignal;
}

interface DynamicStrReplenishmentUiProps {
  organizationId: string;
  onTriggerReorder?: (sku: SkuStrRow) => Promise<void> | void;
  onTriggerMarkdown?: (sku: SkuStrRow, discountPct: number) => Promise<void> | void;
}

export default function DynamicStrReplenishmentUi({
  organizationId,
  onTriggerReorder,
  onTriggerMarkdown,
}: DynamicStrReplenishmentUiProps) {
  const [rows, setRows] = useState<SkuStrRow[]>([]);
  const [signalFilter, setSignalFilter] = useState<'all' | StrActionSignal>('all');
  const [loading, setLoading] = useState<boolean>(true);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadStrData = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const { data, error } = await supabase
        .from('vw_sku_str_replenishment')
        .select('*')
        .eq('organization_id', organizationId)
        .order('str_30d_pct', { ascending: false });

      if (error) throw new Error(error.message);
      setRows((data ?? []) as SkuStrRow[]);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to load STR replenishment telemetry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStrData();
  }, [organizationId]);

  const filteredRows =
    signalFilter === 'all' ? rows : rows.filter((r) => r.action_signal === signalFilter);

  const winnersCount = rows.filter((r) => r.action_signal === 'fast_seller_replenish').length;
  const markdown15Count = rows.filter((r) => r.action_signal === 'level_1_markdown_15pct').length;
  const liquidation35Count = rows.filter((r) => r.action_signal === 'level_2_liquidation_35pct').length;

  const handleReorderClick = async (sku: SkuStrRow) => {
    setActionBusyId(sku.fg_sku_id);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      if (onTriggerReorder) {
        await onTriggerReorder(sku);
      }
      setStatusMessage(
        `Queued 50-unit micro-batch replenishment order for ${sku.fg_code} (30d STR: ${sku.str_30d_pct}%).`
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to trigger replenishment.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleMarkdownClick = async (sku: SkuStrRow, discountPct: number) => {
    setActionBusyId(sku.fg_sku_id);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      if (onTriggerMarkdown) {
        await onTriggerMarkdown(sku, discountPct);
      }
      setStatusMessage(
        `Applied ${discountPct}% dynamic markdown rule to ${sku.fg_code} (${sku.available_qty} pcs on hand).`
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to apply markdown.');
    } finally {
      setActionBusyId(null);
    }
  };

  const getSignalBadge = (signal: StrActionSignal) => {
    switch (signal) {
      case 'fast_seller_replenish':
        return 'border-emerald-700 bg-emerald-950/70 text-emerald-700 font-semibold';
      case 'level_1_markdown_15pct':
        return 'border-amber-700 bg-amber-950/70 text-amber-700 font-semibold';
      case 'level_2_liquidation_35pct':
        return 'border-rose-700 bg-rose-950/70 text-rose-700 font-semibold';
      default:
        return 'border-slate-700 bg-slate-900 text-slate-300';
    }
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-950 p-4 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold tracking-tight">
            Dynamic STR Replenishment &amp; Markdown Engine
          </h2>
          <p className="text-xs text-slate-600">
            30-day Sell-Through Rate loop: auto-reorder winners (&ge;65% STR) &amp; markdown slow movers
          </p>
        </div>
        <button
          type="button"
          onClick={loadStrData}
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium hover:bg-slate-800"
        >
          Refresh STR Telemetry
        </button>
      </div>

      {/* Signal Filter Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <button
          type="button"
          onClick={() => setSignalFilter('all')}
          className={`rounded-lg border p-3 text-left transition ${
            signalFilter === 'all'
              ? 'border-sky-500 bg-slate-900'
              : 'border-slate-800 bg-slate-900/60 hover:bg-slate-900'
          }`}
        >
          <div className="text-[11px] text-slate-600">{f360Label("AllTrackedSkus")}</div>
          <div className="mt-1 text-lg font-bold text-white">{rows.length}</div>
        </button>

        <button
          type="button"
          onClick={() => setSignalFilter('fast_seller_replenish')}
          className={`rounded-lg border p-3 text-left transition ${
            signalFilter === 'fast_seller_replenish'
              ? 'border-emerald-500 bg-emerald-950/40'
              : 'border-slate-800 bg-slate-900/60 hover:bg-slate-900'
          }`}
        >
          <div className="text-[11px] text-emerald-700 font-semibold">Winners (&ge;65% STR)</div>
          <div className="mt-1 text-lg font-bold text-emerald-800">{winnersCount}</div>
        </button>

        <button
          type="button"
          onClick={() => setSignalFilter('level_1_markdown_15pct')}
          className={`rounded-lg border p-3 text-left transition ${
            signalFilter === 'level_1_markdown_15pct'
              ? 'border-amber-500 bg-amber-950/40'
              : 'border-slate-800 bg-slate-900/60 hover:bg-slate-900'
          }`}
        >
          <div className="text-[11px] text-amber-700 font-semibold">Level 1 Markdown (15%)</div>
          <div className="mt-1 text-lg font-bold text-amber-800">{markdown15Count}</div>
        </button>

        <button
          type="button"
          onClick={() => setSignalFilter('level_2_liquidation_35pct')}
          className={`rounded-lg border p-3 text-left transition ${
            signalFilter === 'level_2_liquidation_35pct'
              ? 'border-rose-500 bg-rose-950/40'
              : 'border-slate-800 bg-slate-900/60 hover:bg-slate-900'
          }`}
        >
          <div className="text-[11px] text-rose-700 font-semibold">Level 2 Liquidation (35%)</div>
          <div className="mt-1 text-lg font-bold text-rose-800">{liquidation35Count}</div>
        </button>
      </div>

      {(statusMessage || errorMessage) && (
        <div>
          {statusMessage && (
            <div className="rounded-lg border border-emerald-800 bg-emerald-950/50 p-2.5 text-xs text-emerald-800">
              {statusMessage}
            </div>
          )}
          {errorMessage && (
            <div className="rounded-lg border border-rose-800 bg-rose-950/50 p-2.5 text-xs text-rose-800">
              {errorMessage}
            </div>
          )}
        </div>
      )}

      {loading ? (
        <div className="py-6 text-center text-xs text-slate-600">Loading 30-day SKU STR velocity...</div>
      ) : filteredRows.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-600">
          No SKUs match the selected STR filter.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-stone-200 text-slate-700">
              <tr>
                <th className="py-2 pr-3">FG SKU</th>
                <th className="py-2 pr-3">Color / Size</th>
                <th className="py-2 pr-3 text-right">Available</th>
                <th className="py-2 pr-3 text-right">Sold (30d)</th>
                <th className="py-2 pr-3 text-right">30d STR %</th>
                <th className="py-2 pr-3">Signal</th>
                <th className="py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredRows.map((sku) => {
                const isBusy = actionBusyId === sku.fg_sku_id;
                return (
                  <tr key={sku.fg_sku_id} className="hover:bg-slate-900/40">
                    <td className="py-2 pr-3 font-medium text-white">{sku.fg_code}</td>
                    <td className="py-2 pr-3 text-slate-300">
                      {sku.colorway_name ?? 'Standard'} · {sku.size_label ?? 'Free'}
                    </td>
                    <td className="py-2 pr-3 text-right">{sku.available_qty}</td>
                    <td className="py-2 pr-3 text-right text-sky-300">{sku.units_sold_30d}</td>
                    <td className="py-2 pr-3 text-right font-bold">{sku.str_30d_pct}%</td>
                    <td className="py-2 pr-3">
                      <span
                        className={`inline-block rounded border px-2 py-0.5 text-[11px] font-medium ${getSignalBadge(
                          sku.action_signal
                        )}`}
                      >
                        {sku.action_signal}
                      </span>
                    </td>
                    <td className="py-2 text-right">
                      {sku.action_signal === 'fast_seller_replenish' ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleReorderClick(sku)}
                          className="rounded bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                        >
                          {isBusy ? 'Queuing...' : '+50 Micro-Batch PO'}
                        </button>
                      ) : sku.action_signal === 'level_1_markdown_15pct' ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleMarkdownClick(sku, 15)}
                          className="rounded bg-amber-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-amber-500 disabled:opacity-50"
                        >
                          {isBusy ? 'Applying...' : 'Apply 15% Off'}
                        </button>
                      ) : sku.action_signal === 'level_2_liquidation_35pct' ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleMarkdownClick(sku, 35)}
                          className="rounded bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
                        >
                          {isBusy ? 'Applying...' : 'Liquidate 35% Off'}
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-500">{f360Label("MonitoringLabel")}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}


