import { DEFAULT_ARTBOARDS } from "./sketchTypes";

export type SketchArtboard = typeof DEFAULT_ARTBOARDS[number];
export type ArtboardSpec = SketchArtboard;

export interface ArtboardPlacement {
  offsetX: number;
  offsetY: number;
}

export type DocumentCategoryPreset =
  | "APPAREL_FLAT_SHEET"
  | "TECH_PACK_A4"
  | "LOOKBOOK_PORTRAIT"
  | "LINE_SHEET_WIDE"
  | "SQUARE_ICON_PACK";

export type ArtboardOrientation = "LANDSCAPE" | "PORTRAIT" | "SQUARE";

export interface NewDocumentSetupConfig {
  title: string;
  category: DocumentCategoryPreset;
  orientation: ArtboardOrientation;
  width: number;
  height: number;
  bleedPx: number;
  safeMarginPx: number;
  gutterPx: number;
  pageCount: number;
}

export const DOCUMENT_CATEGORY_PRESETS: Record<
  DocumentCategoryPreset,
  {
    label: string;
    defaultWidth: number;
    defaultHeight: number;
    bleedPx: number;
    safeMarginPx: number;
    gutterPx: number;
  }
> = {
  APPAREL_FLAT_SHEET: {
    label: "Apparel Flat Sheet (1120x620)",
    defaultWidth: 1120,
    defaultHeight: 620,
    bleedPx: 16,
    safeMarginPx: 28,
    gutterPx: 48,
  },
  TECH_PACK_A4: {
    label: "Tech Pack Spec Sheet (842x1191)",
    defaultWidth: 842,
    defaultHeight: 1191,
    bleedPx: 18,
    safeMarginPx: 32,
    gutterPx: 56,
  },
  LOOKBOOK_PORTRAIT: {
    label: "Lookbook / Social Card (900x1200)",
    defaultWidth: 900,
    defaultHeight: 1200,
    bleedPx: 20,
    safeMarginPx: 36,
    gutterPx: 52,
  },
  LINE_SHEET_WIDE: {
    label: "Buyer Line Sheet (1440x900)",
    defaultWidth: 1440,
    defaultHeight: 900,
    bleedPx: 16,
    safeMarginPx: 32,
    gutterPx: 60,
  },
  SQUARE_ICON_PACK: {
    label: "Logo & Trim Icon Grid (800x800)",
    defaultWidth: 800,
    defaultHeight: 800,
    bleedPx: 12,
    safeMarginPx: 24,
    gutterPx: 40,
  },
};

export function resolveOrientedDimensions(
  width: number,
  height: number,
  orientation: ArtboardOrientation
): { width: number; height: number } {
  const safeW = Math.max(240, Math.min(3200, Math.round(width || 1120)));
  const safeH = Math.max(240, Math.min(3200, Math.round(height || 620)));

  if (orientation === "SQUARE") {
    const side = Math.max(safeW, safeH);
    return { width: side, height: side };
  }
  if (orientation === "PORTRAIT") {
    return safeW > safeH ? { width: safeH, height: safeW } : { width: safeW, height: safeH };
  }
  return safeH > safeW ? { width: safeH, height: safeW } : { width: safeW, height: safeH };
}

export function buildArtboardsFromDocumentSetup(
  config: NewDocumentSetupConfig
): {
  artboards: SketchArtboard[];
  placements: Record<string, ArtboardPlacement>;
} {
  const count = Math.max(1, Math.min(8, Math.round(config.pageCount || 1)));
  const dims = resolveOrientedDimensions(
    config.width,
    config.height,
    config.orientation
  );
  const gutter = Math.max(12, Math.min(240, Math.round(config.gutterPx || 48)));
  const baseTitle = config.title.trim() || "Artboard";

  const placements: Record<string, ArtboardPlacement> = {};
  const artboards: SketchArtboard[] = Array.from({ length: count }, (_, idx) => {
    const pageNum = idx + 1;
    const isFirst = idx === 0;
    const isSecond = idx === 1;
    const id = isFirst
      ? "ab-front"
      : isSecond
      ? "ab-back"
      : `ab-page-${pageNum}-${Date.now()}`;

    placements[id] = {
      offsetX: idx * (dims.width + gutter),
      offsetY: 0,
    };

    return {
      id,
      label:
        count === 1
          ? baseTitle
          : isFirst
          ? `${baseTitle} - Front`
          : isSecond
          ? `${baseTitle} - Back`
          : `${baseTitle} - Page ${pageNum}`,
      kind: isSecond ? "BACK_FLAT" : "FRONT_FLAT",
      width: dims.width,
      height: dims.height,
      showCenterAxis: true,
    };
  });

  return { artboards, placements };
}

export function addArtboardToList(
  artboards: SketchArtboard[],
  placements: Record<string, ArtboardPlacement> = {},
  label?: string,
  template?: SketchArtboard,
  gutterPx = 48
): {
  nextArtboards: SketchArtboard[];
  nextPlacements: Record<string, ArtboardPlacement>;
  createdId: string;
} {
  const source = template ?? artboards[artboards.length - 1] ?? DEFAULT_ARTBOARDS[0];
  const nextIndex = artboards.length + 1;
  const createdId = `ab-custom-${Date.now()}-${nextIndex}`;

  const maxRight = artboards.reduce((acc, ab) => {
    const ox = placements[ab.id]?.offsetX ?? 0;
    return Math.max(acc, ox + ab.width);
  }, 0);

  const created: SketchArtboard = {
    id: createdId,
    label: (label ?? "").trim() || `Artboard ${nextIndex}`,
    kind: source.kind,
    width: source.width,
    height: source.height,
    showCenterAxis: source.showCenterAxis ?? true,
  };

  return {
    nextArtboards: [...artboards, created],
    nextPlacements: {
      ...placements,
      [createdId]: {
        offsetX: maxRight + Math.max(16, gutterPx),
        offsetY: 0,
      },
    },
    createdId,
  };
}

export function duplicateArtboardInList(
  artboards: SketchArtboard[],
  placements: Record<string, ArtboardPlacement> = {},
  targetId: string,
  gutterPx = 48
): {
  nextArtboards: SketchArtboard[];
  nextPlacements: Record<string, ArtboardPlacement>;
  duplicatedId: string | null;
} {
  const idx = artboards.findIndex((a) => a.id === targetId);
  if (idx === -1) {
    return {
      nextArtboards: artboards,
      nextPlacements: placements,
      duplicatedId: null,
    };
  }

  const source = artboards[idx];
  const duplicatedId = `ab-dup-${Date.now()}`;
  const maxRight = artboards.reduce((acc, ab) => {
    const ox = placements[ab.id]?.offsetX ?? 0;
    return Math.max(acc, ox + ab.width);
  }, 0);

  const copy: SketchArtboard = {
    ...source,
    id: duplicatedId,
    label: `${source.label} Copy`,
  };

  const nextArtboards = [...artboards];
  nextArtboards.splice(idx + 1, 0, copy);

  return {
    nextArtboards,
    nextPlacements: {
      ...placements,
      [duplicatedId]: {
        offsetX: maxRight + Math.max(16, gutterPx),
        offsetY: placements[targetId]?.offsetY ?? 0,
      },
    },
    duplicatedId,
  };
}

export function renameArtboardInList(
  artboards: SketchArtboard[],
  targetId: string,
  newLabel: string
): SketchArtboard[] {
  const clean = newLabel.trim();
  if (!clean) return artboards;
  return artboards.map((ab) =>
    ab.id === targetId ? { ...ab, label: clean } : ab
  );
}

export function arrangeArtboardsInGrid(
  artboards: SketchArtboard[],
  columns = 2,
  gutterPx = 48
): Record<string, ArtboardPlacement> {
  const cols = Math.max(1, Math.min(6, Math.round(columns || 2)));
  const gap = Math.max(12, Math.min(240, Math.round(gutterPx || 48)));

  const colWidths: number[] = Array(cols).fill(0);
  const rowHeights: number[] = [];

  artboards.forEach((ab, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    colWidths[col] = Math.max(colWidths[col], ab.width);
    rowHeights[row] = Math.max(rowHeights[row] ?? 0, ab.height);
  });

  const placements: Record<string, ArtboardPlacement> = {};
  artboards.forEach((ab, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);

    let offsetX = 0;
    for (let c = 0; c < col; c += 1) {
      offsetX += colWidths[c] + gap;
    }

    let offsetY = 0;
    for (let r = 0; r < row; r += 1) {
      offsetY += rowHeights[r] + gap;
    }

    placements[ab.id] = { offsetX, offsetY };
  });

  return placements;
}