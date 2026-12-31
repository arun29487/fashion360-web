'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ClusterImage, ThemeStyleTokens } from './homeThemeStyles';

interface ToffeeCopilotWorkspaceProps {
  t: ThemeStyleTokens;
  isLight: boolean;
  pinnedCount: number;
  liveTrendsCount: number;
  prompt: string;
  answer: string;
  images: ClusterImage[];
  loading: boolean;
  error: string;
  savingTrend: boolean;
  saveMessage: string;
  onPromptChange: (val: string) => void;
  onSubmitPrompt: (e?: React.FormEvent) => void;
  onSendMoodboardToToffee: () => void;
  onSaveInsight: () => void;
  onNewSession: () => void;
  onBrowseRadar: () => void;
}

export default function ToffeeCopilotWorkspace({
  t,
  isLight,
  pinnedCount,
  liveTrendsCount,
  prompt,
  answer,
  images,
  loading,
  error,
  savingTrend,
  saveMessage,
  onPromptChange,
  onSubmitPrompt,
  onSendMoodboardToToffee,
  onSaveInsight,
  onNewSession,
  onBrowseRadar,
}: ToffeeCopilotWorkspaceProps) {
  return (
    <main className={`rounded-xl border p-5 flex flex-col min-h-[560px] ${t.card}`}>
      <div className={`flex flex-wrap items-center justify-between gap-2 border-b pb-3 mb-4 ${t.border}`}>
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-indigo-600/15 text-xs font-bold text-indigo-600">
            AI
          </span>
          <h2 className={`text-sm font-bold ${t.heading}`}>Toffee AI Co-Pilot</h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {pinnedCount > 0 && (
            <button
              type="button"
              onClick={onSendMoodboardToToffee}
              className="rounded-md bg-amber-600 hover:bg-amber-500 px-3 py-1 text-xs font-semibold text-white transition"
            >
              Load Pinned Moodboard ({pinnedCount})
            </button>
          )}
          {answer && (
            <button
              type="button"
              onClick={onSaveInsight}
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
            onClick={onNewSession}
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
              onClick={onBrowseRadar}
              className={`mt-2 rounded-lg border px-4 py-2 text-xs font-semibold transition ${t.secondaryBtn}`}
            >
              Browse Verified Trend Runway ({liveTrendsCount} Garments)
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

      <form onSubmit={onSubmitPrompt} className={`mt-4 pt-3 border-t flex gap-2 ${t.border}`}>
        <input
          type="text"
          value={prompt}
          onChange={(e) => onPromptChange(e.target.value)}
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
  );
}