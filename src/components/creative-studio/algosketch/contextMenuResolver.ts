import { GarmentShape, SketchToolId } from "./sketchTypes";

export type RulerUnitId =
  | "PIXELS"
  | "POINTS"
  | "PICAS"
  | "INCHES"
  | "FEET"
  | "FEET_AND_INCHES"
  | "YARDS"
  | "MILLIMETERS"
  | "CENTIMETERS"
  | "METERS";

export type ContextHoverZone =
  | "CANVAS"
  | "OBJECT"
  | "TEXT"
  | "RULER"
  | "GUIDE"
  | "TOOL_RAIL"
  | "DOCK_TAB";

export type ContextMenuActionId =
  | "UNDO"
  | "REDO"
  | "SELECT_ALL"
  | "SELECT_ALL_ON_ARTBOARD"
  | "DESELECT_ALL"
  | "RESELECT"
  | "SELECT_INVERSE"
  | "SELECT_SAME_APPEARANCE"
  | "SELECT_SAME_APPEARANCE_ATTR"
  | "SELECT_SAME_BLENDING"
  | "SELECT_SAME_FILL_STROKE"
  | "SELECT_SAME_FILL"
  | "SELECT_SAME_OPACITY"
  | "SELECT_SAME_STROKE"
  | "SELECT_SAME_STROKE_WIDTH"
  | "SELECT_SAME_STYLE"
  | "SELECT_SAME_SYMBOL"
  | "SELECT_OBJ_SAME_LAYER"
  | "SELECT_OBJ_DIRECTION_HANDLES"
  | "SELECT_OBJ_BRISTLE_STROKES"
  | "SELECT_OBJ_BRUSH_STROKES"
  | "SELECT_OBJ_CLIPPING_MASKS"
  | "SELECT_OBJ_STRAY_POINTS"
  | "SELECT_OBJ_TEXT"
  | "TRANSFORM_AGAIN"
  | "TRANSFORM_MOVE"
  | "TRANSFORM_ROTATE_15"
  | "TRANSFORM_REFLECT_H"
  | "TRANSFORM_REFLECT_V"
  | "TRANSFORM_SCALE_110"
  | "TRANSFORM_SHEAR"
  | "TRANSFORM_EACH"
  | "RESET_BOUNDING_BOX"
  | "ARRANGE_BRING_TO_FRONT"
  | "ARRANGE_BRING_FORWARD"
  | "ARRANGE_SEND_BACKWARD"
  | "ARRANGE_SEND_TO_BACK"
  | "ARRANGE_SEND_TO_CURRENT_LAYER"
  | "GROUP_SELECTED"
  | "UNGROUP_SELECTED"
  | "ISOLATE_SELECTED"
  | "EXIT_ISOLATION"
  | "TOGGLE_LOCK_SELECTED"
  | "HIDE_SELECTED"
  | "MAKE_CLIPPING_MASK"
  | "RELEASE_CLIPPING_MASK"
  | "MAKE_COMPOUND_PATH"
  | "RELEASE_COMPOUND_PATH"
  | "SIMPLIFY_PATH"
  | "SMOOTH_PATH"
  | "REFINE_SOFT_COPY"
  | "EXPORT_SELECTION"
  | "JOIN"
  | "AVERAGE_HORIZONTAL"
  | "AVERAGE_VERTICAL"
  | "AVERAGE_BOTH"
  | "CONVERT_ANCHOR_CORNER"
  | "CONVERT_ANCHOR_SMOOTH"
  | "MAKE_GUIDES"
  | "RELEASE_GUIDES"
  | "CLEAR_GUIDES"
  | "RULER_SCOPE_ARTBOARD"
  | "RULER_SCOPE_GLOBAL"
  | "RULER_UNIT_PIXELS"
  | "RULER_UNIT_POINTS"
  | "RULER_UNIT_PICAS"
  | "RULER_UNIT_INCHES"
  | "RULER_UNIT_FEET"
  | "RULER_UNIT_FEET_AND_INCHES"
  | "RULER_UNIT_YARDS"
  | "RULER_UNIT_MILLIMETERS"
  | "RULER_UNIT_CENTIMETERS"
  | "RULER_UNIT_METERS"
  | "TOGGLE_RULERS"
  | "TOGGLE_GUIDES"
  | "TOGGLE_LOCK_GUIDES"
  | "TOGGLE_GRID"
  | "TOGGLE_SMART_GUIDES"
  | "ZOOM_IN"
  | "ZOOM_OUT"
  | "ZOOM_100"
  | "DUPLICATE_SELECTED"
  | "DELETE_SELECTED";

export interface ContextMenuItem {
  id?: string;
  action?: ContextMenuActionId;
  label?: string;
  shortcut?: string;
  disabled?: boolean;
  checked?: boolean;
  danger?: boolean;
  divider?: boolean;
  dividerBefore?: boolean;
  submenu?: ContextMenuItem[];
}

export type ContextMenuEntry = ContextMenuItem;

export interface ContextMenuState {
  x: number;
  y: number;
  targetShape: GarmentShape | null;
  hoverZone?: ContextHoverZone;
}

export interface BuildContextMenuInput {
  targetShape: GarmentShape | null;
  shapes: GarmentShape[];
  selectedIds: string[];
  activeTool: SketchToolId;
  isolatedId: string | null;
  canUndo: boolean;
  canRedo: boolean;
  canReselect: boolean;
  showRulers: boolean;
  showGuides: boolean;
  guidesLocked: boolean;
  showGrid: boolean;
  smartGuidesEnabled: boolean;
  hasTransformAgain: boolean;
  hasClippingMaskSelected?: boolean;
  hasCompoundPathSelected?: boolean;
  rulerScope?: "ARTBOARD" | "GLOBAL";
  activeRulerUnit?: RulerUnitId;
  hoverZone?: ContextHoverZone;
}

export function resolveHoverZone(
  targetShape: GarmentShape | null,
  selectedIds: string[],
  shapes: GarmentShape[],
  explicitZone?: ContextHoverZone
): ContextHoverZone {
  if (explicitZone) return explicitZone;
  const effectiveIds =
    selectedIds.length > 0 ? selectedIds : targetShape ? [targetShape.id] : [];
  const primary =
    targetShape ?? shapes.find((s) => effectiveIds.includes(s.id)) ?? null;
  if (primary?.kind === "text") return "TEXT";
  if (primary) return "OBJECT";
  return "CANVAS";
}

export function buildContextMenuItems(
  input: BuildContextMenuInput
): ContextMenuItem[] {
  const {
    targetShape,
    shapes,
    selectedIds,
    activeTool,
    isolatedId,
    canReselect,
    showGuides,
    guidesLocked,
    smartGuidesEnabled,
    hasTransformAgain,
    hasClippingMaskSelected = false,
    hasCompoundPathSelected = false,
    rulerScope = "ARTBOARD",
    activeRulerUnit = "CENTIMETERS",
    hoverZone,
  } = input;

  const zone = resolveHoverZone(targetShape, selectedIds, shapes, hoverZone);
  const effectiveIds =
    selectedIds.length > 0 ? selectedIds : targetShape ? [targetShape.id] : [];
  const selectedShapes = shapes.filter((s) => effectiveIds.includes(s.id));
  const anyGrouped = selectedShapes.some((s) => Boolean(s.groupId));
  const anyLocked = selectedShapes.some((s) => Boolean(s.locked));
  const anyHidden = selectedShapes.some((s) => s.visible === false);
  const canPathEdit =
    activeTool === "direct_select" ||
    activeTool === "pen" ||
    activeTool === "curvature";

  const rulerSubmenu: ContextMenuItem[] = [
    {
      id: "ruler_scope_artboard",
      action: "RULER_SCOPE_ARTBOARD",
      label: "Artboard Rulers",
      checked: rulerScope === "ARTBOARD",
    },
    {
      id: "ruler_scope_global",
      action: "RULER_SCOPE_GLOBAL",
      label: "Global Rulers",
      checked: rulerScope === "GLOBAL",
    },
    {
      id: "ruler_unit_pixels",
      action: "RULER_UNIT_PIXELS",
      label: "Pixels",
      dividerBefore: true,
      checked: activeRulerUnit === "PIXELS",
    },
    {
      id: "ruler_unit_points",
      action: "RULER_UNIT_POINTS",
      label: "Points",
      checked: activeRulerUnit === "POINTS",
    },
    {
      id: "ruler_unit_picas",
      action: "RULER_UNIT_PICAS",
      label: "Picas",
      checked: activeRulerUnit === "PICAS",
    },
    {
      id: "ruler_unit_inches",
      action: "RULER_UNIT_INCHES",
      label: "Inches",
      checked: activeRulerUnit === "INCHES",
    },
    {
      id: "ruler_unit_feet",
      action: "RULER_UNIT_FEET",
      label: "Feet",
      checked: activeRulerUnit === "FEET",
    },
    {
      id: "ruler_unit_feet_inches",
      action: "RULER_UNIT_FEET_AND_INCHES",
      label: "Feet & Inches",
      checked: activeRulerUnit === "FEET_AND_INCHES",
    },
    {
      id: "ruler_unit_yards",
      action: "RULER_UNIT_YARDS",
      label: "Yards",
      checked: activeRulerUnit === "YARDS",
    },
    {
      id: "ruler_unit_mm",
      action: "RULER_UNIT_MILLIMETERS",
      label: "Millimeters",
      checked: activeRulerUnit === "MILLIMETERS",
    },
    {
      id: "ruler_unit_cm",
      action: "RULER_UNIT_CENTIMETERS",
      label: "Centimeters",
      checked: activeRulerUnit === "CENTIMETERS",
    },
    {
      id: "ruler_unit_m",
      action: "RULER_UNIT_METERS",
      label: "Meters",
      checked: activeRulerUnit === "METERS",
    },
  ];

  const guidesSubmenu: ContextMenuItem[] = [
    {
      id: "toggle_guides",
      action: "TOGGLE_GUIDES",
      label: showGuides ? "Hide Guides" : "Show Guides",
      shortcut: "Ctrl+;",
      checked: showGuides,
    },
    {
      id: "toggle_lock_guides",
      action: "TOGGLE_LOCK_GUIDES",
      label: guidesLocked ? "Unlock Guides" : "Lock Guides",
      shortcut: "Alt+Ctrl+;",
      checked: guidesLocked,
    },
    {
      id: "release_guides",
      action: "RELEASE_GUIDES",
      label: "Release Guides to Vector",
      shortcut: "Alt+Ctrl+5",
      dividerBefore: true,
    },
    {
      id: "clear_guides",
      action: "CLEAR_GUIDES",
      label: "Clear All Guides",
    },
  ];

  const selectSubmenu: ContextMenuItem[] = [
    {
      id: "select_all",
      action: "SELECT_ALL",
      label: "Select All",
      shortcut: "Ctrl+A",
      disabled: shapes.length === 0,
    },
    {
      id: "select_all_artboard",
      action: "SELECT_ALL_ON_ARTBOARD",
      label: "All on Active Artboard",
      disabled: shapes.length === 0,
    },
    {
      id: "deselect_all",
      action: "DESELECT_ALL",
      label: "Deselect",
      shortcut: "Ctrl+Shift+A",
      disabled: selectedIds.length === 0,
    },
    {
      id: "reselect",
      action: "RESELECT",
      label: "Reselect",
      shortcut: "Ctrl+Shift+D",
      disabled: !canReselect,
    },
    {
      id: "select_inverse",
      action: "SELECT_INVERSE",
      label: "Inverse",
      disabled: shapes.length === 0,
    },
  ];

  if (zone === "RULER") {
    return rulerSubmenu;
  }

  if (zone === "GUIDE") {
    return guidesSubmenu;
  }

  if (zone === "CANVAS") {
    return [
      {
        id: "sub_select_canvas",
        label: "Select",
        submenu: selectSubmenu,
      },
      {
        id: "sub_guides_canvas",
        label: "Guides",
        dividerBefore: true,
        submenu: guidesSubmenu,
      },
      {
        id: "sub_ruler_units",
        label: "Ruler Units & Scope",
        submenu: rulerSubmenu,
      },
      {
        id: "toggle_smart_guides",
        action: "TOGGLE_SMART_GUIDES",
        label: smartGuidesEnabled ? "Hide Smart Guides" : "Show Smart Guides",
        shortcut: "Ctrl+U",
        checked: smartGuidesEnabled,
        dividerBefore: true,
      },
    ];
  }

  if (zone === "TEXT") {
    return [
      {
        id: "text_select_all",
        action: "SELECT_OBJ_TEXT",
        label: "Select All Text Objects",
      },
      {
        id: "text_to_outline",
        action: "MAKE_COMPOUND_PATH",
        label: "Convert to Outlines",
        dividerBefore: true,
      },
      {
        id: "text_duplicate",
        action: "DUPLICATE_SELECTED",
        label: "Duplicate Label",
        shortcut: "Ctrl+D",
        dividerBefore: true,
      },
      {
        id: "text_delete",
        action: "DELETE_SELECTED",
        label: "Delete Text",
        shortcut: "Del",
        danger: true,
      },
    ];
  }

  if (zone === "TOOL_RAIL") {
    return [
      {
        id: "tool_smart_guides",
        action: "TOGGLE_SMART_GUIDES",
        label: smartGuidesEnabled ? "Hide Smart Guides" : "Show Smart Guides",
        shortcut: "Ctrl+U",
        checked: smartGuidesEnabled,
      },
      {
        id: "tool_reset_bbox",
        action: "RESET_BOUNDING_BOX",
        label: "Reset Bounding Box",
      },
    ];
  }

  if (zone === "DOCK_TAB") {
    return [
      {
        id: "dock_select_layer",
        action: "SELECT_OBJ_SAME_LAYER",
        label: "Select All on Active Artboard",
      },
      {
        id: "dock_arrange_layer",
        action: "ARRANGE_SEND_TO_CURRENT_LAYER",
        label: "Send Selection to Current Layer",
      },
    ];
  }

  const transformSubmenu: ContextMenuItem[] = [
    {
      id: "transform_again",
      action: "TRANSFORM_AGAIN",
      label: "Transform Again",
      shortcut: "Ctrl+D",
      disabled: !hasTransformAgain,
    },
    {
      id: "transform_move",
      action: "TRANSFORM_MOVE",
      label: "Move...",
      shortcut: "Shift+Ctrl+M",
      dividerBefore: true,
    },
    {
      id: "transform_rotate",
      action: "TRANSFORM_ROTATE_15",
      label: "Rotate 15°",
    },
    {
      id: "transform_reflect_h",
      action: "TRANSFORM_REFLECT_H",
      label: "Reflect Horizontal",
    },
    {
      id: "transform_reflect_v",
      action: "TRANSFORM_REFLECT_V",
      label: "Reflect Vertical",
    },
    {
      id: "transform_scale",
      action: "TRANSFORM_SCALE_110",
      label: "Scale 110%",
    },
    {
      id: "transform_shear",
      action: "TRANSFORM_SHEAR",
      label: "Shear...",
    },
    {
      id: "transform_each",
      action: "TRANSFORM_EACH",
      label: "Transform Each...",
    },
    {
      id: "reset_bbox",
      action: "RESET_BOUNDING_BOX",
      label: "Reset Bounding Box",
      dividerBefore: true,
    },
  ];

  const arrangeSubmenu: ContextMenuItem[] = [
    {
      id: "arrange_front",
      action: "ARRANGE_BRING_TO_FRONT",
      label: "Bring to Front",
      shortcut: "Shift+Ctrl+]",
    },
    {
      id: "arrange_forward",
      action: "ARRANGE_BRING_FORWARD",
      label: "Bring Forward",
      shortcut: "Ctrl+]",
    },
    {
      id: "arrange_backward",
      action: "ARRANGE_SEND_BACKWARD",
      label: "Send Backward",
      shortcut: "Ctrl+[",
    },
    {
      id: "arrange_back",
      action: "ARRANGE_SEND_TO_BACK",
      label: "Send to Back",
      shortcut: "Shift+Ctrl+[",
    },
    {
      id: "arrange_current_layer",
      action: "ARRANGE_SEND_TO_CURRENT_LAYER",
      label: "Send to Current Layer",
    },
  ];

  const sameSubmenu: ContextMenuItem[] = [
    { id: "same_fill", action: "SELECT_SAME_FILL", label: "Fill Color" },
    { id: "same_stroke", action: "SELECT_SAME_STROKE", label: "Stroke Color" },
    { id: "same_dash", action: "SELECT_SAME_FILL_STROKE", label: "Stitch / Dash" },
  ];

  const maskCompoundSubmenu: ContextMenuItem[] = [
    {
      id: "make_clip_mask",
      action: "MAKE_CLIPPING_MASK",
      label: "Make Clipping Mask",
      shortcut: "Ctrl+7",
      disabled: effectiveIds.length < 2,
    },
    {
      id: "release_clip_mask",
      action: "RELEASE_CLIPPING_MASK",
      label: "Release Clipping Mask",
      shortcut: "Alt+Ctrl+7",
      disabled: !hasClippingMaskSelected,
    },
    {
      id: "make_compound",
      action: "MAKE_COMPOUND_PATH",
      label: "Make Compound Path",
      shortcut: "Ctrl+8",
      dividerBefore: true,
      disabled: effectiveIds.length < 2,
    },
    {
      id: "release_compound",
      action: "RELEASE_COMPOUND_PATH",
      label: "Release Compound Path",
      shortcut: "Alt+Ctrl+8",
      disabled: !hasCompoundPathSelected,
    },
  ];

  const items: ContextMenuItem[] = [
    {
      id: "sub_transform",
      label: "Transform",
      submenu: transformSubmenu,
    },
    {
      id: "sub_arrange",
      label: "Arrange",
      submenu: arrangeSubmenu,
    },
    {
      id: "sub_select",
      label: "Select",
      submenu: [
        ...selectSubmenu,
        {
          id: "sub_same",
          label: "Same",
          dividerBefore: true,
          submenu: sameSubmenu,
        },
      ],
    },
    {
      id: "group_sel",
      action: "GROUP_SELECTED",
      label: "Group",
      shortcut: "Ctrl+G",
      dividerBefore: true,
      disabled: effectiveIds.length < 2,
    },
    {
      id: "ungroup_sel",
      action: "UNGROUP_SELECTED",
      label: "Ungroup",
      shortcut: "Shift+Ctrl+G",
      disabled: !anyGrouped,
    },
    {
      id: "isolate_sel",
      action: isolatedId ? "EXIT_ISOLATION" : "ISOLATE_SELECTED",
      label: isolatedId ? "Exit Isolation Mode" : "Isolate Selected Path",
    },
    {
      id: "lock_sel",
      action: "TOGGLE_LOCK_SELECTED",
      label: anyLocked ? "Unlock Selection" : "Lock Selection",
      shortcut: "Ctrl+2",
      dividerBefore: true,
    },
    {
      id: "hide_sel",
      action: "HIDE_SELECTED",
      label: anyHidden ? "Show Selection" : "Hide Selection",
      shortcut: "Ctrl+3",
    },
    {
      id: "sub_mask_compound",
      label: "Mask & Compound Path",
      dividerBefore: true,
      submenu: maskCompoundSubmenu,
    },
  ];

  if (canPathEdit) {
    items.push(
      {
        id: "join_path",
        action: "JOIN",
        label: "Join",
        shortcut: "Ctrl+J",
        dividerBefore: true,
        disabled: effectiveIds.length < 2,
      },
      {
        id: "sub_average",
        label: "Average",
        submenu: [
          {
            id: "avg_h",
            action: "AVERAGE_HORIZONTAL",
            label: "Horizontal",
            disabled: effectiveIds.length < 2,
          },
          {
            id: "avg_v",
            action: "AVERAGE_VERTICAL",
            label: "Vertical",
            disabled: effectiveIds.length < 2,
          },
          {
            id: "avg_both",
            action: "AVERAGE_BOTH",
            label: "Both",
            shortcut: "Alt+Ctrl+J",
            disabled: effectiveIds.length < 2,
          },
        ],
      },
      {
        id: "sub_convert_anchor",
        label: "Convert Anchor Point",
        submenu: [
          {
            id: "anchor_corner",
            action: "CONVERT_ANCHOR_CORNER",
            label: "Corner",
          },
          {
            id: "anchor_smooth",
            action: "CONVERT_ANCHOR_SMOOTH",
            label: "Smooth",
          },
        ],
      },
      {
        id: "simplify_path",
        action: "SIMPLIFY_PATH",
        label: "Simplify Path",
      },
      {
        id: "make_guides",
        action: "MAKE_GUIDES",
        label: "Make Guides",
        shortcut: "Ctrl+5",
      }
    );
  } else {
    items.push(
      {
        id: "simplify_path",
        action: "SIMPLIFY_PATH",
        label: "Simplify / Smooth",
        dividerBefore: true,
      },
      {
        id: "refine_soft_copy",
        action: "REFINE_SOFT_COPY",
        label: "Refine Soft-Copy Curves",
      },
      {
        id: "make_guides",
        action: "MAKE_GUIDES",
        label: "Make Guides",
        shortcut: "Ctrl+5",
      }
    );
  }

  items.push(
    {
      id: "duplicate_sel",
      action: "DUPLICATE_SELECTED",
      label: "Duplicate",
      shortcut: "Ctrl+D",
      dividerBefore: true,
    },
    {
      id: "delete_sel",
      action: "DELETE_SELECTED",
      label: "Delete",
      shortcut: "Del",
      danger: true,
    }
  );

  return items;
}
