import { GarmentShape } from "./sketchTypes";

export function groupSelectedShapes(
  shapes: GarmentShape[],
  selectedIds: string[]
): { nextShapes: GarmentShape[]; groupId: string | null } {
  if (selectedIds.length < 2) {
    return { nextShapes: shapes, groupId: null };
  }
  const idSet = new Set(selectedIds);
  const groupId = `grp-${Date.now()}`;
  const nextShapes = shapes.map((sh) =>
    idSet.has(sh.id) ? { ...sh, groupId } : sh
  );
  return { nextShapes, groupId };
}

export function ungroupSelectedShapes(
  shapes: GarmentShape[],
  selectedIds: string[]
): { nextShapes: GarmentShape[]; ungroupedIds: string[] } {
  if (selectedIds.length === 0) {
    return { nextShapes: shapes, ungroupedIds: [] };
  }
  const groupIdsToClear = new Set<string>();
  const directIdsToClear = new Set<string>(selectedIds);

  for (const sh of shapes) {
    if (directIdsToClear.has(sh.id) && sh.groupId) {
      groupIdsToClear.add(sh.groupId);
    }
  }

  const ungroupedIds: string[] = [];
  const nextShapes = shapes.map((sh) => {
    const inTargetGroup = Boolean(sh.groupId && groupIdsToClear.has(sh.groupId));
    if (inTargetGroup || directIdsToClear.has(sh.id)) {
      ungroupedIds.push(sh.id);
      return { ...sh, groupId: undefined };
    }
    return sh;
  });

  return { nextShapes, ungroupedIds };
}

export function expandSelectionWithGroups(
  shapes: GarmentShape[],
  ids: string[]
): string[] {
  if (ids.length === 0) return [];
  const initialSet = new Set(ids);
  const activeGroups = new Set<string>();

  for (const sh of shapes) {
    if (initialSet.has(sh.id) && sh.groupId) {
      activeGroups.add(sh.groupId);
    }
  }

  if (activeGroups.size === 0) return Array.from(initialSet);

  const expanded: string[] = [];
  const seen = new Set<string>();
  for (const sh of shapes) {
    if (
      (initialSet.has(sh.id) || (sh.groupId && activeGroups.has(sh.groupId))) &&
      !seen.has(sh.id)
    ) {
      seen.add(sh.id);
      expanded.push(sh.id);
    }
  }
  return expanded;
}

export type ArrangeDirection =
  | "BRING_TO_FRONT"
  | "BRING_FORWARD"
  | "SEND_BACKWARD"
  | "SEND_TO_BACK";

export function arrangeShapesOrder(
  shapes: GarmentShape[],
  selectedIds: string[],
  direction: ArrangeDirection
): GarmentShape[] {
  if (selectedIds.length === 0 || shapes.length < 2) return shapes;
  const targetSet = new Set(selectedIds);
  const list = [...shapes];

  if (direction === "BRING_TO_FRONT") {
    const moving = list.filter((s) => targetSet.has(s.id));
    const rest = list.filter((s) => !targetSet.has(s.id));
    return [...rest, ...moving];
  }

  if (direction === "SEND_TO_BACK") {
    const moving = list.filter((s) => targetSet.has(s.id));
    const rest = list.filter((s) => !targetSet.has(s.id));
    return [...moving, ...rest];
  }

  if (direction === "BRING_FORWARD") {
    for (let i = list.length - 2; i >= 0; i--) {
      if (targetSet.has(list[i].id) && !targetSet.has(list[i + 1].id)) {
        const tmp = list[i];
        list[i] = list[i + 1];
        list[i + 1] = tmp;
      }
    }
    return list;
  }

  for (let i = 1; i < list.length; i++) {
    if (targetSet.has(list[i].id) && !targetSet.has(list[i - 1].id)) {
      const tmp = list[i];
      list[i] = list[i - 1];
      list[i - 1] = tmp;
    }
  }
  return list;
}
