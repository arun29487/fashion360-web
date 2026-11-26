"use client";
import { f360Label } from "../lib/fashion360Labels";
import React, { useEffect, useState } from "react";

export type OpsThemeKey = "midnight" | "daylight" | "warm";

const OPS_THEMES: Record<OpsThemeKey, { label: string; shell: string; panel: string; subpanel: string; border: string; text: string; muted: string; input: string }> = {
  midnight: {
    label: "Midnight Dark",
    shell: "bg-slate-950 text-slate-100",
    panel: "bg-slate-900/90",
    subpanel: "bg-slate-950",
    border: "border-slate-800",
    text: "text-slate-100",
    muted: "text-slate-600",
    input: "border-slate-700 bg-slate-900 text-slate-100"
  },
  daylight: {
    label: "Daylight Light",
    shell: "bg-slate-100 text-slate-900",
    panel: "bg-white",
    subpanel: "bg-slate-50",
    border: "border-slate-200",
    text: "text-slate-900",
    muted: "text-slate-600",
    input: "border-slate-300 bg-white text-slate-900"
  },
  warm: {
    label: "Warm Studio",
    shell: "bg-[#f6f1e7] text-stone-900",
    panel: "bg-[#fffdf9]",
    subpanel: "bg-[#f1eadc]",
    border: "border-stone-300",
    text: "text-stone-900",
    muted: "text-stone-600",
    input: "border-stone-300 bg-[#fffdf9] text-stone-900"
  }
};

interface Props {
  organizationId?: string;
  designation?: string;
  focusArea?: string;
  sourceChannel?: string;
  theme?: OpsThemeKey;
  onThemeChange?: (next: OpsThemeKey) => void;
}

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export default function ToffeeFloorBriefPanel({
  organizationId,
  designation = "CEO",
  focusArea = "Floor Brief",
  sourceChannel = "All Channels",
  theme,
  onThemeChange
}: Props) {
  const [localTheme, setLocalTheme] = useState<OpsThemeKey>("midnight");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("fashion360_ops_theme") as OpsThemeKey | null;
      if (saved && OPS_THEMES[saved]) setLocalTheme(saved);
    } catch {}
  }, []);

  const activeThemeKey: OpsThemeKey = theme && OPS_THEMES[theme] ? theme : localTheme;
  const palette = OPS_THEMES[activeThemeKey];

  function selectTheme(next: OpsThemeKey) {
    setLocalTheme(next);
    try {
      window.localStorage.setItem("fashion360_ops_theme", next);
    } catch {}
    if (onThemeChange) onThemeChange(next);
  }

  async function handleAsk(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim() || loading) return;
    const userText = prompt.trim();
    setPrompt("");
    setErrorMsg("");
    setMessages((prev) => [...prev, { id: String(Date.now()) + "-u", role: "user", content: userText }]);
    setLoading(true);
    try {
      const res = await fetch("/api/toffee/floor-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: userText,
          organizationId,
          designation,
          focusArea,
          sourceChannel
        })
      });
      const data = await res.json();
      const reply = data?.answer || data?.reply || data?.message || data?.error || "No response received from Toffee.";
      setMessages((prev) => [...prev, { id: String(Date.now()) + "-a", role: "assistant", content: String(reply) }]);
    } catch {
      setErrorMsg("Could not reach Toffee backend route.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className={`rounded-xl border ${palette.border} ${palette.panel} p-4 ${palette.text} space-y-3`}>
      <div className={`flex flex-wrap items-center justify-between gap-2 border-b ${palette.border} pb-2.5`}>
        <div>
          <h3 className="text-sm font-bold">{f360Label("ToffeeCoPilotTitle")}</h3>
          <p className={`text-[11px] ${palette.muted}`}>Theme: {palette.label} &middot; Role: {designation} &middot; Focus: {focusArea}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(OPS_THEMES) as OpsThemeKey[]).map((key) => {
            const item = OPS_THEMES[key];
            const active = key === activeThemeKey;
            return (
              <button
                key={key}
                type="button"
                onClick={() => selectTheme(key)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                  active
                    ? "border-emerald-500 bg-emerald-600 text-white"
                    : `${palette.border} ${palette.subpanel} ${palette.text}`
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-950/20 px-3 py-2 text-xs text-amber-300">{errorMsg}</div>
      )}

      <div className={`max-h-72 space-y-2 overflow-y-auto rounded-lg border ${palette.border} ${palette.subpanel} p-3 text-xs`}>
        {messages.length === 0 ? (
          <p className={palette.muted}>Ask Toffee for floor WIP, SAM efficiency, OTB margin checks, or style briefs.</p>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={`rounded-lg border ${palette.border} p-2.5 ${m.role === "assistant" ? palette.panel : palette.shell}`}
            >
              <div className={`text-[10px] font-bold uppercase ${palette.muted}`}>{m.role === "user" ? "You" : "Toffee"}</div>
              <div className="mt-1 whitespace-pre-wrap">{m.content}</div>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleAsk} className="flex gap-2">
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask Toffee..."
          className={`flex-1 rounded-lg border px-3 py-2 text-xs ${palette.input}`}
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
        >
          {loading ? "Thinking..." : "Ask Toffee"}
        </button>
      </form>
    </section>
  );
}
