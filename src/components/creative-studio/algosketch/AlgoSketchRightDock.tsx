"use client";

import React, { useMemo, useState } from "react";
import { ArrangeDirection } from "./groupLayerOps";
import {
  DEFAULT_SWATCH_SPECS,
  FabricSwatchSpec,
  GarmentShape,
  PomGradeRow,
  StyleGraph,
} from "./sketchTypes";

type DockTab = "PROPERTIES" | "LAYERS" | "SWATCHES" | "POM_TECH";

export interface StudioLayerItem {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
}

interface AlgoSketchRightDockProps {
  styleGraph: StyleGraph;
  shapes: GarmentShape[];
  selectedIds: string[];
  layers?: StudioLayerItem[];
  onCreateLayer?: (name: string) => string | void;
  onRenameLayer?: (layerId: string, name: string) => void;
  onToggleLayerVisibility?: (layerId: string) => void;
  onToggleLayerLock?: (layerId: string) => void;
  onAssignShapesToLayer?: (shapeIds: string[], layerId: string) => void;
  seamAllowanceCmById?: Record<string, number>;
  onToggleSeamAllowance?: (id: string, enabled: boolean, cm?: number) => void;
  onSelectShape: (id: string | null, additive?: boolean) => void;
  onUpdateShape: (id: string, patch: Partial<GarmentShape>) => void;
  onApplySwatch: (swatch: FabricSwatchSpec) => void;
  onAddPomRow: (row: PomGradeRow) => void;
  onGroupSelected?: () => void;
  onUngroupSelected?: () => void;
  onArrangeSelected?: (direction: ArrangeDirection) => void;
  isLightTheme?: boolean;
}

const DEFAULT_STUDIO_LAYERS: StudioLayerItem[] = [
  { id: "layer-base-block", name: "Base Pattern Block", visible: true, locked: false },
  { id: "layer-silhouette-trace", name: "Silhouette & CAD Flats", visible: true, locked: false },
  { id: "layer-stitch-trim", name: "Stitch, Seam & Trim", visible: true, locked: false },
];

export default function AlgoSketchRightDock({
  styleGraph,
  shapes,
  selectedIds,
  layers: externalLayers,
  onCreateLayer,
  onRenameLayer,
  onToggleLayerVisibility,
  onToggleLayerLock,
  onAssignShapesToLayer,
  seamAllowanceCmById = {},
  onToggleSeamAllowance,
  onSelectShape,
  onUpdateShape,
  onApplySwatch,
  onAddPomRow,
  onGroupSelected,
  onUngroupSelected,
  onArrangeSelected,
  isLightTheme = false,
}: AlgoSketchRightDockProps) {
  const [activeTab, setActiveTab] = useState<DockTab>("PROPERTIES");
  const [localLayers, setLocalLayers] = useState<StudioLayerItem[]>(
    DEFAULT_STUDIO_LAYERS
  );
  const [activeLayerId, setActiveLayerId] = useState<string>("layer-base-block");
  const [newLayerName, setNewLayerName] = useState<string>("");
  const [editingLayerId, setEditingLayerId] = useState<string | null>(null);
  const [editingLayerName, setEditingLayerName] = useState<string>("");

  const [pomCode, setPomCode] = useState<string>("HPS_LEN");
  const [pomDesc, setPomDesc] = useState<string>("High Point Shoulder to Hem");
  const [pomBaseCm, setPomBaseCm] = useState<string>("70");
  const [pomTolCm, setPomTolCm] = useState<string>("1.0");

  const resolvedLayers = useMemo<StudioLayerItem[]>(() => {
    const base =
      externalLayers && externalLayers.length > 0 ? externalLayers : localLayers;
    const knownIds = new Set(base.map((l) => l.id));
    const extras: StudioLayerItem[] = [];

    for (const sh of shapes) {
      const lid = sh.layerId || "layer-base-block";
      if (!knownIds.has(lid)) {
        knownIds.add(lid);
        extras.push({
          id: lid,
          name: lid.replace(/^layer-/, "").replaceAll("-", " "),
          visible: true,
          locked: false,
        });
      }
    }

    return [...base, ...extras];
  }, [externalLayers, localLayers, shapes]);

  const primaryShape = shapes.find((s) => s.id === selectedIds[0]) ?? null;
  const hasGroupedSelection = shapes.some(
    (s) => selectedIds.includes(s.id) && Boolean(s.groupId)
  );
  const swatches =
    styleGraph.swatches.length > 0 ? styleGraph.swatches : DEFAULT_SWATCH_SPECS;

  const dockClass = isLightTheme
    ? "border-[#dcd5c7] bg-[#faf7f2] text-[#1d211e]"
    : "border-slate-800 bg-slate-950 text-slate-100";
  const tabIdle = isLightTheme
    ? "text-[#5d554b] hover:bg-[#efe9dd]"
    : "text-slate-400 hover:bg-slate-900";
  const tabActive = isLightTheme
    ? "border-b-2 border-[#2f4538] font-bold text-[#1d211e]"
    : "border-b-2 border-emerald-500 font-bold text-white";
  const cardClass = isLightTheme
    ? "border-[#e2dbd0] bg-[#ffffff]"
    : "border-slate-800 bg-slate-900/70";
  const inputClass = isLightTheme
    ? "border-[#cfc6b6] bg-[#f7f4ee] text-[#1d211e]"
    : "border-slate-700 bg-slate-950 text-slate-100";

  function handleAddLayer(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newLayerName.trim() || `Layer ${resolvedLayers.length + 1}`;
    if (onCreateLayer) {
      const createdId = onCreateLayer(trimmed);
      if (typeof createdId === "string" && createdId) {
        setActiveLayerId(createdId);
      }
    } else {
      const id = `layer-${Date.now()}`;
      setLocalLayers((prev) => [
        ...prev,
        { id, name: trimmed, visible: true, locked: false },
      ]);
      setActiveLayerId(id);
    }
    setNewLayerName("");
  }

  function handleCommitLayerRename(layerId: string) {
    const trimmed = editingLayerName.trim();
    if (trimmed) {
      if (onRenameLayer) {
        onRenameLayer(layerId, trimmed);
      } else {
        setLocalLayers((prev) =>
          prev.map((l) => (l.id === layerId ? { ...l, name: trimmed } : l))
        );
      }
    }
    setEditingLayerId(null);
    setEditingLayerName("");
  }

  function handleLayerVisibility(layer: StudioLayerItem) {
    const nextVisible = !layer.visible;
    if (onToggleLayerVisibility) {
      onToggleLayerVisibility(layer.id);
    } else {
      setLocalLayers((prev) =>
        prev.map((l) => (l.id === layer.id ? { ...l, visible: nextVisible } : l))
      );
    }
    for (const sh of shapes) {
      if ((sh.layerId || "layer-base-block") === layer.id) {
        onUpdateShape(sh.id, { visible: nextVisible });
      }
    }
  }

  function handleLayerLock(layer: StudioLayerItem) {
    const nextLocked = !layer.locked;
    if (onToggleLayerLock) {
      onToggleLayerLock(layer.id);
    } else {
      setLocalLayers((prev) =>
        prev.map((l) => (l.id === layer.id ? { ...l, locked: nextLocked } : l))
      );
    }
    for (const sh of shapes) {
      if ((sh.layerId || "layer-base-block") === layer.id) {
        onUpdateShape(sh.id, { locked: nextLocked });
      }
    }
  }

  function handleAssignSelectedToLayer(targetLayerId: string) {
    setActiveLayerId(targetLayerId);
    if (selectedIds.length === 0) return;
    if (onAssignShapesToLayer) {
      onAssignShapesToLayer(selectedIds, targetLayerId);
      return;
    }
    for (const id of selectedIds) {
      onUpdateShape(id, { layerId: targetLayerId });
    }
  }

  function handleCreatePom(e: React.FormEvent) {
    e.preventDefault();
    const base = Number(pomBaseCm) || 0;
    const tol = Math.max(0.1, Number(pomTolCm) || 0.5);
    const code = pomCode.trim() || "POM_CUSTOM";
    onAddPomRow({
      pomCode: code,
      description: pomDesc.trim() || "Garment Measurement",
      toleranceCm: tol,
      baseSizeCm: base,
      gradedSizesCm: {
        S: Number((base - 2).toFixed(1)),
        M: base,
        L: Number((base + 2).toFixed(1)),
        XL: Number((base + 4).toFixed(1)),
      },
    });
  }

  const primarySaCm = primaryShape ? seamAllowanceCmById[primaryShape.id] : undefined;
  const isSaOn = typeof primarySaCm === "number" && primarySaCm > 0;

  return (
    <aside
      aria-label="Silhouette Studio Inspector Dock"
      className={`flex h-full min-h-0 w-72 shrink-0 flex-col border-l text-xs ${dockClass}`}
    >
      <div className="grid shrink-0 grid-cols-4 border-b border-slate-500/20">
        {(
          [
            { id: "PROPERTIES", label: "Props" },
            { id: "LAYERS", label: `Layers (${resolvedLayers.length})` },
            { id: "SWATCHES", label: "Swatch" },
            { id: "POM_TECH", label: "POM" },
          ] as Array<{ id: DockTab; label: string }>
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-1.5 py-2 text-center text-[11px] transition ${
              activeTab === t.id ? tabActive : tabIdle
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
        {activeTab === "PROPERTIES" && (
          <div className={`space-y-2.5 rounded-lg border p-3 ${cardClass}`}>
            <div className="font-bold">
              {styleGraph.styleCode} &middot; {styleGraph.styleName}
            </div>
            <div className="text-[11px] opacity-75">
              SAM: {styleGraph.samMinutes}m &bull; Target FOB: Rs. {styleGraph.fobCostInr} &bull; Cycle: {styleGraph.targetCycleDays}d
            </div>
            {primaryShape ? (
              <div className="space-y-2.5 border-t border-slate-500/20 pt-2.5">
                <div className="font-semibold">Selected: {primaryShape.name}</div>
                <label className="block text-[11px]">
                  <span className="block opacity-70">Assigned Layer</span>
                  <select
                    value={primaryShape.layerId || "layer-base-block"}
                    onChange={(e) =>
                      onUpdateShape(primaryShape.id, { layerId: e.target.value })
                    }
                    className={`mt-0.5 w-full rounded border px-2 py-1 text-[11px] ${inputClass}`}
                  >
                    {resolvedLayers.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </label>
                {primaryShape.groupId && (
                  <div className="font-mono text-[10px] text-amber-400">
                    Group: {primaryShape.groupId}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-[11px]">
                    <span className="block opacity-70">X</span>
                    <input
                      type="number"
                      value={Math.round(primaryShape.x ?? 0)}
                      onChange={(e) =>
                        onUpdateShape(primaryShape.id, { x: Number(e.target.value) || 0 })
                      }
                      className={`mt-0.5 w-full rounded border px-2 py-1 font-mono ${inputClass}`}
                    />
                  </label>
                  <label className="text-[11px]">
                    <span className="block opacity-70">Y</span>
                    <input
                      type="number"
                      value={Math.round(primaryShape.y ?? 0)}
                      onChange={(e) =>
                        onUpdateShape(primaryShape.id, { y: Number(e.target.value) || 0 })
                      }
                      className={`mt-0.5 w-full rounded border px-2 py-1 font-mono ${inputClass}`}
                    />
                  </label>
                  <label className="text-[11px]">
                    <span className="block opacity-70">Width</span>
                    <input
                      type="number"
                      value={Math.round(primaryShape.w ?? 0)}
                      onChange={(e) =>
                        onUpdateShape(primaryShape.id, { w: Number(e.target.value) || 0 })
                      }
                      className={`mt-0.5 w-full rounded border px-2 py-1 font-mono ${inputClass}`}
                    />
                  </label>
                  <label className="text-[11px]">
                    <span className="block opacity-70">Height</span>
                    <input
                      type="number"
                      value={Math.round(primaryShape.h ?? 0)}
                      onChange={(e) =>
                        onUpdateShape(primaryShape.id, { h: Number(e.target.value) || 0 })
                      }
                      className={`mt-0.5 w-full rounded border px-2 py-1 font-mono ${inputClass}`}
                    />
                  </label>
                </div>

                {onToggleSeamAllowance && (
                  <div className="space-y-1.5 border-t border-slate-500/20 pt-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium opacity-80">
                        Seam Allowance
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onToggleSeamAllowance(
                            primaryShape.id,
                            !isSaOn,
                            isSaOn ? 0 : 1.0
                          )
                        }
                        className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${
                          isSaOn
                            ? "border-emerald-600 bg-emerald-700 text-white"
                            : inputClass
                        }`}
                      >
                        {isSaOn ? "On" : "Off"}
                      </button>
                    </div>
                    {isSaOn && (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={0.2}
                          max={5}
                          step={0.1}
                          value={primarySaCm}
                          onChange={(e) =>
                            onToggleSeamAllowance(
                              primaryShape.id,
                              true,
                              Math.max(0.2, Number(e.target.value) || 1.0)
                            )
                          }
                          className={`w-20 rounded border px-2 py-1 font-mono text-[11px] ${inputClass}`}
                        />
                        <span className="text-[10px] opacity-75">cm offset</span>
                        {[0.6, 1.0, 2.0].map((presetCm) => (
                          <button
                            key={presetCm}
                            type="button"
                            onClick={() =>
                              onToggleSeamAllowance(primaryShape.id, true, presetCm)
                            }
                            className={`rounded border px-1.5 py-0.5 font-mono text-[10px] ${inputClass}`}
                          >
                            {presetCm}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-[11px] opacity-70">
                Click a pattern piece on the artboard or choose a tool on the left rail.
              </p>
            )}
          </div>
        )}

        {activeTab === "LAYERS" && (
          <div className="space-y-2.5">
            <form onSubmit={handleAddLayer} className={`space-y-1.5 rounded-lg border p-2 ${cardClass}`}>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={newLayerName}
                  onChange={(e) => setNewLayerName(e.target.value)}
                  placeholder="New layer name..."
                  className={`min-w-0 flex-1 rounded border px-2 py-1 text-[11px] ${inputClass}`}
                />
                <button
                  type="submit"
                  className="rounded bg-emerald-700 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-emerald-600"
                >
                  + Layer
                </button>
              </div>
              {selectedIds.length > 0 && (
                <div className="flex items-center justify-between gap-1.5 pt-1 text-[10px]">
                  <span className="opacity-75">Assign {selectedIds.length} selected:</span>
                  <select
                    value={activeLayerId}
                    onChange={(e) => handleAssignSelectedToLayer(e.target.value)}
                    className={`rounded border px-1.5 py-0.5 text-[10px] ${inputClass}`}
                  >
                    {resolvedLayers.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </form>

            {(onGroupSelected || onUngroupSelected || onArrangeSelected) && (
              <div className={`space-y-1.5 rounded-lg border p-2 ${cardClass}`}>
                <div className="flex items-center gap-1.5">
                  {onGroupSelected && (
                    <button
                      type="button"
                      disabled={selectedIds.length < 2}
                      onClick={onGroupSelected}
                      className={`flex-1 rounded border px-2 py-1 text-[10px] font-semibold disabled:opacity-40 ${inputClass}`}
                    >
                      Group (Ctrl+G)
                    </button>
                  )}
                  {onUngroupSelected && (
                    <button
                      type="button"
                      disabled={!hasGroupedSelection}
                      onClick={onUngroupSelected}
                      className={`flex-1 rounded border px-2 py-1 text-[10px] font-semibold disabled:opacity-40 ${inputClass}`}
                    >
                      Ungroup
                    </button>
                  )}
                </div>

                {onArrangeSelected && (
                  <div className="grid grid-cols-4 gap-1">
                    {(
                      [
                        { dir: "BRING_TO_FRONT", label: "Front" },
                        { dir: "BRING_FORWARD", label: "Fwd" },
                        { dir: "SEND_BACKWARD", label: "Back" },
                        { dir: "SEND_TO_BACK", label: "Bottom" },
                      ] as Array<{ dir: ArrangeDirection; label: string }>
                    ).map((item) => (
                      <button
                        key={item.dir}
                        type="button"
                        disabled={selectedIds.length === 0}
                        onClick={() => onArrangeSelected(item.dir)}
                        className={`rounded border px-1 py-0.5 text-[10px] disabled:opacity-40 ${inputClass}`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {resolvedLayers.map((layer) => {
              const layerShapes = shapes.filter(
                (s) => (s.layerId || "layer-base-block") === layer.id
              );
              const isActiveLayer = activeLayerId === layer.id;

              return (
                <div
                  key={layer.id}
                  className={`space-y-1.5 rounded-lg border p-2 ${cardClass} ${
                    isActiveLayer ? "ring-1 ring-emerald-500/70" : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    {editingLayerId === layer.id ? (
                      <input
                        type="text"
                        value={editingLayerName}
                        autoFocus
                        onChange={(e) => setEditingLayerName(e.target.value)}
                        onBlur={() => handleCommitLayerRename(layer.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleCommitLayerRename(layer.id);
                          if (e.key === "Escape") {
                            setEditingLayerId(null);
                            setEditingLayerName("");
                          }
                        }}
                        className={`min-w-0 flex-1 rounded border px-1.5 py-0.5 text-[11px] font-semibold ${inputClass}`}
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleAssignSelectedToLayer(layer.id)}
                        onDoubleClick={() => {
                          setEditingLayerId(layer.id);
                          setEditingLayerName(layer.name);
                        }}
                        title="Click to target layer (or assign selection); double-click to rename"
                        className="min-w-0 flex-1 truncate text-left font-bold"
                      >
                        {layer.name}{" "}
                        <span className="font-mono text-[10px] font-normal opacity-65">
                          ({layerShapes.length})
                        </span>
                      </button>
                    )}

                    <div className="flex items-center gap-1 text-[10px]">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingLayerId(layer.id);
                          setEditingLayerName(layer.name);
                        }}
                        className={`rounded border px-1.5 py-0.5 ${inputClass}`}
                      >
                        Rename
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLayerVisibility(layer)}
                        className={`rounded border px-1.5 py-0.5 ${inputClass}`}
                      >
                        {layer.visible ? "Eye" : "Off"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLayerLock(layer)}
                        className={`rounded border px-1.5 py-0.5 ${inputClass}`}
                      >
                        {layer.locked ? "Lock" : "Free"}
                      </button>
                    </div>
                  </div>

                  {layerShapes.length > 0 && (
                    <div className="space-y-1 border-t border-slate-500/15 pt-1.5 pl-1.5">
                      {layerShapes.map((sh) => {
                        const isSel = selectedIds.includes(sh.id);
                        return (
                          <div
                            key={sh.id}
                            className={`flex items-center justify-between rounded px-2 py-1 text-[11px] ${
                              isSel ? "bg-amber-500/15 ring-1 ring-amber-500" : "hover:bg-slate-500/10"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => onSelectShape(sh.id)}
                              className="min-w-0 flex-1 truncate text-left font-medium"
                            >
                              {sh.name}{" "}
                              <span className="font-mono text-[9px] opacity-60">
                                ({sh.kind})
                              </span>
                            </button>
                            <div className="ml-1.5 flex items-center gap-1 text-[9px]">
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateShape(sh.id, { visible: !sh.visible })
                                }
                                className={`rounded border px-1 py-0.5 ${inputClass}`}
                              >
                                {sh.visible ? "Eye" : "Off"}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateShape(sh.id, { locked: !sh.locked })
                                }
                                className={`rounded border px-1 py-0.5 ${inputClass}`}
                              >
                                {sh.locked ? "Lock" : "Free"}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "SWATCHES" && (
          <div className="space-y-2">
            {swatches.map((sw) => (
              <div
                key={sw.id}
                className={`flex items-center justify-between gap-2 rounded-lg border p-2.5 ${cardClass}`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-6 w-6 shrink-0 rounded border border-slate-500/40"
                    style={{ backgroundColor: sw.hex }}
                  />
                  <div>
                    <div className="font-semibold">{sw.name}</div>
                    <div className="font-mono text-[10px] opacity-75">
                      {sw.pantoneCode} &bull; {sw.gsm} GSM
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onApplySwatch(sw)}
                  className={`rounded border px-2 py-1 text-[10px] font-semibold ${inputClass}`}
                >
                  Apply
                </button>
              </div>
            ))}
          </div>
        )}

        {activeTab === "POM_TECH" && (
          <div className="space-y-3">
            <form onSubmit={handleCreatePom} className={`space-y-2 rounded-lg border p-2.5 ${cardClass}`}>
              <div className="font-semibold">Add POM Measurement</div>
              <input
                value={pomCode}
                onChange={(e) => setPomCode(e.target.value)}
                placeholder="POM Code (e.g. HPS_LEN)"
                className={`w-full rounded border px-2 py-1 font-mono text-[11px] ${inputClass}`}
              />
              <input
                value={pomDesc}
                onChange={(e) => setPomDesc(e.target.value)}
                placeholder="Measurement point"
                className={`w-full rounded border px-2 py-1 text-[11px] ${inputClass}`}
              />
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="number"
                  step="0.5"
                  value={pomBaseCm}
                  onChange={(e) => setPomBaseCm(e.target.value)}
                  placeholder="Base cm"
                  className={`w-full rounded border px-2 py-1 font-mono text-[11px] ${inputClass}`}
                />
                <input
                  type="number"
                  step="0.1"
                  value={pomTolCm}
                  onChange={(e) => setPomTolCm(e.target.value)}
                  placeholder="Tol +/- cm"
                  className={`w-full rounded border px-2 py-1 font-mono text-[11px] ${inputClass}`}
                />
              </div>
              <button
                type="submit"
                className="w-full rounded bg-emerald-700 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-600"
              >
                + Add POM Row
              </button>
            </form>

            <div className="space-y-1.5">
              {styleGraph.pomTable.map((row) => (
                <div key={row.pomCode} className={`rounded-lg border p-2 text-[11px] ${cardClass}`}>
                  <div className="flex justify-between font-semibold">
                    <span className="font-mono">{row.pomCode}</span>
                    <span>{row.baseSizeCm} cm (&plusmn;{row.toleranceCm})</span>
                  </div>
                  <div className="opacity-75">{row.description}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}