export type StudioModuleKey =
  | "merchandising_radar"
  | "trend_intelligence"
  | "silhouette_studio"
  | "color_swatch_lab"
  | "drape_fit_studio"
  | "linesheet_collection_studio"
  | "motion_campaign_studio"
  | "tech_pack_bom_engine"
  | "supply_chain_hub";

export type LifecycleStage =
  | "TREND_BRIEF"
  | "DRAFT_SKETCH"
  | "FIT_DRAPE_CHECK"
  | "LINESHEET_READY"
  | "APPROVED_LOCKED";

export type ArtboardKind = "FRONT_FLAT" | "BACK_FLAT" | "DETAIL_CALLOUT";

export type CornerStyle = "ROUND" | "INVERTED" | "CHAMFER";

export type StitchPreset =
  | "SOLID_SEAM"
  | "SINGLE_NEEDLE"
  | "TWIN_NEEDLE"
  | "CHAINSTITCH"
  | "ZIG_ZAG";

export type BooleanOp = "UNION" | "SUBTRACT" | "INTERSECT" | "DIVIDE";

export type ToolGroupId =
  | "SELECTION_TRANSFORM"
  | "VECTOR_CURVES"
  | "GARMENT_BLOCKS"
  | "SEAM_STITCH_PATTERN"
  | "TRIM_ARTWORK_COLOR"
  | "POM_GRADING"
  | "VIEW_ARTBOARD";

export type SketchToolId =
  // 1â€“16: Selection & Transform
  | "select"
  | "direct_select"
  | "group_select"
  | "lasso_select"
  | "magic_wand_select"
  | "rotate"
  | "reflect_copy"
  | "scale"
  | "shear"
  | "reshape"
  | "free_transform"
  | "puppet_warp"
  | "transform_again"
  | "align_left"
  | "align_center"
  | "distribute_spacing"
  // 17â€“34: Vector & Bezier Curves
  | "pen"
  | "add_anchor"
  | "delete_anchor"
  | "convert_anchor"
  | "curvature"
  | "pencil"
  | "smooth"
  | "path_eraser"
  | "scissors"
  | "knife"
  | "join"
  | "line"
  | "arc"
  | "spiral"
  | "polar_grid"
  | "rectangular_grid"
  | "width_tool"
  | "shape_builder"
  // 35â€“54: Garment Drafting & Blocks
  | "rect"
  | "rounded_rect"
  | "ellipse"
  | "polygon"
  | "star"
  | "crew_neck_block"
  | "v_neck_block"
  | "scoop_neck_block"
  | "collar_stand_block"
  | "polo_placket_block"
  | "drop_shoulder_block"
  | "raglan_sleeve_block"
  | "set_in_sleeve_block"
  | "cuff_band_block"
  | "waistband_block"
  | "jogger_leg_block"
  | "pocket_bag_block"
  | "yoke_panel_block"
  | "hood_panel_block"
  | "gusset_block"
  // 55â€“74: Seam, Stitch, Notch & Pattern Engineering
  | "stitch"
  | "single_needle_stitch"
  | "twin_needle_stitch"
  | "coverstitch_hem"
  | "chainstitch_seam"
  | "zigzag_seam"
  | "overlock_edge"
  | "seam_allowance"
  | "seam_tap"
  | "grainline"
  | "fold_line"
  | "center_front_axis"
  | "center_back_axis"
  | "notch"
  | "dart_draft"
  | "pleat_draft"
  | "gather_line"
  | "walk_seam"
  | "true_corner"
  | "unfold_symmetry"
  // 75â€“90: Trim, Artwork, Print Placement & Color
  | "eyedropper"
  | "live_paint"
  | "live_paint_bucket"
  | "gradient_mesh"
  | "swatch_stamp"
  | "button_trim"
  | "zipper_trim"
  | "drawcord_trim"
  | "rib_trim_line"
  | "woven_label_tag"
  | "care_label_tag"
  | "chest_print_box"
  | "back_print_box"
  | "sleeve_print_box"
  | "embroidery_badge"
  | "colorway_swap"
  // 91â€“99: POM & Grading
  | "dimension_pom"
  | "type"
  | "vertical_type"
  | "area_type"
  | "path_type"
  | "pom_callout_arrow"
  | "tolerance_badge"
  | "grade_rule_point"
  | "size_table_pin"
  // 100â€“107: View, Artboard & Utility
  | "pan"
  | "zoom"
  | "artboard_tool"
  | "slice_tool"
  | "measure_tool"
  | "snap_toggle"
  | "mirror_toggle"
  | "callout_pin";

export interface SketchToolDef {
  id: SketchToolId;
  label: string;
  shortcut?: string;
  group: ToolGroupId;
}

export const TOOL_GROUP_LABELS: Record<ToolGroupId, string> = {
  SELECTION_TRANSFORM: "Select & Transform",
  VECTOR_CURVES: "Vector & Bezier",
  GARMENT_BLOCKS: "Garment Blocks",
  SEAM_STITCH_PATTERN: "Seam, Stitch & Notch",
  TRIM_ARTWORK_COLOR: "Trim, Print & Color",
  POM_GRADING: "POM & Grading",
  VIEW_ARTBOARD: "View & Artboard",
};

export const SKETCH_TOOLS_107: SketchToolDef[] = [
  // 1â€“16: Selection & Transform
  { id: "select", label: "Selection Tool", shortcut: "V", group: "SELECTION_TRANSFORM" },
  { id: "direct_select", label: "Direct Selection", shortcut: "A", group: "SELECTION_TRANSFORM" },
  { id: "group_select", label: "Group Selection", group: "SELECTION_TRANSFORM" },
  { id: "lasso_select", label: "Lasso Selection", shortcut: "Q", group: "SELECTION_TRANSFORM" },
  { id: "magic_wand_select", label: "Magic Wand", shortcut: "Y", group: "SELECTION_TRANSFORM" },
  { id: "rotate", label: "Rotate Tool", shortcut: "R", group: "SELECTION_TRANSFORM" },
  { id: "reflect_copy", label: "Reflect & Mirror Copy", shortcut: "O", group: "SELECTION_TRANSFORM" },
  { id: "scale", label: "Scale Tool", shortcut: "S", group: "SELECTION_TRANSFORM" },
  { id: "shear", label: "Shear / Skew Tool", group: "SELECTION_TRANSFORM" },
  { id: "reshape", label: "Reshape Curve", group: "SELECTION_TRANSFORM" },
  { id: "free_transform", label: "Free Transform", shortcut: "E", group: "SELECTION_TRANSFORM" },
  { id: "puppet_warp", label: "Drape Warp Pin", group: "SELECTION_TRANSFORM" },
  { id: "transform_again", label: "Transform Again", group: "SELECTION_TRANSFORM" },
  { id: "align_left", label: "Align Left Edge", group: "SELECTION_TRANSFORM" },
  { id: "align_center", label: "Align Center Axis", group: "SELECTION_TRANSFORM" },
  { id: "distribute_spacing", label: "Distribute Spacing", group: "SELECTION_TRANSFORM" },

  // 17â€“34: Vector & Bezier Curves
  { id: "pen", label: "Pen / Bezier Tool", shortcut: "P", group: "VECTOR_CURVES" },
  { id: "add_anchor", label: "Add Anchor Point", shortcut: "+", group: "VECTOR_CURVES" },
  { id: "delete_anchor", label: "Delete Anchor Point", shortcut: "-", group: "VECTOR_CURVES" },
  { id: "convert_anchor", label: "Convert Anchor Point", shortcut: "C", group: "VECTOR_CURVES" },
  { id: "curvature", label: "Curvature Pen", group: "VECTOR_CURVES" },
  { id: "pencil", label: "Freehand Pencil", shortcut: "N", group: "VECTOR_CURVES" },
  { id: "smooth", label: "Smooth Curve", group: "VECTOR_CURVES" },
  { id: "path_eraser", label: "Path Eraser", group: "VECTOR_CURVES" },
  { id: "scissors", label: "Scissors Cut", group: "VECTOR_CURVES" },
  { id: "knife", label: "Pattern Knife", group: "VECTOR_CURVES" },
  { id: "join", label: "Join Endpoints", group: "VECTOR_CURVES" },
  { id: "line", label: "Line Segment", shortcut: "\\", group: "VECTOR_CURVES" },
  { id: "arc", label: "Arc Segment", group: "VECTOR_CURVES" },
  { id: "spiral", label: "Spiral / Curl", group: "VECTOR_CURVES" },
  { id: "polar_grid", label: "Radial Guide Grid", group: "VECTOR_CURVES" },
  { id: "rectangular_grid", label: "Spec Grid", group: "VECTOR_CURVES" },
  { id: "width_tool", label: "Stroke Width Tool", shortcut: "W", group: "VECTOR_CURVES" },
  { id: "shape_builder", label: "Shape Builder", group: "VECTOR_CURVES" },

  // 35â€“54: Garment Drafting & Blocks
  { id: "rect", label: "Rectangle Block", shortcut: "M", group: "GARMENT_BLOCKS" },
  { id: "rounded_rect", label: "Rounded Block", group: "GARMENT_BLOCKS" },
  { id: "ellipse", label: "Ellipse / Armhole", shortcut: "L", group: "GARMENT_BLOCKS" },
  { id: "polygon", label: "Polygon Panel", group: "GARMENT_BLOCKS" },
  { id: "star", label: "Motif Star", group: "GARMENT_BLOCKS" },

  // 55â€“74: Seam, Stitch, Notch & Pattern Engineering
  { id: "stitch", label: "Stitch Line Tool", group: "SEAM_STITCH_PATTERN" },
  { id: "single_needle_stitch", label: "1-Needle Lockstitch", group: "SEAM_STITCH_PATTERN" },
  { id: "twin_needle_stitch", label: "Twin-Needle Coverstitch", group: "SEAM_STITCH_PATTERN" },
  { id: "coverstitch_hem", label: "Hem Coverstitch", group: "SEAM_STITCH_PATTERN" },
  { id: "chainstitch_seam", label: "Chainstitch Seam", group: "SEAM_STITCH_PATTERN" },
  { id: "zigzag_seam", label: "Zig-Zag Stitch", group: "SEAM_STITCH_PATTERN" },
  { id: "overlock_edge", label: "Overlock / Serger Edge", group: "SEAM_STITCH_PATTERN" },
  { id: "seam_allowance", label: "Seam Allowance Offset", group: "SEAM_STITCH_PATTERN" },
  { id: "seam_tap", label: "Seam Tape Line", group: "SEAM_STITCH_PATTERN" },
  { id: "grainline", label: "Grainline Arrow", group: "SEAM_STITCH_PATTERN" },
  { id: "fold_line", label: "On-Fold Line", group: "SEAM_STITCH_PATTERN" },
  { id: "center_front_axis", label: "Center Front (CF) Line", group: "SEAM_STITCH_PATTERN" },
  { id: "center_back_axis", label: "Center Back (CB) Line", group: "SEAM_STITCH_PATTERN" },
  { id: "notch", label: "Pattern Notch Mark", group: "SEAM_STITCH_PATTERN" },
  { id: "dart_draft", label: "Dart Draft Tool", group: "SEAM_STITCH_PATTERN" },
  { id: "pleat_draft", label: "Pleat Draft Tool", group: "SEAM_STITCH_PATTERN" },
  { id: "gather_line", label: "Gather / Shirr Line", group: "SEAM_STITCH_PATTERN" },
  { id: "walk_seam", label: "Walk Seam Check", group: "SEAM_STITCH_PATTERN" },
  { id: "true_corner", label: "True Corner Blend", group: "SEAM_STITCH_PATTERN" },
  { id: "unfold_symmetry", label: "Unfold Symmetry", group: "SEAM_STITCH_PATTERN" },

  // 75â€“90: Trim, Artwork, Print Placement & Color
  { id: "eyedropper", label: "Eyedropper Color", shortcut: "I", group: "TRIM_ARTWORK_COLOR" },
  { id: "live_paint", label: "Live Swatch Fill", shortcut: "K", group: "TRIM_ARTWORK_COLOR" },
  { id: "live_paint_bucket", label: "Fill Bucket", group: "TRIM_ARTWORK_COLOR" },
  { id: "gradient_mesh", label: "Wash / Dye Shading", shortcut: "U", group: "TRIM_ARTWORK_COLOR" },
  { id: "swatch_stamp", label: "Stamp Pantone Swatch", group: "TRIM_ARTWORK_COLOR" },
  { id: "button_trim", label: "Button Trim Marker", group: "TRIM_ARTWORK_COLOR" },
  { id: "zipper_trim", label: "Zipper / Placket Trim", group: "TRIM_ARTWORK_COLOR" },
  { id: "drawcord_trim", label: "Drawcord / Aglet Trim", group: "TRIM_ARTWORK_COLOR" },
  { id: "rib_trim_line", label: "Rib Trim Spec", group: "TRIM_ARTWORK_COLOR" },
  { id: "woven_label_tag", label: "Main Woven Label", group: "TRIM_ARTWORK_COLOR" },
  { id: "care_label_tag", label: "Wash / Care Label", group: "TRIM_ARTWORK_COLOR" },
  { id: "chest_print_box", label: "Chest Print Placement", group: "TRIM_ARTWORK_COLOR" },
  { id: "back_print_box", label: "Back Print Placement", group: "TRIM_ARTWORK_COLOR" },
  { id: "sleeve_print_box", label: "Sleeve Print Placement", group: "TRIM_ARTWORK_COLOR" },
  { id: "embroidery_badge", label: "Embroidery Crest / Badge", group: "TRIM_ARTWORK_COLOR" },
  { id: "colorway_swap", label: "Colorway Swap", group: "TRIM_ARTWORK_COLOR" },

  // 91â€“99: POM & Grading
  { id: "dimension_pom", label: "POM Dimension Line", group: "POM_GRADING" },
  { id: "type", label: "Spec Callout Text", shortcut: "T", group: "POM_GRADING" },
  { id: "vertical_type", label: "Vertical Label Text", group: "POM_GRADING" },
  { id: "area_type", label: "Spec Note Box", group: "POM_GRADING" },
  { id: "path_type", label: "Curve Note Text", group: "POM_GRADING" },
  { id: "pom_callout_arrow", label: "POM Leader Arrow", group: "POM_GRADING" },
  { id: "tolerance_badge", label: "Tolerance (+/-) Tag", group: "POM_GRADING" },
  { id: "grade_rule_point", label: "Grade Rule Anchor", group: "POM_GRADING" },
  { id: "size_table_pin", label: "Size Spec Pin", group: "POM_GRADING" },

  // 100â€“107: View, Artboard & Utility
  { id: "pan", label: "Pan Canvas", shortcut: "H", group: "VIEW_ARTBOARD" },
  { id: "zoom", label: "Zoom Canvas", shortcut: "Z", group: "VIEW_ARTBOARD" },
  { id: "artboard_tool", label: "Artboard Setup", shortcut: "Shift+O", group: "VIEW_ARTBOARD" },
  { id: "slice_tool", label: "Detail Callout Crop", shortcut: "Shift+K", group: "VIEW_ARTBOARD" },
  { id: "measure_tool", label: "Ruler Distance Check", group: "VIEW_ARTBOARD" },
  { id: "snap_toggle", label: "Grid Snap Toggle", group: "VIEW_ARTBOARD" },
  { id: "mirror_toggle", label: "Mirror Axis Toggle", group: "VIEW_ARTBOARD" },
  { id: "callout_pin", label: "Technical Note Pin", group: "VIEW_ARTBOARD" },
];

export type StudioBlendMode =
  | "normal"
  | "multiply"
  | "screen"
  | "overlay"
  | "soft-light"
  | "color";

export type LayerRoleTag =
  | "BASE_BLOCK"
  | "ARTWORK"
  | "PRINT_FILL"
  | "WASH_TEXTURE"
  | "EMBROIDERY_TRIM"
  | "TYPOGRAPHY"
  | "ANNOTATION"
  | "GUIDE";

export type SymmetryAxis =
  | "NONE"
  | "CENTER_VERTICAL"
  | "CENTER_HORIZONTAL";

export interface Point2D {
  x: number;
  y: number;
}

export interface AnchorNode {
  id: string;
  point: Point2D;
  handleIn?: Point2D;
  handleOut?: Point2D;
  smooth: boolean;
}

export interface GarmentShape {
  id: string;
  artboardId: string;
  layerId: string;
  groupId?: string;
  symbolId?: string;
  name: string;
  kind:
    | "path"
    | "rect"
    | "ellipse"
    | "polygon"
    | "star"
    | "arc"
    | "line"
    | "stitch"
    | "seam_allowance"
    | "grainline"
    | "notch"
    | "dimension_pom"
    | "text";
  anchors?: AnchorNode[];
  closed?: boolean;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  rotationDeg?: number;
  cornerRadius?: number;
  cornerStyle?: CornerStyle;
  sides?: number;
  starInnerRatio?: number;
  startAngleDeg?: number;
  endAngleDeg?: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
  stitchPreset?: StitchPreset;
  dashArray?: string;
  opacity: number;
  blendMode?: StudioBlendMode;
  clipToShapeId?: string;
  isClipMask?: boolean;
  isCompoundPath?: boolean;
  mirrorAxis?: SymmetryAxis;
  layerTag?: LayerRoleTag;
  swatchId?: string;
  pomCode?: string;
  measurementCm?: number;
  text?: string;
  fontSize?: number;
  symbolMasterId?: string;
  symbolInstanceOfId?: string;
  locked: boolean;
  visible: boolean;
}

export interface SketchArtboard {
  id: string;
  kind: ArtboardKind;
  label: string;
  width: number;
  height: number;
  showCenterAxis: boolean;
}

export interface FabricSwatchSpec {
  id: string;
  pantoneCode: string;
  name: string;
  hex: string;
  lab?: { l: number; a: number; b: number };
  fabricQuality: string;
  gsm: number;
  composition: string;
  structure: "KNIT" | "WOVEN" | "RIB" | "TRIM";
  warpShrinkagePct: number;
  weftShrinkagePct: number;
  stretchPct: number;
}

export interface PomGradeRow {
  pomCode: string;
  description: string;
  toleranceCm: number;
  baseSizeCm: number;
  gradedSizesCm: Record<string, number>;
}

export interface BomLineItem {
  id: string;
  category:
    | "MAIN_FABRIC"
    | "CONTRAST_FABRIC"
    | "RIB_TRIM"
    | "THREAD"
    | "LABEL"
    | "PACKAGING";
  materialName: string;
  swatchId?: string;
  consumptionPerGarment: number;
  unit: "kg" | "m" | "pcs" | "cones";
  wastagePct: number;
  unitRateInr: number;
}

export interface StyleGraph {
  styleCode: string;
  styleName: string;
  brand: string;
  category: string;
  season: string;
  lifecycleStage: LifecycleStage;
  version: number;
  targetCycleDays: number;
  moqUnits: number;
  targetMarginPct: number;
  samMinutes: number;
  fobCostInr: number;
  artboards: SketchArtboard[];
  shapes: GarmentShape[];
  swatches: FabricSwatchSpec[];
  pomTable: PomGradeRow[];
  bomItems: BomLineItem[];
  updatedAt: string;
}

export const STITCH_DASH_MAP: Record<StitchPreset, string | undefined> = {
  SOLID_SEAM: undefined,
  SINGLE_NEEDLE: "4 3",
  TWIN_NEEDLE: "3 2",
  CHAINSTITCH: "6 2 2 2",
  ZIG_ZAG: "2 2",
};

export const DEFAULT_ARTBOARDS: SketchArtboard[] = [
  {
    id: "ab-front",
    kind: "FRONT_FLAT",
    label: "Front Flat",
    width: 1120,
    height: 620,
    showCenterAxis: true,
  },
  {
    id: "ab-back",
    kind: "BACK_FLAT",
    label: "Back Flat",
    width: 1120,
    height: 620,
    showCenterAxis: true,
  },
  {
    id: "ab-detail",
    kind: "DETAIL_CALLOUT",
    label: "Detail & Trim Callouts",
    width: 1120,
    height: 620,
    showCenterAxis: false,
  },
];

export const DEFAULT_SWATCH_SPECS: FabricSwatchSpec[] = [
  {
    id: "sw-classic-blue",
    pantoneCode: "19-4052 TCX",
    name: "Classic Blue",
    hex: "#0F4C81",
    fabricQuality: "240 GSM Supima Single Jersey",
    gsm: 240,
    composition: "100% Combed Cotton",
    structure: "KNIT",
    warpShrinkagePct: 3.5,
    weftShrinkagePct: 3.0,
    stretchPct: 18,
  },
  {
    id: "sw-bright-white",
    pantoneCode: "11-0601 TCX",
    name: "Bright White",
    hex: "#F4F5F0",
    fabricQuality: "220 GSM Compact Jersey",
    gsm: 220,
    composition: "100% Cotton",
    structure: "KNIT",
    warpShrinkagePct: 3.0,
    weftShrinkagePct: 2.5,
    stretchPct: 16,
  },
  {
    id: "sw-caviar-black",
    pantoneCode: "19-4008 TCX",
    name: "Caviar Black",
    hex: "#1E2022",
    fabricQuality: "260 GSM French Terry",
    gsm: 260,
    composition: "95% Cotton / 5% Elastane",
    structure: "KNIT",
    warpShrinkagePct: 3.0,
    weftShrinkagePct: 3.0,
    stretchPct: 24,
  },
];

export const MIN_ZOOM = 25;
export const MAX_ZOOM = 6000;
