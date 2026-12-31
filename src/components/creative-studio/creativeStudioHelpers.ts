import {
  DEFAULT_ARTBOARDS,
  DEFAULT_SWATCH_SPECS,
  StyleGraph,
} from "./algosketch/sketchTypes";
import { STUDIO_MODULES, StudioId, VectorShape } from "./studioTypes";

export const CREATIVE_STUDIO_F5_KEY = "algowear_creative_studio_f5_v1";

export interface SavedCreativeStudioState {
  activeApp: StudioId | null;
  isMaximized: boolean;
  showWelcomeStage: boolean;
  workspacePreset: string;
}

export function readCreativeStudioSavedState(): SavedCreativeStudioState {
  if (typeof window === "undefined") {
    return {
      activeApp: null,
      isMaximized: false,
      showWelcomeStage: false,
      workspacePreset: "Essentials",
    };
  }
  try {
    const params = new URLSearchParams(window.location.search);
    const urlStudio = params.get("studio") as StudioId | null;
    const raw = window.sessionStorage.getItem(CREATIVE_STUDIO_F5_KEY);
    const saved = raw ? JSON.parse(raw) : null;

    const validIds = new Set<string>(STUDIO_MODULES.map((m) => m.id));
    const resolvedApp: StudioId | null =
      urlStudio && validIds.has(urlStudio)
        ? urlStudio
        : saved?.activeApp && validIds.has(saved.activeApp)
        ? saved.activeApp
        : null;

    return {
      activeApp: resolvedApp,
      isMaximized: Boolean(saved?.isMaximized ?? Boolean(resolvedApp)),
      showWelcomeStage: Boolean(saved?.showWelcomeStage ?? false),
      workspacePreset:
        typeof saved?.workspacePreset === "string" && saved.workspacePreset
          ? saved.workspacePreset
          : "Essentials",
    };
  } catch {
    return {
      activeApp: null,
      isMaximized: false,
      showWelcomeStage: false,
      workspacePreset: "Essentials",
    };
  }
}

export function buildSilhouetteStyleGraph(params: {
  styleCode: string;
  styleName: string;
  buyerBrand: string;
  targetFobInr: number;
  shapes: VectorShape[];
}): StyleGraph {
  const { styleCode, styleName, buyerBrand, targetFobInr, shapes } = params;
  return {
    styleCode,
    styleName,
    brand: buyerBrand,
    category: "Apparel CAD",
    season: "SS27",
    lifecycleStage: "DRAFT_SKETCH",
    version: 1,
    targetCycleDays: 30,
    moqUnits: 500,
    targetMarginPct: 42,
    samMinutes: 14.5,
    fobCostInr: targetFobInr,
    artboards: DEFAULT_ARTBOARDS,
    shapes: shapes.map((s, idx) => ({
      id: s.id || `sh-${idx}`,
      artboardId: DEFAULT_ARTBOARDS[0].id,
      layerId: "layer-main",
      name: s.name || `Block ${idx + 1}`,
      kind:
        s.type === "ellipse"
          ? "ellipse"
          : s.type === "line"
          ? "line"
          : "rect",
      x: s.x ?? 360,
      y: s.y ?? 120,
      w: s.w ?? 220,
      h: s.h ?? 220,
      fill: s.fill ?? "rgba(15, 76, 129, 0.08)",
      stroke: s.stroke ?? "#38bdf8",
      strokeWidth: s.strokeWidth ?? 1.5,
      opacity: 1,
      locked: false,
      visible: true,
    })),
    swatches: DEFAULT_SWATCH_SPECS,
    pomTable: [
      {
        pomCode: "HALF_CHEST",
        description: "1/2 Chest measured 2.5 cm below armhole",
        toleranceCm: 1.0,
        baseSizeCm: 54,
        gradedSizesCm: { S: 50, M: 54, L: 58, XL: 62 },
      },
    ],
    bomItems: [],
    updatedAt: new Date().toISOString(),
  };
}