"use client";

import React, { useMemo, useState } from "react";
import { getShapeBox } from "./canvasGeometry";
import {
  buildColorwayMatrix,
  DEFAULT_PRINT_REPEAT_CONFIG,
  FabricPatternKind,
  MotifFamilyId,
  PrintFinishId,
  PrintRepeatConfig,
  RepeatLayoutMode,
} from "./patternFillAndBrushes";
import { ArrangeDirection } from "./groupLayerOps";
import {
  DEFAULT_SWATCH_SPECS,
  FabricSwatchSpec,
  GarmentShape,
  LayerRoleTag,
  SymmetryAxis,
  BomLineItem,
  PomGradeRow,
  StyleGraph,
  StudioBlendMode,
} from "./sketchTypes";

type DockTab = "PROPERTIES" | "LAYERS" | "SWATCHES" | "POM_TECH" | "BOM";

export interface StudioLayerItem {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  role?: LayerRoleTag;
}

interface AlgoSketchRightDockProps {
  styleGraph: StyleGraph;
  shapes: GarmentShape[];
  selectedIds: string[];
  layers?: StudioLayerItem[];
  onCreateLayer?: (name: string, role?: LayerRoleTag) => string | void;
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
  onAddBomRow?: (row: BomLineItem) => void;
  onUpdateBomRow?: (rowId: string, patch: Partial<BomLineItem>) => void;
  onDeleteBomRow?: (rowId: string) => void;
  onGroupSelected?: () => void;
  onUngroupSelected?: () => void;
  onUngroupAllSelected?: () => void;
  onApplyColorwayTint?: (tintHex: string) => void;
  onArrangeSelected?: (direction: ArrangeDirection) => void;
  onCompoundKnockoutSelected?: () => void;
  onToggleIsolateGroup?: () => void;
  isGroupIsolated?: boolean;
  onSyncSymbolInstances?: () => void;
  onContextMenuTab?: (e: React.MouseEvent) => void;
  printRepeatConfig?: PrintRepeatConfig;
  onChangePrintRepeatConfig?: (next: PrintRepeatConfig) => void;
  isLightTheme?: boolean;
}

const PHASE2_LAYER_ROLES: Array<{ id: LayerRoleTag; label: string }> = [
  { id: "BASE_BLOCK", label: "Garment Base" },
  { id: "ARTWORK", label: "Vector/Artwork" },
  { id: "PRINT_FILL", label: "Fabric/Print Fill" },
  { id: "WASH_TEXTURE", label: "Wash & Texture Overlay" },
  { id: "EMBROIDERY_TRIM", label: "Embroidery & Trim" },
  { id: "TYPOGRAPHY", label: "Text & Typography" },
  { id: "ARTWORK", label: "Raster/Reference Image" },
  { id: "ANNOTATION", label: "Annotation/Dimension" },
  { id: "GUIDE", label: "Guide & Grid" },
];

const DEFAULT_STUDIO_LAYERS: StudioLayerItem[] = [
  {
    id: "layer-base-block",
    name: "Base Pattern Block",
    visible: true,
    locked: false,
    role: "BASE_BLOCK",
  },
  {
    id: "layer-silhouette-trace",
    name: "Silhouette & CAD Flats",
    visible: true,
    locked: false,
    role: "ARTWORK",
  },
  {
    id: "layer-stitch-trim",
    name: "Stitch, Seam & Trim",
    visible: true,
    locked: false,
    role: "EMBROIDERY_TRIM",
  },
];

function formatCmAndInches(val: number): string {
  const cmVal = Number.isFinite(val) ? val : 0;
  const inVal = cmVal / 2.54;
  return `${cmVal.toFixed(1)} cm / ${inVal.toFixed(2)} in`;
}

function getInspectorMetrics(sh: GarmentShape): {
  x: number;
  y: number;
  w: number;
  h: number;
} {
  if (sh.kind === "path" && sh.anchors && sh.anchors.length > 0) {
    const box = getShapeBox(sh);
    return {
      x: Math.round(box.left),
      y: Math.round(box.top),
      w: Math.max(1, Math.round(box.right - box.left)),
      h: Math.max(1, Math.round(box.bottom - box.top)),
    };
  }
  return {
    x: Math.round(sh.x ?? 0),
    y: Math.round(sh.y ?? 0),
    w: Math.round(sh.w ?? 0),
    h: Math.round(sh.h ?? 0),
  };
}

function applyInspectorMetricPatch(
  sh: GarmentShape,
  metric: "x" | "y" | "w" | "h",
  nextVal: number
): Partial<GarmentShape> {
  if (sh.kind === "path" && sh.anchors && sh.anchors.length > 0) {
    const box = getShapeBox(sh);
    const curW = Math.max(1, box.right - box.left);
    const curH = Math.max(1, box.bottom - box.top);

    if (metric === "x") {
      const dx = nextVal - box.left;
      return {
        anchors: sh.anchors.map((a) => ({
          ...a,
          point: { x: a.point.x + dx, y: a.point.y },
          handleIn: a.handleIn ? { x: a.handleIn.x + dx, y: a.handleIn.y } : undefined,
          handleOut: a.handleOut ? { x: a.handleOut.x + dx, y: a.handleOut.y } : undefined,
        })),
      };
    }

    if (metric === "y") {
      const dy = nextVal - box.top;
      return {
        anchors: sh.anchors.map((a) => ({
          ...a,
          point: { x: a.point.x, y: a.point.y + dy },
          handleIn: a.handleIn ? { x: a.handleIn.x, y: a.handleIn.y + dy } : undefined,
          handleOut: a.handleOut ? { x: a.handleOut.x, y: a.handleOut.y + dy } : undefined,
        })),
      };
    }

    if (metric === "w") {
      const targetW = Math.max(4, nextVal);
      const scaleX = targetW / curW;
      return {
        w: targetW,
        anchors: sh.anchors.map((a) => ({
          ...a,
          point: {
            x: box.left + (a.point.x - box.left) * scaleX,
            y: a.point.y,
          },
          handleIn: a.handleIn
            ? { x: box.left + (a.handleIn.x - box.left) * scaleX, y: a.handleIn.y }
            : undefined,
          handleOut: a.handleOut
            ? { x: box.left + (a.handleOut.x - box.left) * scaleX, y: a.handleOut.y }
            : undefined,
        })),
      };
    }

    const targetH = Math.max(4, nextVal);
    const scaleY = targetH / curH;
    return {
      h: targetH,
      anchors: sh.anchors.map((a) => ({
        ...a,
        point: {
          x: a.point.x,
          y: box.top + (a.point.y - box.top) * scaleY,
        },
        handleIn: a.handleIn
          ? { x: a.handleIn.x, y: box.top + (a.handleIn.y - box.top) * scaleY }
          : undefined,
        handleOut: a.handleOut
          ? { x: a.handleOut.x, y: box.top + (a.handleOut.y - box.top) * scaleY }
          : undefined,
      })),
    };
  }

  return { [metric]: nextVal };
}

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
  onAddBomRow,
  onUpdateBomRow,
  onDeleteBomRow,
  onGroupSelected,
  onUngroupSelected,
  onUngroupAllSelected,
  onApplyColorwayTint,
  onArrangeSelected,
  onCompoundKnockoutSelected,
  onToggleIsolateGroup,
  isGroupIsolated = false,
  onSyncSymbolInstances,
  onContextMenuTab,
  printRepeatConfig,
  onChangePrintRepeatConfig,
  isLightTheme = false,
}: AlgoSketchRightDockProps) {
  const [activeTab, setActiveTab] = useState<DockTab>("PROPERTIES");
  const [localLayers, setLocalLayers] = useState<StudioLayerItem[]>(
    DEFAULT_STUDIO_LAYERS
  );
  const [activeLayerId, setActiveLayerId] = useState<string>("layer-base-block");
  const [newLayerName, setNewLayerName] = useState<string>("");
  const [newLayerRole, setNewLayerRole] = useState<LayerRoleTag>("ARTWORK");
  const [editingLayerId, setEditingLayerId] = useState<string | null>(null);
  const [editingLayerName, setEditingLayerName] = useState<string>("");

  const [pomCode, setPomCode] = useState<string>("HPS_LEN");
  const [pomDesc, setPomDesc] = useState<string>("High Point Shoulder to Hem");
  const [pomBaseCm, setPomBaseCm] = useState<string>("70");
  const [pomTolCm, setPomTolCm] = useState<string>("1.0");
  const [bomCategory, setBomCategory] = useState<BomLineItem["category"]>("MAIN_FABRIC");
  const [bomMaterial, setBomMaterial] = useState<string>("Single Jersey Knit");
  const [bomCons, setBomCons] = useState<string>("0.28");
  const [bomUnit, setBomUnit] = useState<BomLineItem["unit"]>("kg");
  const [bomWaste, setBomWaste] = useState<string>("5");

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
          role: "ARTWORK",
        });
      }
    }

    return [...base, ...extras];
  }, [externalLayers, localLayers, shapes]);

  const primaryShape = shapes.find((s) => s.id === selectedIds[0]) ?? null;
  const metrics = primaryShape ? getInspectorMetrics(primaryShape) : null;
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
    const roleLabel =
      PHASE2_LAYER_ROLES.find((r) => r.id === newLayerRole)?.label ?? "Layer";
    const trimmed =
      newLayerName.trim() || `${roleLabel} ${resolvedLayers.length + 1}`;
    if (onCreateLayer) {
      const createdId = onCreateLayer(trimmed, newLayerRole);
      if (typeof createdId === "string" && createdId) {
        setActiveLayerId(createdId);
      }
    } else {
      const id = `layer-${Date.now()}`;
      setLocalLayers((prev) => [
        ...prev,
        { id, name: trimmed, visible: true, locked: false, role: newLayerRole },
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

  const activePrintCfg = printRepeatConfig ?? DEFAULT_PRINT_REPEAT_CONFIG;
const colorwayVariants = useMemo(() => buildColorwayMatrix(activePrintCfg.primaryHex), [activePrintCfg.primaryHex]);
  const [editingBomId, setEditingBomId] = useState<string | null>(null);
  const [editBomCategory, setEditBomCategory] = useState<BomLineItem["category"]>("MAIN_FABRIC");
  const [editBomMaterial, setEditBomMaterial] = useState<string>("");
  const [editBomCons, setEditBomCons] = useState<string>("0.28");
  const [editBomUnit, setEditBomUnit] = useState<BomLineItem["unit"]>("kg");
  const [editBomWaste, setEditBomWaste] = useState<string>("5");

  function handleStartEditBom(item: BomLineItem) {
    setEditingBomId(item.id);
    setEditBomCategory(item.category);
    setEditBomMaterial(item.materialName);
    setEditBomCons(String(item.consumptionPerGarment));
    setEditBomUnit(item.unit);
    setEditBomWaste(String(item.wastagePct ?? 0));
  }

  function handleSaveEditBom(rowId: string) {
    if (onUpdateBomRow) {
      onUpdateBomRow(rowId, {
        category: editBomCategory,
        materialName: editBomMaterial.trim() || "Garment Material",
        consumptionPerGarment: Math.max(0.001, Number(editBomCons) || 0.1),
        unit: editBomUnit,
        wastagePct: Math.max(0, Number(editBomWaste) || 0),
      });
    }
    setEditingBomId(null);
  }
  function handleCreateBom(e: React.FormEvent) {
    e.preventDefault();
    if (!onAddBomRow) return;
    const cons = Math.max(0.001, Number(bomCons) || 0.1);
    const waste = Math.max(0, Number(bomWaste) || 0);
    onAddBomRow({
      id: `bom-${Date.now()}`,
      category: bomCategory,
      materialName: bomMaterial.trim() || "Garment Material",
      consumptionPerGarment: cons,
      unit: bomUnit,
      wastagePct: waste,
      unitRateInr: 0,
    });
    setBomMaterial("");
  }
  const primarySaCm = primaryShape ? seamAllowanceCmById[primaryShape.id] : undefined;
  const isSaOn = typeof primarySaCm === "number" && primarySaCm > 0;
  const opacityPct = Math.round(
    Math.max(0, Math.min(1, primaryShape?.opacity ?? 1)) * 100
  );

  return (
    <aside
      aria-label="Silhouette Studio Inspector Dock"
      className={`flex h-full min-h-0 w-80 shrink-0 flex-col border-l text-xs ${dockClass}`}
    >
      <div className="grid shrink-0 grid-cols-5 border-b border-slate-500/20">
        {(
          [
            { id: "PROPERTIES", label: "Props" },
            { id: "LAYERS", label: `Layers (${resolvedLayers.length})` },
            { id: "SWATCHES", label: "Swatch" },
            { id: "POM_TECH", label: "POM" },
            { id: "BOM", label: `BOM (${(styleGraph.bomItems ?? []).length})` },

          ] as Array<{ id: DockTab; label: string }>
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            onContextMenu={(e) => {
              if (!onContextMenuTab) return;
              e.preventDefault();
              e.stopPropagation();
              onContextMenuTab(e);
            }}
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
            {primaryShape && metrics ? (
              <div className="space-y-2.5 border-t border-slate-500/20 pt-2.5">
                <div className="font-semibold">Selected: {primaryShape.name}</div>
                <label className="block text-[11px]">
                  <span className="block opacity-70">Blend Mode</span>
                  <select
                    value={primaryShape.blendMode || "normal"}
                    onChange={(e) =>
                      onUpdateShape(primaryShape.id, {
                        blendMode: e.target.value as StudioBlendMode,
                      })
                    }
                    className={`mt-0.5 w-full rounded border px-2 py-1 text-[11px] ${inputClass}`}
                  >
                    <option value="normal">Normal</option>
                    <option value="multiply">Multiply (Weave / Shadow)</option>
                    <option value="screen">Screen (Highlight / Bleach)</option>
                    <option value="overlay">Overlay</option>
                    <option value="soft-light">Soft Light</option>
                    <option value="color">Color (Recolor)</option>
                  </select>
                </label>

                <label className="block text-[11px]">
                  <span className="block opacity-70">Symmetry / Mirror</span>
                  <select
                    value={primaryShape.mirrorAxis || "NONE"}
                    onChange={(e) =>
                      onUpdateShape(primaryShape.id, {
                        mirrorAxis: e.target.value as SymmetryAxis,
                      })
                    }
                    className={`mt-0.5 w-full rounded border px-2 py-1 text-[11px] ${inputClass}`}
                  >
                    <option value="NONE">None</option>
                    <option value="CENTER_VERTICAL">Vertical (CF / CB Mirror)</option>
                    <option value="CENTER_HORIZONTAL">Horizontal Mirror</option>
                  </select>
                </label>

                <label className="block text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="opacity-70">Opacity (0-100%)</span>
                    <span className="font-mono text-[10px]">{opacityPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={opacityPct}
                    onChange={(e) =>
                      onUpdateShape(primaryShape.id, {
                        opacity: Math.max(0, Math.min(1, Number(e.target.value) / 100)),
                      })
                    }
                    className="mt-1 w-full accent-emerald-600"
                  />
                </label>

                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateShape(primaryShape.id, {
                        isClipMask: !primaryShape.isClipMask,
                      })
                    }
                    className={`rounded border px-2 py-1 text-[10px] font-semibold ${
                      primaryShape.isClipMask
                        ? "border-amber-500 bg-amber-500/20 text-amber-400"
                        : inputClass
                    }`}
                  >
                    {primaryShape.isClipMask ? "Clip Mask: ON" : "Set Clip Mask"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedIds.length > 1 && onCompoundKnockoutSelected) {
                        onCompoundKnockoutSelected();
                        return;
                      }
                      onUpdateShape(primaryShape.id, {
                        isCompoundPath: !primaryShape.isCompoundPath,
                      });
                    }}
                    className={`rounded border px-2 py-1 text-[10px] font-semibold ${
                      primaryShape.isCompoundPath
                        ? "border-amber-500 bg-amber-500/20 text-amber-400"
                        : inputClass
                    }`}
                  >
                    {primaryShape.isCompoundPath ? "Compound: ON" : "Compound Path"}
                  </button>
                </div>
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
                    <span className="block opacity-70">X (cm / in)</span>
                    <input
                      type="number"
                      value={metrics.x}
                      onChange={(e) =>
                        onUpdateShape(
                          primaryShape.id,
                          applyInspectorMetricPatch(
                            primaryShape,
                            "x",
                            Number(e.target.value) || 0
                          )
                        )
                      }
                      className={`mt-0.5 w-full rounded border px-2 py-1 font-mono ${inputClass}`}
                    />
                    <span className="mt-0.5 block font-mono text-[9px] opacity-75">
                      {formatCmAndInches(metrics.x)}
                    </span>
                  </label>
                  <label className="text-[11px]">
                    <span className="block opacity-70">Y (cm / in)</span>
                    <input
                      type="number"
                      value={metrics.y}
                      onChange={(e) =>
                        onUpdateShape(
                          primaryShape.id,
                          applyInspectorMetricPatch(
                            primaryShape,
                            "y",
                            Number(e.target.value) || 0
                          )
                        )
                      }
                      className={`mt-0.5 w-full rounded border px-2 py-1 font-mono ${inputClass}`}
                    />
                    <span className="mt-0.5 block font-mono text-[9px] opacity-75">
                      {formatCmAndInches(metrics.y)}
                    </span>
                  </label>
                  <label className="text-[11px]">
                    <span className="block opacity-70">Width (cm / in)</span>
                    <input
                      type="number"
                      value={metrics.w}
                      onChange={(e) =>
                        onUpdateShape(
                          primaryShape.id,
                          applyInspectorMetricPatch(
                            primaryShape,
                            "w",
                            Number(e.target.value) || 0
                          )
                        )
                      }
                      className={`mt-0.5 w-full rounded border px-2 py-1 font-mono ${inputClass}`}
                    />
                    <span className="mt-0.5 block font-mono text-[9px] opacity-75">
                      {formatCmAndInches(metrics.w)}
                    </span>
                  </label>
                  <label className="text-[11px]">
                    <span className="block opacity-70">Height (cm / in)</span>
                    <input
                      type="number"
                      value={metrics.h}
                      onChange={(e) =>
                        onUpdateShape(
                          primaryShape.id,
                          applyInspectorMetricPatch(
                            primaryShape,
                            "h",
                            Number(e.target.value) || 0
                          )
                        )
                      }
                      className={`mt-0.5 w-full rounded border px-2 py-1 font-mono ${inputClass}`}
                    />
                    <span className="mt-0.5 block font-mono text-[9px] opacity-75">
                      {formatCmAndInches(metrics.h)}
                    </span>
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
            <form
              onSubmit={handleAddLayer}
              className={`space-y-1.5 rounded-lg border p-2 ${cardClass}`}
            >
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
              <label className="block text-[10px]">
                <span className="opacity-70">Layer Role (2.2a):</span>
                <select
                  value={newLayerRole}
                  onChange={(e) => setNewLayerRole(e.target.value as LayerRoleTag)}
                  className={`mt-0.5 w-full rounded border px-1.5 py-1 text-[10px] ${inputClass}`}
                >
                  {PHASE2_LAYER_ROLES.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </label>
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
                  {onUngroupSelected && (
                    <button
                      type="button"
                      disabled={!hasGroupedSelection}
                      onClick={() => {
                        onUngroupSelected();
                        for (const sh of shapes) {
                          if (sh.groupId) {
                            onUpdateShape(sh.id, { groupId: undefined });
                          }
                        }
                      }}
                      className={`rounded border px-1.5 py-1 text-[10px] font-semibold disabled:opacity-40 ${inputClass}`}
                    >
                      Ungroup All
                    </button>
                  )}
                </div>

                {(onCompoundKnockoutSelected || onToggleIsolateGroup || onSyncSymbolInstances) && (
                  <div className="grid grid-cols-3 gap-1 pt-1">
                    {onCompoundKnockoutSelected && (
                      <button
                        type="button"
                        disabled={selectedIds.length < 2}
                        onClick={onCompoundKnockoutSelected}
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold disabled:opacity-40 ${inputClass}`}
                      >
                        Knockout
                      </button>
                    )}
                    {onToggleIsolateGroup && (
                      <button
                        type="button"
                        disabled={!hasGroupedSelection && !isGroupIsolated}
                        onClick={onToggleIsolateGroup}
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold disabled:opacity-40 ${
                          isGroupIsolated
                            ? "border-amber-500 bg-amber-500/20 text-amber-400"
                            : inputClass
                        }`}
                      >
                        {isGroupIsolated ? "Exit Isolate" : "Isolate Grp"}
                      </button>
                    )}
                    {onSyncSymbolInstances && (
                      <button
                        type="button"
                        disabled={selectedIds.length !== 1}
                        onClick={onSyncSymbolInstances}
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold disabled:opacity-40 ${inputClass}`}
                      >
                        Sync Symbol
                      </button>
                    )}
                  </div>
                )}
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
              const roleLabel =
                PHASE2_LAYER_ROLES.find((r) => r.id === layer.role)?.label ??
                "Vector/Artwork";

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
                        <div>
                          {layer.name}{" "}
                          <span className="font-mono text-[10px] font-normal opacity-65">
                            ({layerShapes.length})
                          </span>
                        </div>
                        <div className="text-[9px] font-normal opacity-65">
                          {roleLabel}
                        </div>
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
                              isSel
                                ? "bg-amber-500/15 ring-1 ring-amber-500"
                                : "hover:bg-slate-500/10"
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
          <div className="space-y-2.5">
            {onApplyColorwayTint && (
              <div className={`space-y-1.5 rounded-lg border p-2.5 ${cardClass}`}>
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Colorway Tint (A / B / C)</span>
                  <span className="font-mono text-[10px] opacity-70">
                    {selectedIds.length} sel
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { label: "Cement", hex: "#c8c9c7" },
                    { label: "Navy", hex: "#1b2a4a" },
                    { label: "Clear Sky", hex: "#8ecae6" },
                    { label: "Forest", hex: "#2f4538" },
                    { label: "Crimson", hex: "#9b2226" },
                  ].map((cw) => (
                    <button
                      key={cw.hex}
                      type="button"
                      disabled={selectedIds.length === 0}
                      onClick={() => onApplyColorwayTint(cw.hex)}
                      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-medium disabled:opacity-40 ${inputClass}`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-slate-500/40"
                        style={{ backgroundColor: cw.hex }}
                      />
                      {cw.label}
                    </button>
                  ))}
                  <input
                    type="color"
                    defaultValue="#1b2a4a"
                    disabled={selectedIds.length === 0}
                    onChange={(e) => onApplyColorwayTint(e.target.value)}
                    title="Custom Colorway Tint"
                    className="h-6 w-7 cursor-pointer rounded border border-slate-500/40 bg-transparent p-0 disabled:opacity-40"
                  />
                </div>
              </div>
            )}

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
            <form
              onSubmit={handleCreatePom}
              className={`space-y-2 rounded-lg border p-2.5 ${cardClass}`}
            >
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
              {styleGraph.pomTable.map((row) => {
                const gradeEntries = Object.entries(row.gradedSizesCm || {});
                return (
                  <div
                    key={row.pomCode}
                    className={`space-y-1 rounded-lg border p-2 text-[11px] ${cardClass}`}
                  >
                    <div className="flex justify-between font-semibold">
                      <span className="font-mono">{row.pomCode}</span>
                      <span>
                        {row.baseSizeCm} cm (&plusmn;{row.toleranceCm})
                      </span>
                    </div>
                    <div className="opacity-75">{row.description}</div>
                    {gradeEntries.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5 font-mono text-[10px]">
                        {gradeEntries.map(([sz, val]) => (
                          <span
                            key={sz}
                            className={`rounded border px-1.5 py-0.5 ${inputClass}`}
                          >
                            {sz}: {val}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {activeTab === "BOM" && (
          <div className="space-y-3">
            {onAddBomRow && (
              <form
                onSubmit={handleCreateBom}
                className={`space-y-2 rounded-lg border p-2.5 ${cardClass}`}
              >
                <div className="font-semibold">Add BOM Item (Per Garment)</div>
                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    value={bomCategory}
                    onChange={(e) => setBomCategory(e.target.value as BomLineItem["category"])}
                    className={`w-full rounded border px-1.5 py-1 text-[10px] ${inputClass}`}
                  >
                    <option value="MAIN_FABRIC">MAIN_FABRIC</option>
                    <option value="CONTRAST_FABRIC">CONTRAST_FABRIC</option>
                    <option value="RIB_TRIM">RIB_TRIM</option>
                    <option value="THREAD">THREAD</option>
                    <option value="LABEL">LABEL</option>
                    <option value="PACKAGING">PACKAGING</option>
                  </select>
                  <select
                    value={bomUnit}
                    onChange={(e) => setBomUnit(e.target.value as BomLineItem["unit"])}
                    className={`w-full rounded border px-1.5 py-1 font-mono text-[10px] ${inputClass}`}
                  >
                    <option value="kg">kg</option>
                    <option value="m">m</option>
                    <option value="pcs">pcs</option>
                    <option value="cones">cones</option>
                  </select>
                </div>
                <input
                  value={bomMaterial}
                  onChange={(e) => setBomMaterial(e.target.value)}
                  placeholder="Material / Trim name"
                  className={`w-full rounded border px-2 py-1 text-[11px] ${inputClass}`}
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="number"
                    step="0.01"
                    value={bomCons}
                    onChange={(e) => setBomCons(e.target.value)}
                    placeholder="Cons / pc"
                    className={`w-full rounded border px-2 py-1 font-mono text-[11px] ${inputClass}`}
                  />
                  <input
                    type="number"
                    step="0.5"
                    value={bomWaste}
                    onChange={(e) => setBomWaste(e.target.value)}
                    placeholder="Waste %"
                    className={`w-full rounded border px-2 py-1 font-mono text-[11px] ${inputClass}`}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded bg-emerald-700 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-600"
                >
                  + Add BOM Line
                </button>
              </form>
            )}

            <div className={`overflow-x-auto rounded-lg border ${cardClass}`}>
              <table className="w-full border-collapse text-left text-[10px]">
                <thead>
                  <tr className="border-b border-slate-500/20 font-semibold opacity-80">
                    <th className="px-2 py-1.5">Cat</th>
                    <th className="px-2 py-1.5">Material</th>
                    <th className="px-2 py-1.5">Cons/Pc</th>
                    <th className="px-2 py-1.5">Waste</th>
                    {onDeleteBomRow && <th className="px-1.5 py-1.5 text-right">Del</th>}
                  </tr>
                </thead>
                <tbody>
                  {(styleGraph.bomItems ?? []).length === 0 ? (
                    <tr>
                      <td
                        colSpan={onDeleteBomRow ? 5 : 4}
                        className="px-2 py-3 text-center opacity-65"
                      >
                        No BOM items added yet.
                      </td>
                    </tr>
                  ) : (
                    (styleGraph.bomItems ?? []).map((item) =>
                      editingBomId === item.id ? (
                        <tr
                          key={item.id}
                          className="border-b border-slate-500/10 last:border-b-0"
                        >
                          <td colSpan={onDeleteBomRow ? 5 : 4} className="p-2">
                            <div className={`space-y-1.5 rounded border p-2 text-[10px] ${inputClass}`}>
                              <div className="grid grid-cols-2 gap-1">
                                <select
                                  value={editBomCategory}
                                  onChange={(e) =>
                                    setEditBomCategory(e.target.value as BomLineItem["category"])
                                  }
                                  className={`rounded border px-1.5 py-0.5 ${cardClass}`}
                                >
                                  <option value="MAIN_FABRIC">MAIN_FABRIC</option>
                                  <option value="CONTRAST_FABRIC">CONTRAST_FABRIC</option>
                                  <option value="RIB_TRIM">RIB_TRIM</option>
                                  <option value="THREAD">THREAD</option>
                                  <option value="LABEL">LABEL</option>
                                  <option value="PACKAGING">PACKAGING</option>
                                </select>
                                <select
                                  value={editBomUnit}
                                  onChange={(e) =>
                                    setEditBomUnit(e.target.value as BomLineItem["unit"])
                                  }
                                  className={`rounded border px-1.5 py-0.5 font-mono ${cardClass}`}
                                >
                                  <option value="kg">kg</option>
                                  <option value="m">m</option>
                                  <option value="pcs">pcs</option>
                                  <option value="cones">cones</option>
                                </select>
                              </div>
                              <input
                                value={editBomMaterial}
                                onChange={(e) => setEditBomMaterial(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") handleSaveEditBom(item.id);
                                  if (e.key === "Escape") setEditingBomId(null);
                                }}
                                className={`w-full rounded border px-1.5 py-0.5 ${cardClass}`}
                              />
                              <div className="grid grid-cols-2 gap-1">
                                <input
                                  type="number"
                                  step="0.01"
                                  value={editBomCons}
                                  onChange={(e) => setEditBomCons(e.target.value)}
                                  className={`rounded border px-1.5 py-0.5 font-mono ${cardClass}`}
                                />
                                <input
                                  type="number"
                                  step="0.5"
                                  value={editBomWaste}
                                  onChange={(e) => setEditBomWaste(e.target.value)}
                                  className={`rounded border px-1.5 py-0.5 font-mono ${cardClass}`}
                                />
                              </div>
                              <div className="flex justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleSaveEditBom(item.id)}
                                  className="rounded bg-emerald-700 px-2 py-0.5 font-semibold text-white hover:bg-emerald-600"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingBomId(null)}
                                  className={`rounded border px-2 py-0.5 ${cardClass}`}
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        <tr
                          key={item.id}
                          onDoubleClick={() => handleStartEditBom(item)}
                          title="Double-click row to edit"
                          className="cursor-pointer border-b border-slate-500/10 last:border-b-0 hover:bg-slate-500/10"
                        >
                          <td className="px-2 py-1.5 font-mono">{item.category}</td>
                          <td className="px-2 py-1.5 font-medium">{item.materialName}</td>
                          <td className="px-2 py-1.5 font-mono">
                            {item.consumptionPerGarment} {item.unit}
                          </td>
                          <td className="px-2 py-1.5 font-mono">
                            {item.wastagePct ?? 0}%
                          </td>
                          {onDeleteBomRow && (
                            <td className="px-1.5 py-1.5 text-right">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDeleteBomRow(item.id);
                                }}
                                className={
                                  isLightTheme
                                    ? "rounded border border-red-700 bg-red-600 px-1.5 py-0.5 text-[9px] font-semibold text-white hover:bg-red-700"
                                    : "rounded border border-rose-500 bg-rose-700 px-1.5 py-0.5 text-[9px] font-semibold text-white hover:bg-rose-600"
                                }
                              >
                                Del
                              </button>
                            </td>
                          )}
                        </tr>
                      )
                    )
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
