"use client";

import React, { useMemo, useState } from "react";
import { AlgoSketchToolIcon } from "./AlgoSketchToolIcon";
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

const CORE_ILLUSTRATOR_TOOLS: SketchToolId[] = [
  "select",
  "direct_select",
  "lasso_select",
  "magic_wand_select",
  "pen",
  "pencil",
  "curvature",
  "stitch",
  "seam_allowance",
  "grainline",
  "notch",
  "rect",
  "rounded_rect",
  "ellipse",
  "polygon",
  "line",
  "arc",
  "rotate",
  "reflect_copy",
  "scale",
  "scissors",
  "knife",
  "join",
  "shape_builder",
  "dimension_pom",
  "type",
  "eyedropper",
  "colorway_swap",
  "pan",
  "zoom",
  "snap_toggle",
  "mirror_toggle",
];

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

export default function AlgoSketchToolRail({
  activeTool,
  onSelectTool,
  isLightTheme = false,
}: AlgoSketchToolRailProps) {
  const [showAllTools, setShowAllTools] = useState<boolean>(false);
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [query, setQuery] = useState<string>("");
  const [selectedGroup, setSelectedGroup] = useState<"ALL" | ToolGroupId>("ALL");

  const toolById = useMemo(() => {
    const map = new Map<SketchToolId, (typeof SKETCH_TOOLS_107)[number]>();
    for (const tool of SKETCH_TOOLS_107) {
      map.set(tool.id, tool);
    }
    return map;
  }, []);

  const coreTools = useMemo(() => {
    return CORE_ILLUSTRATOR_TOOLS.map((id) => toolById.get(id)).filter(
      (item): item is NonNullable<typeof item> => Boolean(item)
    );
  }, [toolById]);

  const displayedTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    const source = showAllTools || q || selectedGroup !== "ALL"
      ? SKETCH_TOOLS_107
      : coreTools;

    return source.filter((t) => {
      const groupOk = selectedGroup === "ALL" || t.group === selectedGroup;
      if (!groupOk) return false;
      if (!q) return true;
      return (
        t.label.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        (t.shortcut && t.shortcut.toLowerCase().includes(q))
      );
    });
  }, [coreTools, query, selectedGroup, showAllTools]);

  const railBg = isLightTheme
    ? "bg-[#f3efe6] border-[#d8d0c1] text-[#1d211e]"
    : "bg-slate-900 border-slate-800 text-slate-100";
  const mutedText = isLightTheme ? "text-[#6d6559]" : "text-slate-400";
  const inputBg = isLightTheme
    ? "bg-white border-[#bfb6a4] text-[#1d211e] placeholder:text-[#786f63]"
    : "bg-slate-950 border-slate-700 text-slate-100 placeholder:text-slate-500";
  const inactiveBtn = isLightTheme
    ? "bg-white border-[#d5cec0] text-[#262b27] hover:bg-[#e7e0d0]"
    : "bg-slate-950/70 border-slate-800 text-slate-300 hover:bg-slate-800";
  const activeBtn = isLightTheme
    ? "bg-[#2f4538] border-[#2f4538] text-white"
    : "bg-emerald-600 border-emerald-500 text-white";

  const activeToolObj = toolById.get(activeTool);

  return (
    <aside
      aria-label="CAD & Pattern Tools"
      className={`flex h-full w-full min-h-0 flex-col border-r font-sans text-[11px] font-medium ${railBg}`}
    >
      <div className="shrink-0 space-y-1 border-b border-slate-500/20 p-1">
        <div className="grid grid-cols-2 gap-1">
          <button
            type="button"
            onClick={() => setShowAllTools((v) => !v)}
            title="Toggle Core Illustrator Tools vs All CAD Tools"
            className={`h-6 truncate rounded border px-1 text-[10px] font-semibold transition ${
              showAllTools ? activeBtn : inactiveBtn
            }`}
          >
            {showAllTools ? "Core" : "All"}
          </button>

          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            title="Search or filter tools"
            className={`h-6 truncate rounded border px-1 text-[10px] font-medium transition ${
              showFilters ? activeBtn : inactiveBtn
            }`}
          >
            {showFilters ? "Hide" : "Find"}
          </button>
        </div>

        {showFilters && (
          <div className="space-y-1 pt-0.5">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tool..."
              className={`h-6 w-full rounded border px-1.5 text-[10px] font-normal outline-none ${inputBg}`}
            />
            <select
              value={selectedGroup}
              onChange={(e) =>
                setSelectedGroup(e.target.value as "ALL" | ToolGroupId)
              }
              aria-label="Filter tool group"
              className={`h-6 w-full rounded border px-1 text-[10px] font-normal outline-none ${inputBg}`}
            >
              {GROUP_ORDER.map((grp) => (
                <option key={grp} value={grp}>
                  {grp === "ALL" ? "All Groups" : TOOL_GROUP_LABELS[grp]}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-1 py-1.5">
        {displayedTools.length === 0 ? (
          <div className="py-4 text-center text-[10px] opacity-65">
            No match
          </div>
        ) : (
          <div className="grid grid-cols-2 justify-items-center gap-1">
            {displayedTools.map((t) => {
              const isActive = activeTool === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTool(t.id)}
                  aria-label={t.label}
                  title={`${t.label}${t.shortcut ? ` (${t.shortcut})` : ""}`}
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition hover:scale-105 ${
                    isActive
                      ? "bg-emerald-600/20 ring-2 ring-emerald-500"
                      : "hover:bg-slate-500/10"
                  }`}
                >
                  <AlgoSketchToolIcon
                    toolId={t.id}
                    group={t.group}
                    size={20}
                    active={isActive}
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-slate-500/20 px-1 py-2">
        <div className="flex items-center justify-center">
          <div className="relative h-6 w-6">
            <div className="h-4 w-4 rounded-[3px] border border-white/60 bg-amber-400 shadow-xs" />
            <div className="absolute bottom-0 right-0 h-4 w-4 rounded-[3px] border border-white/60 bg-sky-500 shadow-xs" />
          </div>
        </div>
        {activeToolObj && (
          <div
            className={`mt-1 truncate px-0.5 text-center text-[9px] leading-tight ${mutedText}`}
            title={activeToolObj.label}
          >
            {activeToolObj.label.replace(" Tool", "")}
          </div>
        )}
      </div>
    </aside>
  );
}