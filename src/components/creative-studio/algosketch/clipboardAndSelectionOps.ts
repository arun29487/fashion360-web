import { GarmentShape, PomGradeRow, SketchArtboard } from "./sketchTypes";

export type PastePlacementMode =
  | "OFFSET"
  | "IN_FRONT"
  | "IN_BACK"
  | "ALL_ARTBOARDS";

export type SelectSameAttribute = "FILL" | "STROKE" | "STITCH_DASH" | "KIND";

export interface SavedSelectionSet {
  id: string;
  label: string;
  artboardId: string;
  shapeIds: string[];
}

export function cloneShapesForClipboard(
  shapes: GarmentShape[],
  selectedIds: string[]
): GarmentShape[] {
  const idSet = new Set(selectedIds);
  return shapes
    .filter((s) => idSet.has(s.id))
    .map((s) => ({
      ...s,
      anchors: s.anchors ? s.anchors.map((a) => ({ ...a })) : undefined,
    }));
}

export function cutSelectedShapes(
  shapes: GarmentShape[],
  selectedIds: string[]
): { clipboard: GarmentShape[]; nextShapes: GarmentShape[] } {
  const clipboard = cloneShapesForClipboard(shapes, selectedIds);
  const idSet = new Set(selectedIds);
  const nextShapes = shapes.filter((s) => !idSet.has(s.id) || s.locked);
  return { clipboard, nextShapes };
}

export function pasteClipboardShapes(params: {
  shapes: GarmentShape[];
  clipboard: GarmentShape[];
  activeArtboardId: string;
  allArtboards: SketchArtboard[];
  mode: PastePlacementMode;
  offsetPx?: number;
}): { nextShapes: GarmentShape[]; pastedIds: string[] } {
  const {
    shapes,
    clipboard,
    activeArtboardId,
    allArtboards,
    mode,
    offsetPx = 18,
  } = params;

  if (clipboard.length === 0) {
    return { nextShapes: shapes, pastedIds: [] };
  }

  const stamp = Date.now();
  const groupRemap = new Map<string, string>();
  const mapGroupId = (oldGroup?: string, suffix = ""): string | undefined => {
    if (!oldGroup) return undefined;
    const key = `${oldGroup}${suffix}`;
    if (!groupRemap.has(key)) {
      groupRemap.set(key, `grp-${stamp}-${groupRemap.size}`);
    }
    return groupRemap.get(key);
  };

  if (mode === "ALL_ARTBOARDS") {
    const pasted: GarmentShape[] = [];
    allArtboards.forEach((ab, abIdx) => {
      clipboard.forEach((item, idx) => {
        pasted.push({
          ...item,
          id: `sh-paste-${stamp}-${abIdx}-${idx}`,
          artboardId: ab.id,
          groupId: mapGroupId(item.groupId, `-ab-${abIdx}`),
          anchors: item.anchors ? item.anchors.map((a) => ({ ...a })) : undefined,
        });
      });
    });
    const activePastedIds = pasted
      .filter((p) => p.artboardId === activeArtboardId)
      .map((p) => p.id);
    return {
      nextShapes: [...shapes, ...pasted],
      pastedIds: activePastedIds,
    };
  }

  const delta = mode === "OFFSET" ? offsetPx : 0;
  const pasted: GarmentShape[] = clipboard.map((item, idx) => ({
    ...item,
    id: `sh-paste-${stamp}-${idx}`,
    artboardId: activeArtboardId,
    groupId: mapGroupId(item.groupId),
    x: (item.x ?? 0) + delta,
    y: (item.y ?? 0) + delta,
    anchors: item.anchors ? item.anchors.map((a) => ({ ...a })) : undefined,
  }));

  const pastedIds = pasted.map((p) => p.id);
  const nextShapes =
    mode === "IN_BACK" ? [...pasted, ...shapes] : [...shapes, ...pasted];

  return { nextShapes, pastedIds };
}

export function selectInverseOnArtboard(
  shapes: GarmentShape[],
  activeArtboardId: string,
  selectedIds: string[]
): string[] {
  const selectedSet = new Set(selectedIds);
  return shapes
    .filter(
      (s) =>
        s.artboardId === activeArtboardId &&
        s.visible &&
        !s.locked &&
        !selectedSet.has(s.id)
    )
    .map((s) => s.id);
}

export function selectSameAttributeOnArtboard(
  shapes: GarmentShape[],
  activeArtboardId: string,
  referenceShape: GarmentShape,
  attr: SelectSameAttribute
): string[] {
  return shapes
    .filter((s) => {
      if (s.artboardId !== activeArtboardId || !s.visible || s.locked) {
        return false;
      }
      if (attr === "FILL") return s.fill === referenceShape.fill;
      if (attr === "STROKE") return s.stroke === referenceShape.stroke;
      if (attr === "STITCH_DASH") {
        return (
          (s.dashArray ?? "") === (referenceShape.dashArray ?? "") &&
          (s.stitchPreset ?? "") === (referenceShape.stitchPreset ?? "")
        );
      }
      return s.kind === referenceShape.kind;
    })
    .map((s) => s.id);
}

export function findAndReplaceAcrossStudio(params: {
  shapes: GarmentShape[];
  pomTable: PomGradeRow[];
  findQuery: string;
  replaceWith: string;
  caseSensitive?: boolean;
}): {
  nextShapes: GarmentShape[];
  nextPomTable: PomGradeRow[];
  replacedCount: number;
} {
  const {
    shapes,
    pomTable,
    findQuery,
    replaceWith,
    caseSensitive = false,
  } = params;

  const trimmed = findQuery.trim();
  if (!trimmed) {
    return { nextShapes: shapes, nextPomTable: pomTable, replacedCount: 0 };
  }

  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(escaped, caseSensitive ? "g" : "gi");
  let replacedCount = 0;

  const swap = (val?: string): string | undefined => {
    if (!val) return val;
    const matches = val.match(regex);
    if (!matches) return val;
    replacedCount += matches.length;
    return val.replace(regex, replaceWith);
  };

  const nextShapes = shapes.map((sh) => ({
    ...sh,
    name: swap(sh.name) ?? sh.name,
    text: swap(sh.text),
    pomCode: swap(sh.pomCode),
  }));

  const nextPomTable = pomTable.map((row) => ({
    ...row,
    pomCode: swap(row.pomCode) ?? row.pomCode,
    description: swap(row.description) ?? row.description,
  }));

  return { nextShapes, nextPomTable, replacedCount };
}
