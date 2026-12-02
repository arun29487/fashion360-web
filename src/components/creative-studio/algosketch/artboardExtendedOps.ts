import { DEFAULT_ARTBOARDS } from "./sketchTypes";

export type SketchArtboard = typeof DEFAULT_ARTBOARDS[number];

export interface ArtboardExtendedMeta {
  backgroundHex: string;
  lockedForSelection: boolean;
  allowDrawWhenLocked: boolean;
}

export function createDefaultArtboardMeta(
  isLightTheme = false
): ArtboardExtendedMeta {
  return {
    backgroundHex: isLightTheme ? "#ffffff" : "#0f172a",
    lockedForSelection: false,
    allowDrawWhenLocked: true,
  };
}

export function setArtboardBackgroundTint(
  metaMap: Record<string, ArtboardExtendedMeta>,
  artboardId: string,
  backgroundHex: string,
  isLightTheme = false
): Record<string, ArtboardExtendedMeta> {
  const current = metaMap[artboardId] ?? createDefaultArtboardMeta(isLightTheme);
  return {
    ...metaMap,
    [artboardId]: {
      ...current,
      backgroundHex: backgroundHex.trim() || current.backgroundHex,
    },
  };
}

export function toggleArtboardLock(
  metaMap: Record<string, ArtboardExtendedMeta>,
  artboardId: string,
  isLightTheme = false
): Record<string, ArtboardExtendedMeta> {
  const current = metaMap[artboardId] ?? createDefaultArtboardMeta(isLightTheme);
  const nextLocked = !current.lockedForSelection;
  return {
    ...metaMap,
    [artboardId]: {
      ...current,
      lockedForSelection: nextLocked,
      allowDrawWhenLocked: true,
    },
  };
}

export function renameArtboardFast(
  artboards: SketchArtboard[],
  artboardId: string,
  nextName: string
): SketchArtboard[] {
  const clean = nextName.trim();
  if (!clean) return artboards;
  return artboards.map((ab) =>
    ab.id === artboardId ? { ...ab, label: clean } : ab
  );
}

export function duplicateArtboardWithMeta(
  artboards: SketchArtboard[],
  metaMap: Record<string, ArtboardExtendedMeta>,
  artboardId: string,
  isLightTheme = false
): {
  nextArtboards: SketchArtboard[];
  nextMetaMap: Record<string, ArtboardExtendedMeta>;
  duplicatedId: string | null;
} {
  const idx = artboards.findIndex((ab) => ab.id === artboardId);
  if (idx === -1) {
    return { nextArtboards: artboards, nextMetaMap: metaMap, duplicatedId: null };
  }
  const source = artboards[idx];
  const duplicatedId = `ab-dup-${Date.now()}`;
  const copy: SketchArtboard = {
    ...source,
    id: duplicatedId,
    label: `${source.label} Copy`,
  };
  const nextArtboards = [...artboards];
  nextArtboards.splice(idx + 1, 0, copy);
  const sourceMeta = metaMap[artboardId] ?? createDefaultArtboardMeta(isLightTheme);

  return {
    nextArtboards,
    nextMetaMap: {
      ...metaMap,
      [duplicatedId]: { ...sourceMeta },
    },
    duplicatedId,
  };
}

export function computeGutterGridOffsets(
  artboards: SketchArtboard[],
  columns = 2,
  gutterPx = 48
): Record<string, { offsetX: number; offsetY: number }> {
  const cols = Math.max(1, Math.min(6, Math.round(columns || 2)));
  const gap = Math.max(8, Math.min(240, Math.round(gutterPx || 48)));
  const colWidths: number[] = Array(cols).fill(0);
  const rowHeights: number[] = [];

  artboards.forEach((ab, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    colWidths[col] = Math.max(colWidths[col], ab.width);
    rowHeights[row] = Math.max(rowHeights[row] ?? 0, ab.height);
  });

  const offsets: Record<string, { offsetX: number; offsetY: number }> = {};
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
    offsets[ab.id] = { offsetX, offsetY };
  });

  return offsets;
}
