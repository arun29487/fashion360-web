import { GarmentShape, StyleGraph } from "./sketchTypes";

export interface StudioHistorySnapshot {
  shapes: GarmentShape[];
  selectedIds: string[];
  seamAllowanceCmById: Record<string, number>;
  styleGraph: StyleGraph;
}

export interface StudioHistoryState {
  past: StudioHistorySnapshot[];
  present: StudioHistorySnapshot;
  future: StudioHistorySnapshot[];
}

const MAX_HISTORY_STEPS = 40;

function cloneSnapshot(snap: StudioHistorySnapshot): StudioHistorySnapshot {
  return {
    shapes: snap.shapes.map((s) => ({
      ...s,
      anchors: s.anchors ? s.anchors.map((a) => ({ ...a })) : undefined,
    })),
    selectedIds: [...snap.selectedIds],
    seamAllowanceCmById: { ...snap.seamAllowanceCmById },
    styleGraph: {
      ...snap.styleGraph,
      artboards: snap.styleGraph.artboards.map((ab) => ({ ...ab })),
      shapes: snap.styleGraph.shapes.map((s) => ({ ...s })),
      swatches: snap.styleGraph.swatches.map((sw) => ({ ...sw })),
      pomTable: snap.styleGraph.pomTable.map((p) => ({
        ...p,
        gradedSizesCm: { ...p.gradedSizesCm },
      })),
      bomItems: snap.styleGraph.bomItems.map((b) => ({ ...b })),
    },
  };
}

export function createHistoryState(
  initial: StudioHistorySnapshot
): StudioHistoryState {
  return {
    past: [],
    present: cloneSnapshot(initial),
    future: [],
  };
}

export function pushHistorySnapshot(
  state: StudioHistoryState,
  nextPresent: StudioHistorySnapshot
): StudioHistoryState {
  const nextPast = [...state.past, cloneSnapshot(state.present)].slice(
    -MAX_HISTORY_STEPS
  );
  return {
    past: nextPast,
    present: cloneSnapshot(nextPresent),
    future: [],
  };
}

export function undoHistory(state: StudioHistoryState): StudioHistoryState {
  if (state.past.length === 0) return state;
  const previous = state.past[state.past.length - 1];
  const remainingPast = state.past.slice(0, -1);
  return {
    past: remainingPast,
    present: cloneSnapshot(previous),
    future: [cloneSnapshot(state.present), ...state.future].slice(
      -MAX_HISTORY_STEPS
    ),
  };
}

export function redoHistory(state: StudioHistoryState): StudioHistoryState {
  if (state.future.length === 0) return state;
  const [next, ...remainingFuture] = state.future;
  return {
    past: [...state.past, cloneSnapshot(state.present)].slice(-MAX_HISTORY_STEPS),
    present: cloneSnapshot(next),
    future: remainingFuture,
  };
}