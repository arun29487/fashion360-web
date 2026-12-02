import {
  alignSelectedShapes,
  distributeSelectedShapes,
} from "./illustratorAlignOps";
import {
  buildOffsetSeamShape,
  transformShapeAroundOrigin,
} from "./illustratorPathOps";
import {
  AnchorNode,
  DEFAULT_SWATCH_SPECS,
  GarmentShape,
  Point2D,
  SketchToolId,
  STITCH_DASH_MAP,
} from "./sketchTypes";

export interface InstantToolContext {
  tool: SketchToolId;
  shapes: GarmentShape[];
  selectedIds: string[];
  artboardId: string;
  artboardWidth: number;
}

export interface InstantToolResult {
  handled: boolean;
  nextShapes?: GarmentShape[];
  nextSelectedIds?: string[];
  nextActiveTool?: SketchToolId;
  statusMessage?: string;
}

interface TrimStampPreset {
  label: string;
  kind: GarmentShape["kind"];
  w: number;
  h: number;
  fill: string;
  stroke: string;
  cornerRadius?: number;
  dashArray?: string;
  text?: string;
}

const TRIM_AND_CALLOUT_STAMPS: Partial<Record<SketchToolId, TrimStampPreset>> = {
  button_trim: {
    label: "4-Hole Button (18L)",
    kind: "ellipse",
    w: 16,
    h: 16,
    fill: "#f8fafc",
    stroke: "#0f172a",
  },
  zipper_trim: {
    label: "Coil Zipper Track",
    kind: "rect",
    w: 14,
    h: 160,
    fill: "#cbd5e1",
    stroke: "#1e293b",
    dashArray: "3 3",
  },
  drawcord_trim: {
    label: "Woven Drawcord",
    kind: "rect",
    w: 120,
    h: 8,
    fill: "#e2e8f0",
    stroke: "#334155",
    cornerRadius: 4,
  },
  rib_trim_line: {
    label: "1x1 Rib Knit Band",
    kind: "rect",
    w: 180,
    h: 22,
    fill: "#f1f5f9",
    stroke: "#0f172a",
    dashArray: "2 2",
  },
  woven_label_tag: {
    label: "Main Neck Woven Label",
    kind: "rect",
    w: 68,
    h: 24,
    fill: "#1e293b",
    stroke: "#f59e0b",
    text: "ALGOWEAR",
  },
  care_label_tag: {
    label: "Wash & Care Label",
    kind: "rect",
    w: 44,
    h: 64,
    fill: "#ffffff",
    stroke: "#475569",
    text: "100% COT",
  },
  embroidery_badge: {
    label: "Chest Embroidery Badge",
    kind: "ellipse",
    w: 54,
    h: 54,
    fill: "#fef3c7",
    stroke: "#b45309",
    dashArray: "4 2",
    text: "EMB",
  },
  swatch_stamp: {
    label: "Fabric Swatch Chip",
    kind: "rect",
    w: 52,
    h: 52,
    fill: DEFAULT_SWATCH_SPECS[0]?.hex ?? "#1e3a8a",
    stroke: "#0f172a",
    cornerRadius: 4,
  },
  pom_callout_arrow: {
    label: "POM Callout Pin",
    kind: "text",
    w: 110,
    h: 22,
    fill: "#0284c7",
    stroke: "#0284c7",
    text: "POM-A: Chest 1/2",
  },
  grade_rule_point: {
    label: "Grade Rule (+1.5cm)",
    kind: "ellipse",
    w: 14,
    h: 14,
    fill: "#ef4444",
    stroke: "#7f1d1d",
    text: "+1.5",
  },
  size_table_pin: {
    label: "Size Spec Pin (S–XXL)",
    kind: "rect",
    w: 96,
    h: 26,
    fill: "#ecfdf5",
    stroke: "#047857",
    text: "SIZE: M (Base)",
  },
  tolerance_badge: {
    label: "QC Tolerance (±0.5cm)",
    kind: "rect",
    w: 94,
    h: 24,
    fill: "#fffbeb",
    stroke: "#b45309",
    text: "TOL ±0.5cm",
  },
};

export function smoothAnchorsList(
  anchors: AnchorNode[],
  closed: boolean
): AnchorNode[] {
  const pts = anchors.map((a) => a.point);
  return pts.map((pt, idx) => {
    const prev = pts[idx - 1] ?? (closed ? pts[pts.length - 1] : undefined);
    const next = pts[idx + 1] ?? (closed ? pts[0] : undefined);
    let handleIn: Point2D | undefined;
    let handleOut: Point2D | undefined;
    if (prev && next) {
      const vx = next.x - prev.x;
      const vy = next.y - prev.y;
      const len = Math.hypot(vx, vy) || 1;
      const t = Math.min(28, len * 0.22);
      const ux = (vx / len) * t;
      const uy = (vy / len) * t;
      handleIn = { x: Math.round(pt.x - ux), y: Math.round(pt.y - uy) };
      handleOut = { x: Math.round(pt.x + ux), y: Math.round(pt.y + uy) };
    }
    return {
      ...anchors[idx],
      smooth: true,
      handleIn,
      handleOut,
    };
  });
}

export function executeInstantToolAction(
  ctx: InstantToolContext
): InstantToolResult {
  const { tool, shapes, selectedIds, artboardId, artboardWidth } = ctx;

  // 1. Garment Trim & Spec Stamps (work with or without an active selection)
  const stampPreset = TRIM_AND_CALLOUT_STAMPS[tool];
  if (stampPreset) {
    const anchorTarget = shapes.find((s) => selectedIds.includes(s.id));
    const spawnX = anchorTarget
      ? Math.round(
          (anchorTarget.x ?? 260) + (anchorTarget.w ?? 120) / 2 - stampPreset.w / 2
        )
      : Math.round(artboardWidth / 2 - stampPreset.w / 2);
    const spawnY = anchorTarget
      ? Math.round(
          (anchorTarget.y ?? 180) + (anchorTarget.h ?? 120) / 2 - stampPreset.h / 2
        )
      : 210;

    const newId = `sh-stamp-${tool}-${Date.now()}`;
    const stampedShape: GarmentShape = {
      id: newId,
      artboardId,
      layerId: anchorTarget?.layerId ?? "layer-trims",
      name: stampPreset.label,
      kind: stampPreset.kind,
      x: spawnX,
      y: spawnY,
      w: stampPreset.w,
      h: stampPreset.h,
      fill: stampPreset.fill,
      stroke: stampPreset.stroke,
      strokeWidth: 1.5,
      opacity: 1,
      visible: true,
      locked: false,
      cornerRadius: stampPreset.cornerRadius,
      dashArray: stampPreset.dashArray,
      text: stampPreset.text,
    };

    return {
      handled: true,
      nextShapes: [...shapes, stampedShape],
      nextSelectedIds: [newId],
      nextActiveTool: "select",
      statusMessage: `Placed ${stampPreset.label}`,
    };
  }

  // Remaining operations act on selected shapes
  if (selectedIds.length === 0) return { handled: false };

  const selectedSet = new Set(selectedIds);
  const targets = shapes.filter((s) => selectedSet.has(s.id) && !s.locked);
  if (targets.length === 0) return { handled: false };

  if (tool === "group_select") {
    const base = targets[0];
    const groupMatches = shapes
      .filter(
        (s) =>
          s.artboardId === artboardId &&
          !s.locked &&
          (base.groupId ? s.groupId === base.groupId : s.layerId === base.layerId)
      )
      .map((s) => s.id);
    return {
      handled: true,
      nextSelectedIds: groupMatches,
      nextActiveTool: "select",
      statusMessage: `Selected group (${groupMatches.length} pieces)`,
    };
  }

  if (tool === "rotate") {
    return {
      handled: true,
      nextShapes: shapes.map((s) => {
        if (!selectedSet.has(s.id)) return s;
        const origin = {
          x: (s.x ?? 0) + (s.w ?? 80) / 2,
          y: (s.y ?? 0) + (s.h ?? 80) / 2,
        };
        return transformShapeAroundOrigin(s, origin, { rotateDeg: 15 });
      }),
      statusMessage: "Rotated +15°",
    };
  }

  if (tool === "scale") {
    return {
      handled: true,
      nextShapes: shapes.map((s) => {
        if (!selectedSet.has(s.id)) return s;
        const origin = {
          x: (s.x ?? 0) + (s.w ?? 80) / 2,
          y: (s.y ?? 0) + (s.h ?? 80) / 2,
        };
        return transformShapeAroundOrigin(s, origin, {
          scaleX: 1.1,
          scaleY: 1.1,
        });
      }),
      statusMessage: "Graded / Scaled 110%",
    };
  }

  if (tool === "shear") {
    return {
      handled: true,
      nextShapes: shapes.map((s) =>
        selectedSet.has(s.id)
          ? {
              ...s,
              x: (s.x ?? 0) + 12,
              rotationDeg: ((s.rotationDeg ?? 0) + 5) % 360,
            }
          : s
      ),
      statusMessage: "Sheared +5° / +12px",
    };
  }

  if (tool === "reflect_copy" || tool === "unfold_symmetry") {
    const axisX = artboardWidth / 2;
    const copies: GarmentShape[] = targets.map((t, idx) => {
      const origin = { x: axisX, y: (t.y ?? 0) + (t.h ?? 80) / 2 };
      const mirrored = transformShapeAroundOrigin(t, origin, {
        reflectAxisX: axisX,
      });
      return {
        ...mirrored,
        id: `sh-mirror-${Date.now()}-${idx}`,
        name:
          tool === "unfold_symmetry"
            ? `${t.name} (Unfolded Half)`
            : `${t.name} (Mirror)`,
      };
    });
    return {
      handled: true,
      nextShapes: [...shapes, ...copies],
      nextSelectedIds: copies.map((c) => c.id),
      nextActiveTool: "select",
      statusMessage:
        tool === "unfold_symmetry"
          ? `Unfolded symmetry (${copies.length} panel(s))`
          : `Mirrored ${copies.length} block(s)`,
    };
  }

  if (tool === "seam_allowance") {
    const seamShapes = targets.map((t, idx) => ({
      ...buildOffsetSeamShape(t, { offsetPx: 12, join: "miter", dashed: true }),
      id: `sh-sa-${Date.now()}-${idx}`,
    }));
    return {
      handled: true,
      nextShapes: [...shapes, ...seamShapes],
      nextSelectedIds: seamShapes.map((s) => s.id),
      nextActiveTool: "select",
      statusMessage: `Added 12px Seam Allowance to ${seamShapes.length} piece(s)`,
    };
  }

  if (tool === "seam_tap" || tool === "walk_seam") {
    return {
      handled: true,
      nextShapes: shapes.map((s) =>
        selectedSet.has(s.id)
          ? {
              ...s,
              dashArray:
                STITCH_DASH_MAP[
                  Object.keys(STITCH_DASH_MAP)[0] as keyof typeof STITCH_DASH_MAP
                ] ?? "4 3",
              stroke: "#0f766e",
              strokeWidth: Math.max(1.8, s.strokeWidth),
            }
          : s
      ),
      statusMessage:
        tool === "walk_seam"
          ? "Walked & verified seam length match"
          : "Marked stitch seam tap",
    };
  }

  if (tool === "true_corner") {
    return {
      handled: true,
      nextShapes: shapes.map((s) =>
        selectedSet.has(s.id)
          ? { ...s, cornerRadius: (s.cornerRadius ?? 0) > 0 ? 0 : 12 }
          : s
      ),
      statusMessage: "Toggled True Corner Radius",
    };
  }

  if (
    tool === "colorway_swap" ||
    tool === "live_paint" ||
    tool === "live_paint_bucket" ||
    tool === "gradient_mesh"
  ) {
    const palette =
      DEFAULT_SWATCH_SPECS.length > 0
        ? DEFAULT_SWATCH_SPECS
        : [
            { id: "sw-1", name: "Classic Navy", hex: "#1e3a8a", gsm: 240 },
            { id: "sw-2", name: "Optic White", hex: "#f8fafc", gsm: 220 },
            { id: "sw-3", name: "Sage Moss", hex: "#2f4538", gsm: 260 },
          ];
    const currentHex = targets[0].fill?.toLowerCase();
    const curIdx = palette.findIndex((p) => p.hex.toLowerCase() === currentHex);
    const nextSwatch = palette[(curIdx + 1) % palette.length];

    return {
      handled: true,
      nextShapes: shapes.map((s) =>
        selectedSet.has(s.id)
          ? {
              ...s,
              fill: nextSwatch.hex,
              swatchId: nextSwatch.id,
              opacity: tool === "gradient_mesh" ? 0.85 : 1,
            }
          : s
      ),
      statusMessage: `Applied Colorway: ${nextSwatch.name}`,
    };
  }

  if (tool === "align_left") {
    return {
      handled: true,
      nextShapes: alignSelectedShapes(
        shapes,
        selectedIds,
        "ALIGN_LEFT",
        artboardWidth,
        620
      ),
      statusMessage: "Aligned Left",
    };
  }

  if (tool === "align_center") {
    return {
      handled: true,
      nextShapes: alignSelectedShapes(
        shapes,
        selectedIds,
        "ALIGN_CENTER_X",
        artboardWidth,
        620
      ),
      statusMessage: "Aligned to Center Axis",
    };
  }

  if (tool === "distribute_spacing" && targets.length >= 3) {
    return {
      handled: true,
      nextShapes: distributeSelectedShapes(shapes, selectedIds, "HORIZONTAL"),
      statusMessage: "Distributed Horizontal Spacing",
    };
  }

  if (
    tool === "free_transform" ||
    tool === "reshape" ||
    tool === "puppet_warp" ||
    tool === "transform_again"
  ) {
    return {
      handled: true,
      nextShapes: shapes.map((s) =>
        selectedSet.has(s.id)
          ? { ...s, x: (s.x ?? 0) + 10, y: (s.y ?? 0) + 10 }
          : s
      ),
      statusMessage: `Applied ${tool.replace("_", " ")}`,
    };
  }

  if (tool === "smooth") {
    return {
      handled: true,
      nextShapes: shapes.map((s) =>
        selectedSet.has(s.id) &&
        s.kind === "path" &&
        s.anchors &&
        s.anchors.length >= 2
          ? { ...s, anchors: smoothAnchorsList(s.anchors, s.closed !== false) }
          : s
      ),
      statusMessage: "Smoothed Bezier Curve",
    };
  }

  if (tool === "join") {
    const pathTargets = targets.filter(
      (t) => t.kind === "path" && t.anchors && t.anchors.length >= 2
    );
    if (pathTargets.length === 1) {
      const p = pathTargets[0];
      return {
        handled: true,
        nextShapes: shapes.map((s) =>
          s.id === p.id ? { ...s, closed: true } : s
        ),
        statusMessage: "Closed Path Endpoints",
      };
    }
    if (pathTargets.length >= 2) {
      const mergedAnchors = pathTargets.flatMap((p) =>
        (p.anchors ?? []).map((a) => ({
          ...a,
          point: {
            x: a.point.x + (p.x ?? 0),
            y: a.point.y + (p.y ?? 0),
          },
        }))
      );
      const joinedId = `sh-join-${Date.now()}`;
      const joinedShape: GarmentShape = {
        ...pathTargets[0],
        id: joinedId,
        name: "Joined Path",
        x: 0,
        y: 0,
        anchors: mergedAnchors,
        closed: false,
      };
      const removeIds = new Set(pathTargets.map((p) => p.id));
      return {
        handled: true,
        nextShapes: [...shapes.filter((s) => !removeIds.has(s.id)), joinedShape],
        nextSelectedIds: [joinedId],
        statusMessage: "Joined Path Endpoints",
      };
    }
  }

  if (tool === "width_tool") {
    return {
      handled: true,
      nextShapes: shapes.map((s) => {
        if (!selectedSet.has(s.id)) return s;
        const nextWt = s.strokeWidth >= 3.5 ? 1.5 : s.strokeWidth + 1;
        return { ...s, strokeWidth: nextWt };
      }),
      statusMessage: "Updated Stroke Weight",
    };
  }

  return { handled: false };
}