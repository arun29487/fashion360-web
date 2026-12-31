"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  SKETCH_TOOLS_107,
  SketchToolId,
  TOOL_GROUP_LABELS,
  ToolGroupId,
} from "./sketchTypes";

interface AlgoSketchToolRailProps {
  activeTool: SketchToolId;
  onSelectTool: (tool: SketchToolId) => void;
  isLightTheme?: boolean;
}

const GROUP_ORDER: ("ALL" | ToolGroupId)[] = [
  "ALL",
  "SELECTION_TRANSFORM",
  "VECTOR_CURVES",
  "GARMENT_BLOCKS",
  "SEAM_STITCH_PATTERN",
  "TRIM_ARTWORK_COLOR",
  "POM_GRADING",
  "VIEW_ARTBOARD",
];

function toolBadgeText(id: SketchToolId, label: string): string {
  if (id === "select") return "V";
  if (id === "direct_select") return "A";
  if (id === "pen") return "P";
  if (id === "curvature") return "CV";
  if (id === "pencil") return "N";
  if (id === "line") return "/";
  if (id === "arc") return "ARC";
  if (id === "rect") return "R";
  if (id === "rounded_rect") return "RR";
  if (id === "ellipse") return "O";
  if (id === "polygon") return "PLY";
  if (id === "star") return "STR";
  if (id === "stitch") return "ST";
  if (id === "seam_allowance") return "SA";
  if (id === "grainline") return "GL";
  if (id === "notch") return "NTC";
  if (id === "eyedropper") return "I";
  if (id === "dimension_pom") return "POM";
  if (id === "type") return "T";
  if (id === "pan") return "H";
  if (id === "zoom") return "Z";
  return label
    .split(/[\s/]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export default function AlgoSketchToolRail({
  activeTool,
  onSelectTool,
  isLightTheme = false,
}: AlgoSketchToolRailProps) {
  const railRef = useRef<HTMLElement | null>(null);
  const [railWidth, setRailWidth] = useState<number>(200);
  const [query, setQuery] = useState<string>("");
  const [selectedGroup, setSelectedGroup] = useState<"ALL" | ToolGroupId>("ALL");
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [manualLabelMode, setManualLabelMode] = useState<
    "AUTO" | "LABELS" | "ICONS"
  >("AUTO");

  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    setRailWidth(el.clientWidth || 200);
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setRailWidth(Math.round(entry.contentRect.width));
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const showLabels =
    manualLabelMode === "LABELS"
      ? true
      : manualLabelMode === "ICONS"
      ? false
      : railWidth >= 125;

  const visibleTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SKETCH_TOOLS_107.filter((t) => {
      const groupOk = selectedGroup === "ALL" || t.group === selectedGroup;
      if (!groupOk) return false;
      if (!q) return true;
      return (
        t.label.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        (t.shortcut && t.shortcut.toLowerCase().includes(q))
      );
    });
  }, [query, selectedGroup]);

  const railBg = isLightTheme
    ? "bg-[#f2eee4] border-[#d8d0c1] text-[#1d211e]"
    : "bg-slate-900 border-slate-800 text-slate-100";
  const inputBg = isLightTheme
    ? "bg-white border-[#bfb6a4] text-[#1d211e] placeholder:text-[#786f63]"
    : "bg-slate-950 border-slate-700 text-slate-100 placeholder:text-slate-500";
  const inactiveBtn = isLightTheme
    ? "bg-white border-[#d5cec0] text-[#262b27] hover:bg-[#e7e0d0]"
    : "bg-slate-950/70 border-slate-800 text-slate-300 hover:bg-slate-800";
  const activeBtn = isLightTheme
    ? "bg-[#2f4538] border-[#2f4538] text-white"
    : "bg-amber-500 border-amber-400 text-slate-950";

  return (
    <aside
      ref={railRef}
      aria-label="CAD & Pattern Tools"
      className={`flex h-full w-full min-h-0 flex-col border-r font-sans text-[11px] font-medium ${railBg}`}
    >
      <div className="shrink-0 space-y-1 border-b border-slate-500/20 p-1">
        <div
          className={`flex h-7 w-full items-center justify-center rounded border px-1.5 text-center text-[11px] font-semibold ${inactiveBtn}`}
          title="All active CAD, seam, trim, and POM tools (silhouette blocks managed via +300 Silhouettes)"
        >
          Tools ({SKETCH_TOOLS_107.length})
        </div>

        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          title="Filter or toggle tool labels"
          className={`h-7 w-full rounded border px-1.5 text-center text-[11px] font-medium ${
            showFilters ? activeBtn : inactiveBtn
          }`}
        >
          {showFilters ? "Close" : "Filter"}
        </button>

        {showFilters && (
          <>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search..."
              className={`h-7 w-full rounded border px-1.5 text-[11px] font-normal outline-none ${inputBg}`}
            />
            <select
              value={selectedGroup}
              onChange={(e) =>
                setSelectedGroup(e.target.value as "ALL" | ToolGroupId)
              }
              aria-label="Filter tool group"
              className={`h-7 w-full rounded border px-1 text-[11px] font-normal outline-none ${inputBg}`}
            >
              {GROUP_ORDER.map((grp) => (
                <option key={grp} value={grp}>
                  {grp === "ALL" ? "All Groups" : TOOL_GROUP_LABELS[grp]}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() =>
                setManualLabelMode((prev) =>
                  prev === "AUTO" ? (showLabels ? "ICONS" : "LABELS") : "AUTO"
                )
              }
              className={`h-7 w-full rounded border px-1.5 text-center text-[11px] font-medium ${inactiveBtn}`}
            >
              {showLabels ? "Icons Only" : "Show Names"}
            </button>
          </>
        )}
      </div>

      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-1">
        {visibleTools.length === 0 ? (
          <div className="py-6 text-center text-[11px] opacity-65">No match</div>
        ) : (
          visibleTools.map((t) => {
            const isActive = activeTool === t.id;
            const badge = toolBadgeText(t.id, t.label);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTool(t.id)}
                title={`${t.label}${t.shortcut ? ` (${t.shortcut})` : ""}`}
                className={`flex h-7 w-full items-center gap-2 rounded border px-1.5 text-[11px] font-medium transition ${
                  isActive ? activeBtn : inactiveBtn
                } ${showLabels ? "justify-start text-left" : "justify-center"}`}
              >
                <span
                  className={`inline-flex h-5 w-7 shrink-0 items-center justify-center rounded text-[11px] font-medium ${
                    isActive ? "bg-white/15" : "bg-black/5"
                  }`}
                >
                  {badge}
                </span>
                {showLabels && (
                  <span className="min-w-0 flex-1 truncate text-[11px] font-medium">
                    {t.label}
                  </span>
                )}
                {showLabels && t.shortcut && (
                  <span className="shrink-0 text-[11px] font-normal opacity-65">
                    {t.shortcut}
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}