"use client";

import React, { useMemo, useState } from "react";

export type HelpModalTab = "GUIDE" | "WORKFLOWS" | "SHORTCUTS" | "TOFFEE_AI";

interface AlgoSketchHelpModalProps {
  initialTab: HelpModalTab;
  styleCode: string;
  styleName: string;
  fabricSpec: string;
  fabricGsm: number;
  buyerBrand: string;
  isLightTheme?: boolean;
  onClose: () => void;
}

interface ShortcutEntry {
  keys: string;
  action: string;
  category: string;
}

const SHORTCUT_LIST: ShortcutEntry[] = [
  { keys: "V", action: "Select / Move Tool", category: "Tools" },
  { keys: "A", action: "Direct Anchor Select Tool", category: "Tools" },
  { keys: "Q", action: "Lasso Select Tool", category: "Tools" },
  { keys: "Y", action: "Magic Wand Select Tool", category: "Tools" },
  { keys: "F1", action: "Open AlgoSketch Help & Guide", category: "Help" },
  { keys: "Alt + N", action: "New Document / Block Sheet", category: "File" },
  { keys: "Alt + S", action: "Save & Export JSON to F:\\", category: "File" },
  { keys: "Alt + B", action: "Export BOM & Tech Pack", category: "File" },
  { keys: "Alt + Z", action: "Undo Last Canvas Action", category: "Edit" },
  { keys: "Alt + Y", action: "Redo Action", category: "Edit" },
  { keys: "Alt + Del", action: "Delete Selected Object(s)", category: "Edit" },
  { keys: "Alt + Shift + Del", action: "Clear Active Artboard", category: "Edit" },
  { keys: "Alt + M", action: "Toggle Symmetry Mirror Mode", category: "View" },
  { keys: "Alt + 0", action: "Reset Zoom to 100%", category: "View" },
  { keys: "Esc", action: "Close Active Menu / Exit Full Screen", category: "Workspace" },
];

const HOVER_ZONES = [
  {
    zone: "Blank Canvas",
    actions: "Undo/Redo, Select All, Zoom Fit/100%, Toggle Grid, Rulers, Smart Guides & Guides",
  },
  {
    zone: "Garment / Vector Shape",
    actions: "Arrange (Front/Back), Group/Ungroup, Isolate, Duplicate, Delete, Path & Seam Ops",
  },
  {
    zone: "Text / Callout Layer",
    actions: "Text Alignment, Convert to Outlines, Grouping, Arrange & Transform",
  },
  {
    zone: "Top Ruler Bar",
    actions: "Switch Ruler Units (cm / in / px) & Artboard vs. Global Coordinate Scope",
  },
  {
    zone: "Left Tool Rail",
    actions: "Toggle Smart Guides & Reset Bounding Box",
  },
  {
    zone: "Right Dock Tabs",
    actions: "Quick-Switch Inspector Tabs (Props, Layers, Swatches, POM & Tech)",
  },
  {
    zone: "Guide Line",
    actions: "Hide/Show Guides, Lock/Unlock Guides & Snap Guides",
  },
];

const GUIDED_WORKFLOWS = [
  {
    title: "1. Build & Resize a Parametric Garment Block",
    steps: [
      "Click + Silhouettes in the top workspace bar to open the Silhouette Spec drawer.",
      "Pick a base block (e.g., Drop-Shoulder Crew Tee) and switch units between cm and in.",
      "Edit 1/2 Chest, HPS Length, Shoulder, or Sleeve values—both Front Flat and Back Flat artboards update together.",
      "Use Props in the right dock only when positioning individual details (X, Y, W, H) on the sheet.",
    ],
  },
  {
    title: "2. Add Seam Allowances, Grainlines & Notches",
    steps: [
      "Select a garment panel on the canvas using Select (V).",
      "Open Object -> Seam Allowance (or toggle Seam Allowance in the right dock) and set allowance width in cm.",
      "Use Object -> Grainline or Object -> Notch to place production direction arrows and balance notches.",
    ],
  },
  {
    title: "3. Surface Graphics, Swatches & Layer Grouping",
    steps: [
      "Click Path & Type to add vector badges, lines, or text callouts onto the active artboard.",
      "Select multiple elements and Group them from the right-click menu or Layers tab in the right dock.",
      "Apply fabric swatches from the Swatch tab and toggle Outline Mode under More to inspect clean vector paths.",
    ],
  },
  {
    title: "4. Grade S–XL & Export Tech Pack / DXF / SVG",
    steps: [
      "Open the POM tab in the right dock to review Point of Measure rows linked to your block.",
      "Click More -> Size Run & Grade Step to adjust size keys (S, M, L, XL) and cm increment.",
      "Use More -> Export Suite (or File -> Export BOM) to download SVG, DXF, PNG, JSON, or printable Tech Pack.",
    ],
  },
];

export default function AlgoSketchHelpModal({
  initialTab,
  styleCode,
  styleName,
  fabricSpec,
  fabricGsm,
  buyerBrand,
  isLightTheme = false,
  onClose,
}: AlgoSketchHelpModalProps) {
  const [activeTab, setActiveTab] = useState<HelpModalTab>(initialTab);
  const [shortcutQuery, setShortcutQuery] = useState<string>("");
  const [aiQuestion, setAiQuestion] = useState<string>("");
  const [aiReply, setAiReply] = useState<string>("");
  const [aiLoading, setAiLoading] = useState<boolean>(false);

  const filteredShortcuts = useMemo(() => {
    const q = shortcutQuery.trim().toLowerCase();
    if (!q) return SHORTCUT_LIST;
    return SHORTCUT_LIST.filter(
      (s) =>
        s.keys.toLowerCase().includes(q) ||
        s.action.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    );
  }, [shortcutQuery]);

  async function askToffeeDesignGuide(promptText: string) {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    setAiQuestion(trimmed);
    setAiLoading(true);
    setAiReply("");
    try {
      const res = await fetch("/api/toffee/design-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: trimmed,
          question: trimmed,
          department: "Design",
          module: "AlgoSketch",
          context: {
            styleCode,
            styleName,
            fabricSpec,
            fabricGsm,
            buyerBrand,
          },
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text =
          data?.reply ||
          data?.brief ||
          data?.summary ||
          data?.message ||
          JSON.stringify(data, null, 2);
        setAiReply(String(text));
      } else {
        setAiReply(
          `Toffee AI offline fallback for ${styleCode} (${styleName}):\n` +
            `• Use + Silhouettes for full parametric chest/length resizing in cm or in.\n` +
            `• Use Object -> Seam Allowance / Grainline / Notch for production markers.\n` +
            `• Use File -> Export BOM or More -> Export Suite for SVG, DXF, and Tech Pack output.`
        );
      }
    } catch {
      setAiReply(
        `Toffee AI offline guide for ${styleCode} (${styleName}):\n` +
          `• Check + Silhouettes for parametric Front/Back block updates.\n` +
          `• Right-click any zone (Canvas, Object, Ruler, Tool Rail, Dock Tabs) for context actions.`
      );
    } finally {
      setAiLoading(false);
    }
  }

  const overlayBg = "bg-black/60 backdrop-blur-xs";
  const modalSurface = isLightTheme
    ? "border-[#cfc6b6] bg-[#faf8f5] text-[#1d211e]"
    : "border-slate-700 bg-[#181b20] text-slate-100";
  const cardSurface = isLightTheme
    ? "border-[#dcd5c7] bg-white text-[#1d211e]"
    : "border-slate-800 bg-[#20242b] text-slate-100";
  const mutedText = isLightTheme ? "text-[#5d554b]" : "text-slate-400";
  const tabIdle = isLightTheme
    ? "border-[#cfc6b6] bg-white text-[#4a4339] hover:bg-[#efe9dd]"
    : "border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800";
  const tabActive = isLightTheme
    ? "border-[#2f4538] bg-[#2f4538] text-white font-semibold"
    : "border-amber-500 bg-amber-500 text-slate-950 font-semibold";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AlgoSketch Help and Toffee AI Guide"
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${overlayBg}`}
    >
      <div
        className={`flex max-h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border shadow-2xl ${modalSurface}`}
      >
        <div className="flex items-center justify-between border-b border-slate-500/20 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded border border-amber-500/40 bg-amber-500/20 text-xs font-bold text-amber-500">
              ?
            </span>
            <div>
              <h2 className="text-sm font-bold">
                AlgoSketch Help Center &amp; Toffee AI Design Guide
              </h2>
              <p className={`text-[11px] ${mutedText}`}>
                Active Style: {styleCode} • {styleName} ({fabricGsm} GSM)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`rounded border px-2.5 py-1 text-xs font-semibold ${tabIdle}`}
          >
            Close (Esc)
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-slate-500/20 px-4 py-2">
          {(
            [
              { id: "GUIDE", label: "Workspace & Tools Guide" },
              { id: "WORKFLOWS", label: "Step-by-Step Workflows" },
              { id: "SHORTCUTS", label: "Shortcuts & Hover Zones" },
              { id: "TOFFEE_AI", label: "Ask Toffee AI" },
            ] as Array<{ id: HelpModalTab; label: string }>
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`rounded-md border px-3 py-1 text-xs transition ${
                activeTab === t.id ? tabActive : tabIdle
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4 text-xs">
          {activeTab === "GUIDE" && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className={`rounded-lg border p-3 space-y-1.5 ${cardSurface}`}>
                <div className="font-bold text-amber-500">
                  1. Artboards &amp; Parametric Silhouettes
                </div>
                <p className={mutedText}>
                  Switch between <strong>Front Flat</strong> and{" "}
                  <strong>Back Flat</strong> artboards at the top-left of the
                  canvas. Use <strong>+ Silhouettes</strong> to load 296+ base
                  garment blocks and drive full parametric resizing in{" "}
                  <code>cm</code> or <code>in</code>.
                </p>
              </div>
              <div className={`rounded-lg border p-3 space-y-1.5 ${cardSurface}`}>
                <div className="font-bold text-amber-500">
                  2. Vector Pen, Curves &amp; Anchor Editing
                </div>
                <p className={mutedText}>
                  Use <strong>Select (V)</strong> to move/scale objects and{" "}
                  <strong>Direct Select (A)</strong> to pull individual vector
                  anchor nodes and Bézier handles. Toggle{" "}
                  <strong>Mirror (Alt+M)</strong> to draft symmetrical garments
                  automatically.
                </p>
              </div>
              <div className={`rounded-lg border p-3 space-y-1.5 ${cardSurface}`}>
                <div className="font-bold text-amber-500">
                  3. CAD Marks, Seam Allowances &amp; POMs
                </div>
                <p className={mutedText}>
                  Add <strong>Seam Allowances</strong>,{" "}
                  <strong>Grainlines</strong>, <strong>Notches</strong>, and{" "}
                  <strong>POM Dimensions</strong> from the{" "}
                  <strong>Object</strong> and <strong>Type</strong> menus or
                  Right Dock <strong>POM</strong> tab.
                </p>
              </div>
              <div className={`rounded-lg border p-3 space-y-1.5 ${cardSurface}`}>
                <div className="font-bold text-amber-500">
                  4. Layers, Swatches &amp; Tech Pack Export
                </div>
                <p className={mutedText}>
                  Manage stacking order, visibility, locks, and grouping in the{" "}
                  <strong>Layers</strong> tab. Export production-ready{" "}
                  <strong>SVG</strong>, <strong>DXF</strong>,{" "}
                  <strong>PNG</strong>, <strong>JSON</strong>, or{" "}
                  <strong>BOM / Tech Pack</strong> from <strong>File</strong>{" "}
                  or <strong>More</strong>.
                </p>
              </div>
            </div>
          )}

          {activeTab === "WORKFLOWS" && (
            <div className="space-y-3">
              {GUIDED_WORKFLOWS.map((wf) => (
                <div
                  key={wf.title}
                  className={`rounded-lg border p-3 space-y-2 ${cardSurface}`}
                >
                  <div className="font-bold text-amber-500">{wf.title}</div>
                  <ol className={`list-decimal space-y-1 pl-4 ${mutedText}`}>
                    {wf.steps.map((st, idx) => (
                      <li key={idx}>{st}</li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          )}

          {activeTab === "SHORTCUTS" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold">Keyboard Shortcuts</span>
                <input
                  type="text"
                  value={shortcutQuery}
                  onChange={(e) => setShortcutQuery(e.target.value)}
                  placeholder="Filter shortcuts (e.g., Undo, Alt, Select)..."
                  className={`w-64 rounded border px-2.5 py-1 text-xs ${cardSurface}`}
                />
              </div>
              <div className={`overflow-hidden rounded-lg border ${cardSurface}`}>
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-500/20 opacity-75">
                    <tr>
                      <th className="px-3 py-2">Shortcut</th>
                      <th className="px-3 py-2">Action</th>
                      <th className="px-3 py-2">Menu / Group</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-500/15">
                    {filteredShortcuts.map((s) => (
                      <tr key={s.keys + s.action}>
                        <td className="px-3 py-1.5 font-mono font-semibold text-amber-500">
                          {s.keys}
                        </td>
                        <td className="px-3 py-1.5">{s.action}</td>
                        <td className={`px-3 py-1.5 ${mutedText}`}>
                          {s.category}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-2">
                <div className="font-bold">
                  Context-Aware Right-Click Hover Zones
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {HOVER_ZONES.map((hz) => (
                    <div
                      key={hz.zone}
                      className={`rounded-lg border p-2.5 ${cardSurface}`}
                    >
                      <div className="font-semibold text-amber-500">
                        {hz.zone}
                      </div>
                      <div className={`mt-0.5 text-[11px] ${mutedText}`}>
                        {hz.actions}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "TOFFEE_AI" && (
            <div className="space-y-3">
              <div className={`rounded-lg border p-3 space-y-2 ${cardSurface}`}>
                <div className="font-bold text-amber-500">
                  Toffee AI — Context-Aware AlgoSketch Assistant
                </div>
                <p className={mutedText}>
                  Ask Toffee AI how to use any AlgoSketch tool or get print,
                  embroidery, trim, and wash recommendations tailored to{" "}
                  <strong>
                    {styleCode} ({styleName})
                  </strong>
                  .
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[
                    `How do I resize ${styleName} parametrically and export DXF?`,
                    `Suggest print techniques & screen count for ${fabricGsm} GSM ${fabricSpec}`,
                    `Recommend trims, stitch types & wash finish for ${buyerBrand}`,
                  ].map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => void askToffeeDesignGuide(sample)}
                      className={`rounded border px-2.5 py-1 text-[11px] transition ${tabIdle}`}
                    >
                      {sample}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={aiQuestion}
                    onChange={(e) => setAiQuestion(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        void askToffeeDesignGuide(aiQuestion);
                      }
                    }}
                    placeholder="Ask Toffee AI about AlgoSketch tools, prints, trims, or tech pack export..."
                    className={`flex-1 rounded border px-3 py-1.5 text-xs ${cardSurface}`}
                  />
                  <button
                    type="button"
                    disabled={aiLoading || !aiQuestion.trim()}
                    onClick={() => void askToffeeDesignGuide(aiQuestion)}
                    className={`rounded border px-3 py-1.5 text-xs disabled:opacity-40 ${tabActive}`}
                  >
                    {aiLoading ? "Thinking..." : "Ask Toffee AI"}
                  </button>
                </div>
              </div>

              {aiReply && (
                <div
                  className={`whitespace-pre-wrap rounded-lg border p-3 text-xs leading-relaxed ${cardSurface}`}
                >
                  {aiReply}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
