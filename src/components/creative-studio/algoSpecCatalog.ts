import { VectorTool } from "./studioTypes";

export interface AlgoSpecToolSpec {
  code: string;
  name: string;
  mappedTool?: VectorTool;
}

export const ALGO_SPEC_CATALOG: AlgoSpecToolSpec[] = [
  { code: "ALGO-001", name: "Select / Move", mappedTool: "select" },
  { code: "ALGO-002", name: "Direct Anchor Nudge", mappedTool: "select" },
  { code: "ALGO-003", name: "Pen Path", mappedTool: "pen" },
  { code: "ALGO-004", name: "Bezier Curve", mappedTool: "bezier" },
  { code: "ALGO-005", name: "Seam Line", mappedTool: "line" },
  { code: "ALGO-006", name: "Topstitch", mappedTool: "topstitch" },
  { code: "ALGO-007", name: "Rectangle Block", mappedTool: "rect" },
  { code: "ALGO-008", name: "Ellipse / Neckline", mappedTool: "ellipse" },
  { code: "ALGO-009", name: "Panel Poly", mappedTool: "poly" },
  { code: "ALGO-010", name: "POM Label", mappedTool: "text" },
  { code: "ALGO-011", name: "POM Measure", mappedTool: "dimension" },
  { code: "ALGO-012", name: "Scale Block", mappedTool: "scale" },
  { code: "ALGO-013", name: "Rotate Block", mappedTool: "rotate" },
  { code: "ALGO-014", name: "Seam Offset", mappedTool: "offset" },
  { code: "ALGO-015", name: "Duplicate SKU", mappedTool: "duplicate" },
  { code: "ALGO-016", name: "Eyedropper Swatch", mappedTool: "eyedropper" },
  { code: "ALGO-017", name: "Eraser / Trim", mappedTool: "eraser" },
  { code: "ALGO-018", name: "Pan / Hand", mappedTool: "pan" },
  { code: "ALGO-019", name: "Collar Stand Draft" },
  { code: "ALGO-020", name: "Rib Cuff Spec" },
  { code: "ALGO-021", name: "Hem Placket Spec" },
  { code: "ALGO-022", name: "Raglan Sleeve Line" },
  { code: "ALGO-023", name: "Set-In Armhole Curve" },
  { code: "ALGO-024", name: "Drop-Shoulder Line" },
  { code: "ALGO-025", name: "Yoke Seam Guide" },
  { code: "ALGO-026", name: "Dart Intake Marker" },
  { code: "ALGO-027", name: "Pleat Fold Guide" },
  { code: "ALGO-028", name: "Gusset Panel Spec" },
  { code: "ALGO-029", name: "Pocket Welt Box" },
  { code: "ALGO-030", name: "Patch Pocket Outline" },
  { code: "ALGO-031", name: "Cargo Bellows Pocket" },
  { code: "ALGO-032", name: "Zipper Fly Line" },
  { code: "ALGO-033", name: "Button & Buttonhole" },
  { code: "ALGO-034", name: "Snap Fastener Pin" },
  { code: "ALGO-035", name: "Drawcord Eyelet" },
  { code: "ALGO-036", name: "Elastic Waistband" },
  { code: "ALGO-037", name: "Binding Tape Edge" },
  { code: "ALGO-038", name: "Overlock Stitch Sim" },
  { code: "ALGO-039", name: "Coverstitch Twin Row" },
  { code: "ALGO-040", name: "Chainstitch Seam" },
  { code: "ALGO-041", name: "Bartack Reinforcement" },
  { code: "ALGO-042", name: "Grainline Arrow" },
  { code: "ALGO-043", name: "Fold-Line Symbol" },
  { code: "ALGO-044", name: "Notch Mark V-Cut" },
  { code: "ALGO-045", name: "Drill Hole Punch" },
  { code: "ALGO-046", name: "Size Grade Stepper" },
  { code: "ALGO-047", name: "Chest POM Callout" },
  { code: "ALGO-048", name: "HPS Length Callout" },
  { code: "ALGO-049", name: "Shoulder Width POM" },
  { code: "ALGO-050", name: "Sleeve Length POM" },
  { code: "ALGO-051", name: "Armhole Straight POM" },
  { code: "ALGO-052", name: "Neck Opening POM" },
  { code: "ALGO-053", name: "Sweep Width POM" },
  { code: "ALGO-054", name: "Inseam Length POM" },
  { code: "ALGO-055", name: "Outseam Length POM" },
  { code: "ALGO-056", name: "Thigh Circumference POM" },
  { code: "ALGO-057", name: "Knee Opening POM" },
  { code: "ALGO-058", name: "Leg Opening POM" },
  { code: "ALGO-059", name: "Front Rise POM" },
  { code: "ALGO-060", name: "Back Rise POM" },
  { code: "ALGO-061", name: "Waist Relaxed POM" },
  { code: "ALGO-062", name: "Hip 1-Inch Below POM" },
  { code: "ALGO-063", name: "Tolerance Band Tag" },
  { code: "ALGO-064", name: "GSM Fabric Callout" },
  { code: "ALGO-065", name: "Yarn Count & Knit Spec" },
  { code: "ALGO-066", name: "Colorway Chip Assign" },
  { code: "ALGO-067", name: "Lab-Dip Reference Tag" },
  { code: "ALGO-068", name: "Contrast Trim Callout" },
  { code: "ALGO-069", name: "Print Placement Box" },
  { code: "ALGO-070", name: "Embroidery Motif Box" },
  { code: "ALGO-071", name: "Heat Transfer Stamp" },
  { code: "ALGO-072", name: "Woven Main Label Tag" },
  { code: "ALGO-073", name: "Care & Wash Label Tag" },
  { code: "ALGO-074", name: "Size Neck Tab Marker" },
  { code: "ALGO-075", name: "Hangtag Placement" },
  { code: "ALGO-076", name: "Barcode / EAN Box" },
  { code: "ALGO-077", name: "Packaging Fold Guide" },
  { code: "ALGO-078", name: "Polybag Spec Callout" },
  { code: "ALGO-079", name: "Master Carton Marker" },
  { code: "ALGO-080", name: "SAM Operation Anchor" },
  { code: "ALGO-081", name: "Machine Type Tag" },
  { code: "ALGO-082", name: "SPI Stitch Density Tag" },
  { code: "ALGO-083", name: "Thread Ticket Callout" },
  { code: "ALGO-084", name: "Shrinkage Allowance Note" },
  { code: "ALGO-085", name: "Spreading & Lay Marker" },
  { code: "ALGO-086", name: "Marker Efficiency Guide" },
  { code: "ALGO-087", name: "Offcut Waste Zone" },
  { code: "ALGO-088", name: "QC Check Point Pin" },
  { code: "ALGO-089", name: "Defect Zone Flag" },
  { code: "ALGO-090", name: "AQL Inspection Zone" },
  { code: "ALGO-091", name: "Shade Swatch Recolor" },
  { code: "ALGO-092", name: "Front / Back View Toggle" },
  { code: "ALGO-093", name: "Inside-Out Seam View" },
  { code: "ALGO-094", name: "Fit Block Overlay" },
  { code: "ALGO-095", name: "Grade Nest Preview" },
  { code: "ALGO-096", name: "Seam Allowance Band" },
  { code: "ALGO-097", name: "Corner Fillet Smooth" },
  { code: "ALGO-098", name: "Boolean Panel Merge" },
  { code: "ALGO-099", name: "Panel Split Cut" },
  { code: "ALGO-100", name: "Align to Centerline" },
  { code: "ALGO-101", name: "Distribute Spacing" },
  { code: "ALGO-102", name: "Layer Lock Toggle" },
  { code: "ALGO-103", name: "Layer Visibility Toggle" },
  { code: "ALGO-104", name: "Snapshot Version Tag" },
  { code: "ALGO-105", name: "Starter Flat Generator" },
  { code: "ALGO-106", name: "Tech-Pack Spec Link" },
  { code: "ALGO-107", name: "F-Drive Bundle Export" },
];

export const ALGO_SPEC_ICON_LIST: Array<{
  code: string;
  name: string;
  iconId: VectorTool;
}> = ALGO_SPEC_CATALOG.map((item, idx) => ({
  code: item.code,
  name: item.name,
  iconId:
    item.mappedTool ||
    (idx % 5 === 0
      ? "dimension"
      : idx % 5 === 1
      ? "scale"
      : idx % 5 === 2
      ? "rotate"
      : idx % 5 === 3
      ? "offset"
      : "duplicate"),
}));