"use client";
import { f360Label } from "../lib/fashion360Labels";

import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface UpstreamDesignPlmUiProps {
  organizationId: string;
  selectedWorkflow?: string;
}

type SubModule = 'trends' | 'brand_dna' | 'tech_packs';

export default function UpstreamDesignPlmUi({ organizationId, selectedWorkflow }: UpstreamDesignPlmUiProps) {
  const [subTab, setSubTab] = useState<SubModule>('tech_packs');

  useEffect(() => {
    if (!selectedWorkflow) return;
    const w = selectedWorkflow.toLowerCase();
    if (w.includes('trend') || w.includes('radar')) {
      setSubTab('trends');
    } else if (w.includes('dna') || w.includes('guardrail')) {
      setSubTab('brand_dna');
    } else {
      setSubTab('tech_packs');
    }
  }, [selectedWorkflow]);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Live records
  const [brands, setBrands] = useState<Record<string, unknown>[]>([]);
  const [techPacks, setTechPacks] = useState<Record<string, unknown>[]>([]);
  const [trends, setTrends] = useState<Record<string, unknown>[]>([]);

  // Module 05 Brand DNA form
  const [brandName, setBrandName] = useState('Algowear Studio');
  const [clusterTier, setClusterTier] = useState('Myntra & Ajio Premium');
  const [coreFabricSpec, setCoreFabricSpec] = useState('240 GSM Combed Cotton French Terry');
  const [pantonePalette, setPantonePalette] = useState('19-4052 Classic Blue, 11-0601 Bright White');

  // Module 06 Tech Pack form
  const [styleCode, setStyleCode] = useState('AW-TEE-240-01');
  const [styleName, setStyleName] = useState('Oversized Drop-Shoulder Crew Tee');
  const [garmentCategory, setGarmentCategory] = useState('Knits - Tops');
  const [targetGsm, setTargetGsm] = useState('240');
  const [targetFobInr, setTargetFobInr] = useState('285');
  const [bomNotes, setBomNotes] = useState(
    '100% Compact Cotton Single Jersey, 1x1 Rib Neckband, Woven Main Label'
  );

  // Module 04 Trend Signal form
  const [trendTitle, setTrendTitle] = useState('');
  const [trendSource, setTrendSource] = useState('Myntra Cluster Radar');
  const [trendCategory, setTrendCategory] = useState('Oversized Streetwear');

  const loadAllUpstream = useCallback(async () => {
    if (!organizationId) return;
    setLoading(true);
    setErrorMsg('');

    try {
      const [brandRes, tpRes, trendRes] = await Promise.all([
        supabase
          .from('brand_dna_profiles')
          .select('*')
          .eq('organization_id', organizationId)
          .order('created_at', { ascending: false })
          .limit(20),
        supabase
          .from('tech_packs')
          .select('*')
          .eq('organization_id', organizationId)
          .order('created_at', { ascending: false })
          .limit(25),
        supabase
          .from('trend_signals')
          .select('*')
          .eq('organization_id', organizationId)
          .order('created_at', { ascending: false })
          .limit(20),
      ]);

      if (!brandRes.error) setBrands((brandRes.data ?? []) as Record<string, unknown>[]);
      if (!tpRes.error) setTechPacks((tpRes.data ?? []) as Record<string, unknown>[]);
      if (!trendRes.error) setTrends((trendRes.data ?? []) as Record<string, unknown>[]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error loading upstream PLM records');
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    loadAllUpstream();
  }, [loadAllUpstream]);

  const handleCreateBrandDna = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');

    const payload = {
      organization_id: organizationId,
      brand_name: brandName.trim(),
      target_cluster: clusterTier,
      core_fabric_dna: coreFabricSpec.trim(),
      pantone_palette: pantonePalette.trim(),
    };

    const { error } = await supabase.from('brand_dna_profiles').insert([payload]);
    if (error) {
      setErrorMsg(`Brand DNA insert: ${error.message}`);
      return;
    }
    setStatusMsg(`Saved Brand DNA profile "${brandName}"`);
    loadAllUpstream();
  };

  const handleCreateTechPack = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');

    const payload = {
      organization_id: organizationId,
      style_code: styleCode.trim(),
      style_name: styleName.trim(),
      category: garmentCategory,
      gsm: Number(targetGsm) || 220,
      target_fob_inr: Number(targetFobInr) || 0,
      bom_summary: bomNotes.trim(),
      status: 'approved_for_sampling',
    };

    const { error } = await supabase.from('tech_packs').insert([payload]);
    if (error) {
      setErrorMsg(`Tech Pack insert: ${error.message}`);
      return;
    }
    setStatusMsg(`Created Tech Pack ${styleCode} (${styleName})`);
    loadAllUpstream();
  };

  const handleLogTrend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trendTitle.trim()) return;
    setStatusMsg('');
    setErrorMsg('');

    const { error } = await supabase.from('trend_signals').insert([
      {
        organization_id: organizationId,
        trend_title: trendTitle.trim(),
        source_platform: trendSource,
        category: trendCategory,
      },
    ]);

    if (error) {
      setErrorMsg(`Trend Signal insert: ${error.message}`);
      return;
    }
    setTrendTitle('');
    setStatusMsg('Logged Trend Signal to Supabase');
    loadAllUpstream();
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            {selectedWorkflow || 'Modules 04–06 — Trend Harvesting, Brand DNA & PLM Tech Packs'}
          </h2>
          <p className="text-xs text-slate-600">
            Upstream design intelligence, Pantone &amp; fabric DNA, and POM/BOM style tech packs
          </p>
        </div>
        <button
          type="button"
          onClick={loadAllUpstream}
          disabled={loading}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-emerald-500"
        >
          {loading ? 'Refreshing...' : 'Refresh Upstream PLM'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-3 f360-surface-light">
          <p className="text-[11px] text-slate-600">Module 04 • Harvested Trends</p>
          <p className="mt-1 text-xl font-bold text-indigo-400">{trends.length}</p>
        </div>
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-3 f360-surface-light">
          <p className="text-[11px] text-slate-600">Module 05 • Brand DNA Profiles</p>
          <p className="mt-1 text-xl font-bold text-emerald-400">{brands.length}</p>
        </div>
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-3 f360-surface-light">
          <p className="text-[11px] text-slate-600">Module 06 • Active Tech Packs</p>
          <p className="mt-1 text-xl font-bold text-amber-400">{techPacks.length}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSubTab('tech_packs')}
          className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
            subTab === 'tech_packs'
              ? 'border-emerald-500 bg-emerald-950/60 text-white'
              : 'border-stone-200 bg-stone-100 text-slate-700'
          }`}
        >
          06 • PLM Tech Packs (POM / BOM)
        </button>
        <button
          type="button"
          onClick={() => setSubTab('brand_dna')}
          className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
            subTab === 'brand_dna'
              ? 'border-emerald-500 bg-emerald-950/60 text-white'
              : 'border-stone-200 bg-stone-100 text-slate-700'
          }`}
        >
          05 • Brand DNA Studio
        </button>
        <button
          type="button"
          onClick={() => setSubTab('trends')}
          className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
            subTab === 'trends'
              ? 'border-emerald-500 bg-emerald-950/60 text-white'
              : 'border-stone-200 bg-stone-100 text-slate-700'
          }`}
        >
          04 • Trend Harvesting Signals
        </button>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-emerald-700/60 bg-emerald-950/40 p-2.5 text-xs text-emerald-300">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-lg border border-red-800/70 bg-red-950/40 p-2.5 text-xs text-red-200">
          {errorMsg}
        </div>
      )}

      {subTab === 'tech_packs' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <form
            onSubmit={handleCreateTechPack}
            className="space-y-3 rounded-lg border border-slate-800 bg-slate-950 p-4 lg:col-span-5"
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Create Style Tech Pack
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Style Code</label>
                <input
                  type="text"
                  value={styleCode}
                  onChange={(e) => setStyleCode(e.target.value)}
                  className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Category</label>
                <input
                  type="text"
                  value={garmentCategory}
                  onChange={(e) => setGarmentCategory(e.target.value)}
                  className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Style Description</label>
              <input
                type="text"
                value={styleName}
                onChange={(e) => setStyleName(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Fabric GSM</label>
                <input
                  type="number"
                  value={targetGsm}
                  onChange={(e) => setTargetGsm(e.target.value)}
                  className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Target FOB (₹)</label>
                <input
                  type="number"
                  value={targetFobInr}
                  onChange={(e) => setTargetFobInr(e.target.value)}
                  className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">BOM &amp; Trim Spec</label>
              <textarea
                rows={2}
                value={bomNotes}
                onChange={(e) => setBomNotes(e.target.value)}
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
                No tech packs logged yet. Use the form on the left to add your first style pack.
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
                          {String(tp.style_code ?? tp.code ?? 'STYLE')}
                        </td>
                        <td className="py-2 pr-3">{String(tp.style_name ?? tp.name ?? '-')}</td>
                        <td className="py-2 pr-3">{String(tp.gsm ?? '-')}</td>
                        <td className="py-2 pr-3">₹{String(tp.target_fob_inr ?? tp.fob_cost ?? '-')}</td>
                        <td className="py-2">
                          <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px]">
                            {String(tp.status ?? 'draft')}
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
      )}

      {subTab === 'brand_dna' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <form
            onSubmit={handleCreateBrandDna}
            className="space-y-3 rounded-lg border border-slate-800 bg-slate-950 p-4 lg:col-span-5"
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              Define Brand DNA Profile
            </h3>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Brand / Label Name</label>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Target Marketplace Cluster</label>
              <input
                type="text"
                value={clusterTier}
                onChange={(e) => setClusterTier(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Core Fabric &amp; GSM Signature</label>
              <input
                type="text"
                value={coreFabricSpec}
                onChange={(e) => setCoreFabricSpec(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Seasonal Pantone Palette</label>
              <input
                type="text"
                value={pantonePalette}
                onChange={(e) => setPantonePalette(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              + Save Brand DNA Profile
            </button>
          </form>

          <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950 p-4 lg:col-span-7">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-300">
              Saved Brand DNA Profiles ({brands.length})
            </h3>
            {brands.length === 0 ? (
              <p className="text-xs text-slate-500">No Brand DNA profiles saved yet.</p>
            ) : (
              brands.map((b, i) => (
                <div
                  key={String(b.id ?? i)}
                  className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">
                      {String(b.brand_name ?? b.name ?? 'Brand Profile')}
                    </span>
                    <span className="rounded bg-indigo-950 px-2 py-0.5 text-[10px] text-indigo-300">
                      {String(b.target_cluster ?? 'Omnichannel')}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-300">{String(b.core_fabric_dna ?? '')}</p>
                  <p className="mt-0.5 text-[11px] text-slate-600">{String(b.pantone_palette ?? '')}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {subTab === 'trends' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <form
            onSubmit={handleLogTrend}
            className="space-y-3 rounded-lg border border-slate-800 bg-slate-950 p-4 lg:col-span-5"
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Log Harvested Trend Signal
            </h3>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Silhouette / Print / Trend Hook</label>
              <input
                type="text"
                value={trendTitle}
                onChange={(e) => setTrendTitle(e.target.value)}
                placeholder="e.g., Acid-Wash Boxy 240 GSM Polo"
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Source Channel</label>
              <input
                type="text"
                value={trendSource}
                onChange={(e) => setTrendSource(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Cluster Category</label>
              <input
                type="text"
                value={trendCategory}
                onChange={(e) => setTrendCategory(e.target.value)}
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
              <p className="text-xs text-slate-500">No trend signals logged under this organization yet.</p>
            ) : (
              trends.map((t, i) => (
                <div
                  key={String(t.id ?? i)}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 p-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-white">{String(t.trend_title ?? t.title ?? 'Signal')}</p>
                    <p className="text-[11px] text-slate-600">
                      {String(t.source_platform ?? '')} • {String(t.category ?? '')}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

