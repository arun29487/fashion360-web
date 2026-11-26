'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import VerifiedTrendsPanel, { TrendRow } from '@/components/VerifiedTrendsPanel';
import BrandHeaderLogo from '@/components/BrandHeaderLogo';

type PageTheme = 'warm' | 'dark' | 'ivory' | 'amber';

interface ClusterImage {
  title: string;
  url: string;
  source: string;
  cluster: string;
}

const THEME_STYLES: Record<
  PageTheme,
  {
    page: string;
    card: string;
    subCard: string;
    border: string;
    heading: string;
    body: string;
    muted: string;
    input: string;
    pillInactive: string;
    secondaryBtn: string;
  }
> = {
  warm: {
    page: 'bg-[#f6f1e7] text-stone-900',
    card: 'bg-[#fffdf9] text-stone-900 border-stone-300',
    subCard: 'bg-[#f5efe4] text-stone-900 border-stone-300',
    border: 'border-stone-300',
    heading: 'text-stone-900',
    body: 'text-stone-800',
    muted: 'text-stone-600',
    input: 'bg-white text-stone-900 border-stone-300 placeholder-stone-400',
    pillInactive: 'text-stone-700 hover:text-stone-950 hover:bg-stone-200/70',
    secondaryBtn: 'border-indigo-700 bg-indigo-700 text-white hover:bg-indigo-800',
  },
  dark: {
    page: 'bg-[#070B19] text-slate-100',
    card: 'bg-[#0D1326] text-slate-100 border-slate-800',
    subCard: 'bg-[#070B19] text-slate-100 border-slate-800',
    border: 'border-slate-800',
    heading: 'text-white',
    body: 'text-slate-200',
    muted: 'text-slate-400',
    input: 'bg-[#070B19] text-white border-slate-700 placeholder-slate-500',
    pillInactive: 'text-slate-300 hover:text-white hover:bg-slate-800/70',
    secondaryBtn: 'border-indigo-500/50 bg-indigo-950/60 text-indigo-200 hover:bg-indigo-900/70',
  },
  ivory: {
    page: 'bg-[#faf7f0] text-zinc-900',
    card: 'bg-white text-zinc-900 border-stone-200',
    subCard: 'bg-[#f7f4ec] text-zinc-900 border-stone-200',
    border: 'border-stone-200',
    heading: 'text-zinc-950',
    body: 'text-zinc-800',
    muted: 'text-zinc-600',
    input: 'bg-white text-zinc-900 border-stone-300 placeholder-zinc-400',
    pillInactive: 'text-zinc-700 hover:text-zinc-950 hover:bg-stone-100',
    secondaryBtn: 'border-indigo-700 bg-indigo-700 text-white hover:bg-indigo-800',
  },
  amber: {
    page: 'bg-[#140e07] text-amber-50',
    card: 'bg-[#1f160b] text-amber-50 border-amber-800/60',
    subCard: 'bg-[#160f07] text-amber-50 border-amber-800/60',
    border: 'border-amber-800/60',
    heading: 'text-amber-50',
    body: 'text-amber-100',
    muted: 'text-amber-300/80',
    input: 'bg-[#140e07] text-amber-50 border-amber-700/70 placeholder-amber-400/50',
    pillInactive: 'text-amber-200/80 hover:text-amber-50 hover:bg-amber-900/40',
    secondaryBtn: 'border-amber-500/50 bg-amber-900/50 text-amber-100 hover:bg-amber-800/60',
  },
};

export default function ToffeeTrendCommandCenter() {
  const [pageTheme, setPageTheme] = useState<PageTheme>('warm');
  const [activeTab, setActiveTab] = useState<'copilot' | 'radar'>('copilot');
  const [showMoodboard, setShowMoodboard] = useState(false);

  const [designation, setDesignation] = useState('CEO & Founder (AK)');
  const [focusArea, setFocusArea] = useState('Full Report');
  const [channel, setChannel] = useState('Myntra & Ajio Benchmarks');
  const [activeBoardTitle] = useState('Activewear Capsule - Nov 2026');

  const [prompt, setPrompt] = useState('');
  const [answer, setAnswer] = useState('');
  const [conversationId, setConversationId] = useState('');
  const [images, setImages] = useState<ClusterImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [liveTrends, setLiveTrends] = useState<TrendRow[]>([]);
  const [trendsStatus, setTrendsStatus] = useState('Loading live Supabase trends...');
  const [genderFilter, setGenderFilter] = useState<'All' | 'Women' | 'Men' | 'Unisex'>('All');
  const [pinnedItems, setPinnedItems] = useState<TrendRow[]>([]);

  const [savingTrend, setSavingTrend] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const t = THEME_STYLES[pageTheme];
  const isLight = pageTheme === 'warm' || pageTheme === 'ivory';

  const fetchTrends = async () => {
    try {
      const res = await fetch('/api/trends');
      const json = await res.json();
      if (!res.ok) {
        setTrendsStatus(`Supabase: ${json.error || 'Error loading trends'}`);
        return;
      }
      const rows: TrendRow[] = json.trends || [];
      setLiveTrends(rows);
      setTrendsStatus(
        rows.length > 0 ? `${rows.length} verified signals synced` : 'No trend rows yet'
      );
    } catch {
      setTrendsStatus('Supabase: Unable to reach /api/trends');
    }
  };

  useEffect(() => {
    fetchTrends();
  }, []);

  const handlePinItem = (item: TrendRow) => {
    const key = String(item.id ?? item.trend_title ?? item.title);
    setPinnedItems((prev) => {
      const exists = prev.some(
        (p) => String(p.id ?? p.trend_title ?? p.title) === key
      );
      if (exists) {
        return prev.filter((p) => String(p.id ?? p.trend_title ?? p.title) !== key);
      }
      return [...prev, item];
    });
  };

  const runToffeeQuery = async (queryText: string) => {
    if (!queryText.trim() || loading) return;
    setLoading(true);
    setError('');
    setSaveMessage('');

    try {
      const res = await fetch('/api/toffee', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: queryText,
          user_designation: designation,
          focus_area: focusArea,
          source: channel,
          conversation_id: conversationId,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to connect to Toffee AI');
      } else {
        setAnswer(data.answer || '');
        if (data.conversation_id) setConversationId(data.conversation_id);
        setImages(data.images || []);
      }
    } catch {
      setError('Network error reaching /api/toffee');
    } finally {
      setLoading(false);
    }
  };

  const askToffee = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    await runToffeeQuery(prompt);
  };

  const handleSendMoodboardToToffee = async () => {
    if (pinnedItems.length === 0) return;
    const summaryList = pinnedItems
      .map(
        (p, i) =>
          `${i + 1}. ${p.trend_title || p.title || 'Garment'} (${p.category || 'Apparel'} - ${p.source_platform || p.brand_name || 'Runway'})`
      )
      .join('; ');
    const moodboardPrompt = `Analyze my pinned moodboard (${pinnedItems.length} garments) for ${activeBoardTitle}: ${summaryList}. Generate fabric GSM specs, POM/BOM tech pack direction, and target FOB costing in INR for Tiruppur production.`;
    setPrompt(moodboardPrompt);
    setShowMoodboard(false);
    setActiveTab('copilot');
    await runToffeeQuery(moodboardPrompt);
  };

  const saveInsightToSupabase = async () => {
    if (!answer || savingTrend) return;
    setSavingTrend(true);
    setSaveMessage('');

    try {
      const res = await fetch('/api/trends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trend_title: prompt.slice(0, 100) || 'Toffee AI Strategic Insight',
          category: focusArea,
          source_platform: channel,
          summary: answer.slice(0, 500),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setSaveMessage(`Save error: ${json.error}`);
      } else {
        setSaveMessage('Saved to Supabase Live Trends');
        fetchTrends();
      }
    } catch {
      setSaveMessage('Save error: Unable to reach /api/trends');
    } finally {
      setSavingTrend(false);
    }
  };

  return (
    <div data-f360-theme={pageTheme} className={`min-h-screen transition-colors duration-200 ${t.page}`}>
      <div className="mx-auto max-w-[1440px] px-4 py-4 space-y-4">
        {/* Top Command Header */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <BrandHeaderLogo
            headingClass={t.heading}
            mutedClass={t.muted}
            borderClass={t.border}
            isDarkSurface={!isLight}
          />

          {/* Segmented Tab Switcher */}
          <nav className={`inline-flex items-center rounded-xl border p-1 ${t.card}`}>
            <button
              type="button"
              onClick={() => setActiveTab('copilot')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === 'copilot' ? 'bg-indigo-600 text-white shadow-sm' : t.pillInactive
              }`}
            >
              Toffee AI Co-Pilot
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('radar')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === 'radar' ? 'bg-indigo-600 text-white shadow-sm' : t.pillInactive
              }`}
            >
              Trend Radar ({liveTrends.length})
            </button>
          </nav>

          {/* Right Action Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowMoodboard(true)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                isLight
                  ? 'border-amber-400 bg-amber-100 text-amber-950 hover:bg-amber-200'
                  : 'border-amber-500/40 bg-amber-950/50 text-amber-300 hover:bg-amber-900/60'
              }`}
            >
              Moodboard ({pinnedItems.length} Pinned)
            </button>
            <Link
              href="/ops"
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                isLight
                  ? 'border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800'
                  : 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300 hover:bg-emerald-900/60'
              }`}
            >
              Fashion OS-SaaS-RaaS
            </Link>
            <span
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                isLight
                  ? 'border-teal-300 bg-teal-50 text-teal-900'
                  : 'border-emerald-500/30 bg-emerald-950/40 text-emerald-300'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {designation}
            </span>
          </div>
        </header>

        {/* Context & Theme Filter Bar */}
        <div className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-2.5 ${t.card}`}>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-500">
              CONTEXT:
            </span>
            <select
              aria-label="Department Designation"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium focus:border-indigo-500 focus:outline-none ${t.input}`}
            >
              <option>CEO &amp; Founder (AK)</option>
              <option>COO - Ops &amp; Tiruppur (Akshay)</option>
              <option>CTO - AI &amp; Data (Niranch)</option>
              <option>Head of Design &amp; Tech Packs</option>
              <option>Merchandiser &amp; Sourcing Lead</option>
            </select>

            <select
              aria-label="Deliverable Focus Area"
              value={focusArea}
              onChange={(e) => setFocusArea(e.target.value)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium focus:border-indigo-500 focus:outline-none ${t.input}`}
            >
              <option>Full Report</option>
              <option>Trend &amp; Silhouette Forecast</option>
              <option>POM / BOM Tech Pack</option>
              <option>Multi-Part FOB Costing</option>
              <option>30-Day STR &amp; Replenishment</option>
            </select>

            <select
              aria-label="Primary Market Channel"
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium focus:border-indigo-500 focus:outline-none ${t.input}`}
            >
              <option>Myntra &amp; Ajio Benchmarks</option>
              <option>D2C Quick-Commerce</option>
              <option>EU / Germany Export Compliance</option>
              <option>Global Trend Radar</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Select page theme color"
              value={pageTheme}
              onChange={(e) => setPageTheme(e.target.value as PageTheme)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium focus:outline-none ${t.input}`}
            >
              <option value="warm">Warm Studio</option>
              <option value="dark">Dark Navy</option>
              <option value="ivory">Soft Ivory</option>
              <option value="amber">Warm Amber</option>
            </select>
          </div>
        </div>

        {/* Active Tab Workspace */}
        {activeTab === 'copilot' ? (
          <main className={`rounded-xl border p-5 flex flex-col min-h-[560px] ${t.card}`}>
            <div className={`flex flex-wrap items-center justify-between gap-2 border-b pb-3 mb-4 ${t.border}`}>
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-indigo-600/15 text-xs font-bold text-indigo-600">
                  AI
                </span>
                <h2 className={`text-sm font-bold ${t.heading}`}>Toffee AI Co-Pilot</h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {pinnedItems.length > 0 && (
                  <button
                    type="button"
                    onClick={handleSendMoodboardToToffee}
                    className="rounded-md bg-amber-600 hover:bg-amber-500 px-3 py-1 text-xs font-semibold text-white transition"
                  >
                    Load Pinned Moodboard ({pinnedItems.length})
                  </button>
                )}
                {answer && (
                  <button
                    type="button"
                    onClick={saveInsightToSupabase}
                    disabled={savingTrend}
                    className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
                      isLight
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                        : 'border-emerald-500/40 bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30'
                    }`}
                  >
                    {savingTrend ? 'Saving...' : '+ Save Trend to Supabase'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setAnswer('');
                    setConversationId('');
                    setImages([]);
                    setError('');
                    setSaveMessage('');
                  }}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-500 underline"
                >
                  New Session
                </button>
              </div>
            </div>

            {saveMessage && (
              <div
                className={`mb-3 rounded-lg border px-3 py-2 text-xs font-medium ${
                  isLight
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : 'border-emerald-500/30 bg-emerald-950/40 text-emerald-300'
                }`}
              >
                {saveMessage}
              </div>
            )}

            {error && (
              <div
                className={`mb-3 rounded-lg border px-3 py-2.5 text-xs font-medium ${
                  isLight
                    ? 'border-red-300 bg-red-50 text-red-900'
                    : 'border-red-500/40 bg-red-950/50 text-red-200'
                }`}
              >
                Error: {error}
              </div>
            )}

            <div className="flex-1 overflow-y-auto pr-1 space-y-4">
              {!answer && !loading && (
                <div className={`h-full flex flex-col items-center justify-center text-center py-20 space-y-2.5 ${t.muted}`}>
                  <p className={`text-sm font-semibold ${t.heading}`}>
                    Connected to 399 Supabase Brands &amp; Live Trend Radar
                  </p>
                  <p className={`text-xs max-w-lg ${t.muted}`}>
                    Try: &ldquo;Which brand sells most in Myntra per day across clusters?&rdquo; or &ldquo;Build a 240 GSM oversized loungewear tee tech pack&rdquo;
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('radar')}
                    className={`mt-2 rounded-lg border px-4 py-2 text-xs font-semibold transition ${t.secondaryBtn}`}
                  >
                    Browse Verified Trend Runway ({liveTrends.length} Garments)
                  </button>
                </div>
              )}

              {loading && (
                <div className="py-20 text-center text-xs font-semibold text-indigo-500 animate-pulse">
                  Querying Supabase 399-brand intelligence &amp; synthesizing with Toffee...
                </div>
              )}

              {answer && (
                <div className={`max-w-none text-sm leading-relaxed ${t.body}`}>
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      h1: ({ children }) => <h1 className={`text-base font-bold mt-4 mb-2 ${t.heading}`}>{children}</h1>,
                      h2: ({ children }) => <h2 className="text-sm font-bold text-indigo-500 mt-4 mb-2">{children}</h2>,
                      h3: ({ children }) => <h3 className="text-sm font-semibold text-indigo-500 mt-3 mb-1.5">{children}</h3>,
                      strong: ({ children }) => <strong className={`font-semibold ${t.heading}`}>{children}</strong>,
                      ul: ({ children }) => <ul className="list-disc pl-5 space-y-1.5 my-2">{children}</ul>,
                      ol: ({ children }) => <ol className="list-decimal pl-5 space-y-1.5 my-2">{children}</ol>,
                      table: ({ children }) => (
                        <div className={`my-3 overflow-x-auto rounded-lg border ${t.border}`}>
                          <table className="w-full text-left text-xs border-collapse">{children}</table>
                        </div>
                      ),
                      thead: ({ children }) => (
                        <thead className={isLight ? 'bg-stone-100 text-stone-900' : 'bg-slate-800/90 text-indigo-200'}>
                          {children}
                        </thead>
                      ),
                      th: ({ children }) => <th className={`border-b px-3 py-2 font-semibold ${t.border}`}>{children}</th>,
                      td: ({ children }) => <td className={`border-b px-3 py-2 align-top ${t.border}`}>{children}</td>,
                    }}
                  >
                    {answer}
                  </ReactMarkdown>
                </div>
              )}

              {images.length > 0 && (
                <div className={`pt-3 border-t ${t.border}`}>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-500 mb-2">
                    Cluster Visual References ({images.length})
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {images.map((img, idx) => (
                      <a
                        key={idx}
                        href={img.url}
                        target="_blank"
                        rel="noreferrer"
                        className={`group rounded-lg border overflow-hidden hover:border-indigo-500 transition ${t.subCard}`}
                      >
                        <img
                          src={img.url}
                          alt={img.title}
                          loading="lazy"
                          className="h-32 w-full object-cover"
                        />
                        <div className="p-2">
                          <p className={`text-[11px] font-semibold truncate ${t.heading}`}>{img.title}</p>
                          <p className={`text-[10px] truncate ${t.muted}`}>{img.source}</p>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={askToffee} className={`mt-4 pt-3 border-t flex gap-2 ${t.border}`}>
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask Toffee across 399 brands, Myntra clusters, tech packs, or FOB..."
                className={`flex-1 rounded-lg border px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none ${t.input}`}
              />
              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-5 py-2.5 text-sm font-semibold text-white transition"
              >
                {loading ? 'Thinking...' : 'Ask Toffee'}
              </button>
            </form>
          </main>
        ) : (
          <VerifiedTrendsPanel
            trends={liveTrends}
            statusText={trendsStatus}
            genderFilter={genderFilter}
            onGenderChange={setGenderFilter}
            onRefresh={fetchTrends}
            onPinItem={handlePinItem}
            onOpenMoodboard={() => setShowMoodboard(true)}
            pinnedCount={pinnedItems.length}
            activeBoardTitle={activeBoardTitle}
          />
        )}
      </div>

      {/* Moodboard Modal */}
      {showMoodboard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className={`w-full max-w-2xl rounded-2xl border p-5 space-y-4 shadow-2xl ${t.card}`}>
            <div className={`flex items-center justify-between border-b pb-3 ${t.border}`}>
              <div>
                <h3 className={`text-sm font-bold ${t.heading}`}>
                  Capsule Moodboard ({pinnedItems.length} Pinned)
                </h3>
                <p className={`text-xs ${t.muted}`}>{activeBoardTitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowMoodboard(false)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${t.subCard}`}
              >
                Close
              </button>
            </div>

            {pinnedItems.length === 0 ? (
              <p className={`py-10 text-center text-xs ${t.muted}`}>
                No garments pinned yet. Open Trend Radar and click &ldquo;+ Pin&rdquo; on any garment to add it here.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-80 overflow-y-auto">
                {pinnedItems.map((item, idx) => (
                  <div key={item.id ?? idx} className={`rounded-lg border p-2 space-y-1.5 ${t.subCard}`}>
                    {item.image_url && (
                      <img
                        src={item.image_url}
                        alt={item.trend_title || item.title || 'Pinned'}
                        className="h-28 w-full object-cover rounded"
                      />
                    )}
                    <p className={`text-xs font-semibold truncate ${t.heading}`}>
                      {item.trend_title || item.title}
                    </p>
                    <button
                      type="button"
                      onClick={() => handlePinItem(item)}
                      className="text-[11px] font-semibold text-red-500 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setPinnedItems([])}
                disabled={pinnedItems.length === 0}
                className={`text-xs font-semibold disabled:opacity-40 ${t.muted}`}
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={handleSendMoodboardToToffee}
                disabled={pinnedItems.length === 0}
                className="rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 px-4 py-2 text-xs font-semibold text-white"
              >
                Send Moodboard to Toffee AI
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Theme overrides for VerifiedTrendsPanel in light/amber themes */}
      <style>{`
        [data-f360-theme="warm"] section { background-color: #fffdf9 !important; color: #1c1917 !important; border-color: #d6cfc2 !important; }
        [data-f360-theme="warm"] section article,
        [data-f360-theme="warm"] section [class*="bg-[#070B19]"],
        [data-f360-theme="warm"] section [class*="bg-[#0D1326]"] { background-color: #f5efe4 !important; color: #1c1917 !important; border-color: #d6cfc2 !important; }
        [data-f360-theme="warm"] section h2,
        [data-f360-theme="warm"] section h3,
        [data-f360-theme="warm"] section .text-white { color: #1c1917 !important; }

        [data-f360-theme="ivory"] section { background-color: #ffffff !important; color: #18181b !important; border-color: #e4e0d5 !important; }
        [data-f360-theme="ivory"] section article,
        [data-f360-theme="ivory"] section [class*="bg-[#070B19]"],
        [data-f360-theme="ivory"] section [class*="bg-[#0D1326]"] { background-color: #f7f4ec !important; color: #18181b !important; border-color: #e4e0d5 !important; }
        [data-f360-theme="ivory"] section h2,
        [data-f360-theme="ivory"] section h3,
        [data-f360-theme="ivory"] section .text-white { color: #18181b !important; }

        [data-f360-theme="amber"] section { background-color: #1f160b !important; color: #fef3c7 !important; border-color: rgba(146, 64, 14, 0.6) !important; }
        [data-f360-theme="amber"] section article,
        [data-f360-theme="amber"] section [class*="bg-[#070B19]"],
        [data-f360-theme="amber"] section [class*="bg-[#0D1326]"] { background-color: #160f07 !important; color: #fef3c7 !important; border-color: rgba(146, 64, 14, 0.6) !important; }
      `}</style>
    </div>
  );
}


