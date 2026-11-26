"use client";
import { f360Label } from "../lib/fashion360Labels";

import React, { useMemo, useState } from 'react';

export interface TrendRow {
  id?: string | number;
  trend_library_id?: number;
  brand_name?: string;
  gender?: string;
  trend_title?: string;
  title?: string;
  category?: string;
  source_platform?: string;
  growth_score?: string | number;
  image_url?: string;
  source_page_url?: string;
  summary?: string;
}

interface VerifiedTrendsPanelProps {
  trends: TrendRow[];
  statusText: string;
  genderFilter: 'All' | 'Women' | 'Men' | 'Unisex';
  onGenderChange: (g: 'All' | 'Women' | 'Men' | 'Unisex') => void;
  onRefresh: () => void;
  onPinItem: (item: TrendRow) => void | Promise<void>;
  onOpenMoodboard: () => void;
  pinnedCount: number;
  activeBoardTitle?: string;
}

const DEFAULT_CLUSTERS = [
  'All Clusters',
  'Loungewear & Sleepwear',
  'Activewear & Athleisure',
  'Tops & Knitwear',
  'Outerwear',
  'Classic Casualwear',
  'Innerwear & Basics',
  'Bottoms & Denim',
];

function extractClusterLabel(item: TrendRow): string {
  const parts = String(item.source_platform || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length >= 2 && !/^(GBP|USD|EUR|INR|KRW|JPY|AUD|CAD|SGD|AED|Price)/i.test(parts[1])) {
    return parts[1];
  }
  return String(item.category || 'General Apparel').trim();
}

function extractPriceBadge(item: TrendRow): string {
  const parts = String(item.source_platform || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  const pricePart = parts.find((p) => /(INR|GBP|USD|EUR|KRW|JPY|AUD|CAD|SGD|AED|Price|\$|£|€|₹)/i.test(p));
  return pricePart || 'Price on Store';
}

export default function VerifiedTrendsPanel({
  trends,
  statusText,
  genderFilter,
  onGenderChange,
  onRefresh,
  onPinItem,
  onOpenMoodboard,
  pinnedCount,
  activeBoardTitle,
}: VerifiedTrendsPanelProps) {
  const [imageStage, setImageStage] = useState<Record<string, 'direct' | 'proxy' | 'broken'>>({});
  const [zoomedItem, setZoomedItem] = useState<TrendRow | null>(null);
  const [selectedCluster, setSelectedCluster] = useState<string>('All Clusters');
  const [pinningKey, setPinningKey] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string>('');

  const clusterOptions = useMemo(() => {
    const set = new Set<string>(DEFAULT_CLUSTERS);
    for (const t of trends) {
      const c = extractClusterLabel(t);
      if (c) set.add(c);
    }
    return Array.from(set);
  }, [trends]);

  const visibleTrends = useMemo(() => {
    if (selectedCluster === 'All Clusters') return trends;
    const q = selectedCluster.toLowerCase();
    return trends.filter((t) => {
      const c = extractClusterLabel(t).toLowerCase();
      const cat = String(t.category || '').toLowerCase();
      const plat = String(t.source_platform || '').toLowerCase();
      return c.includes(q) || cat.includes(q) || plat.includes(q);
    });
  }, [trends, selectedCluster]);

  const getImgSrc = (url: string, key: string) => {
    const stage = imageStage[key] || 'direct';
    if (stage === 'proxy') {
      return `/api/image-proxy?url=${encodeURIComponent(url)}`;
    }
    return url;
  };

  const handleImgError = (key: string) => {
    const current = imageStage[key] || 'direct';
    if (current === 'direct') {
      setImageStage((prev) => ({ ...prev, [key]: 'proxy' }));
    } else {
      setImageStage((prev) => ({ ...prev, [key]: 'broken' }));
    }
  };

  const triggerPin = async (item: TrendRow, key: string) => {
    setPinningKey(key);
    setFeedbackMsg('');
    try {
      await onPinItem(item);
      setFeedbackMsg(`Pinned "${item.trend_title || item.title || 'Garment'}" to moodboard.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to pin item';
      setFeedbackMsg(`Pin failed: ${msg}`);
    } finally {
      setPinningKey(null);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-800/80 bg-[#0D1326] p-5 space-y-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <h2 className="text-sm font-bold tracking-tight text-slate-900">
              Verified Live Trend Runway
            </h2>
          </div>
          <p className="text-xs text-slate-600 mt-0.5">
            {statusText} &bull; Showing {visibleTrends.length} items
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-slate-700/80 bg-[#070B19] p-0.5">
            {(['All', 'Women', 'Men', 'Unisex'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => onGenderChange(g)}
                className={`px-3 py-1 rounded-full text-xs transition cursor-pointer ${
                  genderFilter === g
                    ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter by Garment Cluster"
            value={selectedCluster}
            onChange={(e) => setSelectedCluster(e.target.value)}
            className="rounded-full border border-slate-700/80 bg-[#070B19] px-3.5 py-1.5 text-xs font-medium text-white focus:border-indigo-500 focus:outline-none cursor-pointer"
          >
            {clusterOptions.map((cluster) => (
              <option key={cluster} value={cluster}>
                {cluster}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onOpenMoodboard}
            className="rounded-full border border-amber-500/40 bg-amber-950/40 px-3.5 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-900/50 transition cursor-pointer"
          >
            {activeBoardTitle ? `${activeBoardTitle} (${pinnedCount})` : `Moodboard (${pinnedCount})`}
          </button>

          <button
            type="button"
            onClick={onRefresh}
            className="rounded-full border border-slate-700/80 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white transition cursor-pointer"
          >
            Refresh
          </button>
        </div>
      </div>

      {feedbackMsg && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-950/30 px-3.5 py-2 text-xs text-amber-200 flex items-center justify-between gap-2">
          <span>{feedbackMsg}</span>
          <button
            type="button"
            onClick={onOpenMoodboard}
            className="underline font-semibold text-amber-300 shrink-0 cursor-pointer"
          >
            Open Moodboard ({pinnedCount})
          </button>
        </div>
      )}

      <div
        style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}
        className="grid gap-4"
      >
        {visibleTrends.map((item, idx) => {
          const cardKey = String(item.id ?? idx);
          const rawUrl = (item.image_url || '').trim();
          const hasUrl = /^https?:\/\//i.test(rawUrl);
          const isBroken = (imageStage[cardKey] || 'direct') === 'broken' || !hasUrl;
          const imgSrc = hasUrl ? getImgSrc(rawUrl, cardKey) : '';
          const clusterLabel = extractClusterLabel(item);
          const priceLabel = extractPriceBadge(item);

          return (
            <div
              key={cardKey}
              className="group rounded-2xl border border-slate-800/80 bg-[#070B19] overflow-hidden flex flex-col justify-between hover:shadow-md hover:border-indigo-500/50 transition-all duration-200"
            >
              <div>
                <div className="relative w-full overflow-hidden bg-[#ebe8e1]" style={{ aspectRatio: '3 / 4' }}>
                  {!isBroken ? (
                    item.source_page_url ? (
                      <a
                        href={item.source_page_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open brand store page"
                        className="block w-full h-full"
                      >
                        <img
                          src={imgSrc}
                          alt={item.trend_title || item.title || 'Verified garment'}
                          loading="lazy"
                          onError={() => handleImgError(cardKey)}
                          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                        />
                      </a>
                    ) : (
                      <img
                        src={imgSrc}
                        alt={item.trend_title || item.title || 'Verified garment'}
                        loading="lazy"
                        onError={() => handleImgError(cardKey)}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                      />
                    )
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-slate-900/90">
                      <span className="text-xs font-semibold text-slate-300">
                        {item.brand_name || 'Brand Signal'}
                      </span>
                      <span className="text-[11px] text-slate-500 mt-1">{f360Label("VerifiedTrendsPreviewUnavailable")}</span>
                    </div>
                  )}

                  <span className="absolute top-2.5 left-2.5 rounded-full bg-black/70 backdrop-blur-xs px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                    {item.gender || 'Unisex'}
                  </span>

                  <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5">
                    {!isBroken && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setZoomedItem({ ...item, image_url: imgSrc || rawUrl });
                        }}
                        className="rounded-full bg-white/95 hover:bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-900 shadow-sm cursor-pointer transition"
                      >
                        Inspect
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={pinningKey === cardKey}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        triggerPin(item, cardKey);
                      }}
                      className="rounded-full bg-indigo-600 hover:bg-indigo-500 px-3 py-1 text-[11px] font-semibold text-white shadow-sm cursor-pointer disabled:opacity-50 transition"
                    >
                      {pinningKey === cardKey ? '...' : '+ Pin'}
                    </button>
                  </div>
                </div>

                <div className="p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-400 truncate">
                      {clusterLabel}
                    </span>
                    {item.source_page_url && (
                      <a
                        href={item.source_page_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-medium text-sky-400 hover:underline shrink-0"
                      >
                        Store &rarr;
                      </a>
                    )}
                  </div>

                  <h3 className="text-xs font-semibold text-slate-900 leading-snug line-clamp-2">
                    {item.trend_title || item.title || 'Verified Trend'}
                  </h3>

                  <p className="text-xs font-bold text-emerald-400 pt-0.5">
                    {priceLabel}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {zoomedItem && zoomedItem.image_url && (
        <div
          onClick={() => setZoomedItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-lg w-full rounded-2xl border border-slate-700 bg-[#0D1326] p-4 space-y-3 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {zoomedItem.trend_title || zoomedItem.title || 'Garment Inspection'}
                </h3>
                <p className="text-xs text-indigo-300 mt-0.5">{zoomedItem.source_platform || ''}</p>
              </div>
              <button
                type="button"
                onClick={() => setZoomedItem(null)}
                className="rounded-full border border-slate-600 px-3 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="rounded-xl bg-[#ebe8e1] p-2 flex items-center justify-center">
              <img
                src={zoomedItem.image_url}
                alt={zoomedItem.trend_title || zoomedItem.title || 'Garment'}
                style={{ height: '360px', width: 'auto' }}
                className="object-contain"
              />
            </div>
            <div className="flex items-center justify-between gap-2 text-xs">
              {zoomedItem.source_page_url ? (
                <a
                  href={zoomedItem.source_page_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sky-400 hover:underline truncate font-semibold"
                >
                  Open Live Brand Page &rarr;
                </a>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => triggerPin(zoomedItem, 'modal-pin')}
                className="rounded-full bg-indigo-600 hover:bg-indigo-500 px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
              >
                + Pin to Moodboard
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
