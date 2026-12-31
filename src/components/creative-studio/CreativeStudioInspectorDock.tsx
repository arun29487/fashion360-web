"use client";

import React from "react";
import { PANTONE_LIBRARY, VectorShape } from "./studioTypes";

export type RightInspectorTab = "Properties" | "Layers" | "Libraries";

interface CreativeStudioInspectorDockProps {
  rightTab: RightInspectorTab;
  onSelectTab: (tab: RightInspectorTab) => void;
  styleCode: string;
  fabricGsm: number;
  targetFobInr: number;
  shapes: VectorShape[];
}

export default function CreativeStudioInspectorDock({
  rightTab,
  onSelectTab,
  styleCode,
  fabricGsm,
  targetFobInr,
  shapes,
}: CreativeStudioInspectorDockProps) {
  return (
    <aside className="w-64 bg-[#1a1d23] border-l border-[#2c3038] flex flex-col shrink-0">
      <div className="flex items-center border-b border-[#2c3038] text-[11px]">
        {(["Properties", "Layers", "Libraries"] as RightInspectorTab[]).map(
          (tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => onSelectTab(tab)}
              className={`flex-1 py-2 text-center font-medium border-b-2 ${
                rightTab === tab
                  ? "border-amber-400 text-white bg-[#22262e]"
                  : "border-transparent text-[#9aa2b1] hover:text-white"
              }`}
            >
              {tab}
            </button>
          )
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 text-xs space-y-2.5">
        {rightTab === "Properties" && (
          <div className="space-y-2 text-[11px]">
            <div className="font-semibold text-white">
              Style &amp; Spec Properties
            </div>
            <div className="p-2 rounded bg-[#14171c] border border-[#2a2e38] space-y-1">
              <div className="text-[#9aa2b1]">
                Style Code: <span className="text-white">{styleCode}</span>
              </div>
              <div className="text-[#9aa2b1]">
                Fabric: <span className="text-white">{fabricGsm} GSM</span>
              </div>
              <div className="text-[#9aa2b1]">
                Target FOB:{" "}
                <span className="text-emerald-400">{targetFobInr}</span>
              </div>
              <div className="text-[#9aa2b1]">
                Shapes:{" "}
                <span className="text-amber-400 font-semibold">
                  {shapes.length}
                </span>
              </div>
            </div>
          </div>
        )}

        {rightTab === "Layers" && (
          <div className="space-y-1.5 text-[11px]">
            <div className="font-semibold text-white">
              Vector Shapes ({shapes.length})
            </div>
            {shapes.length === 0 ? (
              <div className="text-[#8b93a2] py-4 text-center">
                No vector shapes yet.
              </div>
            ) : (
              shapes.map((s) => (
                <div
                  key={s.id}
                  className="p-2 rounded bg-[#14171c] border border-[#2a2e38] flex items-center justify-between"
                >
                  <span className="truncate text-[#e6e8ec]">{s.name}</span>
                  <span
                    style={{ backgroundColor: s.stroke }}
                    className="w-3 h-3 rounded-full shrink-0"
                  />
                </div>
              ))
            )}
          </div>
        )}

        {rightTab === "Libraries" && (
          <div className="space-y-1.5 text-[11px]">
            <div className="font-semibold text-white">
              Pantone Swatch Library
            </div>
            {PANTONE_LIBRARY.map((sw) => (
              <div
                key={sw.code}
                className="p-1.5 rounded bg-[#14171c] border border-[#2a2e38] flex items-center gap-2"
              >
                <span
                  style={{ backgroundColor: sw.hex }}
                  className="w-4 h-4 rounded border border-white/20 shrink-0"
                />
                <span className="truncate">
                  {sw.code} — {sw.name}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}