import React from "react";
import { SketchToolId } from "./sketchTypes";

export type SketchToolGroup =
  | "SELECTION_TRANSFORM"
  | "VECTOR_CURVES"
  | "GARMENT_BLOCKS"
  | "SEAM_STITCH_PATTERN"
  | "TRIM_ARTWORK_COLOR"
  | "POM_GRADING"
  | "VIEW_ARTBOARD";

interface AlgoSketchToolIconProps {
  toolId: SketchToolId;
  group?: SketchToolGroup;
  size?: number;
  active?: boolean;
}

const GROUP_COLORS: Record<
  SketchToolGroup,
  { from: string; to: string; accent: string; glow: string }
> = {
  SELECTION_TRANSFORM: {
    from: "#38BDF8",
    to: "#2563EB",
    accent: "#BAE6FD",
    glow: "rgba(56, 189, 248, 0.32)",
  },
  VECTOR_CURVES: {
    from: "#34D399",
    to: "#059669",
    accent: "#A7F3D0",
    glow: "rgba(52, 211, 153, 0.32)",
  },
  GARMENT_BLOCKS: {
    from: "#F472B6",
    to: "#DB2777",
    accent: "#FBCFE8",
    glow: "rgba(244, 114, 182, 0.32)",
  },
  SEAM_STITCH_PATTERN: {
    from: "#FB7185",
    to: "#E11D48",
    accent: "#FECDD3",
    glow: "rgba(251, 113, 133, 0.32)",
  },
  TRIM_ARTWORK_COLOR: {
    from: "#FBBF24",
    to: "#EA580C",
    accent: "#FDE68A",
    glow: "rgba(251, 191, 36, 0.32)",
  },
  POM_GRADING: {
    from: "#C084FC",
    to: "#7C3AED",
    accent: "#E9D5FF",
    glow: "rgba(192, 132, 252, 0.32)",
  },
  VIEW_ARTBOARD: {
    from: "#2DD4BF",
    to: "#0284C7",
    accent: "#99F6E4",
    glow: "rgba(45, 212, 191, 0.32)",
  },
};

function renderGlyph(toolId: SketchToolId, c1: string, c2: string, accent: string) {
  switch (toolId) {
    // 1. Selection & Transform
    case "select":
      return <path d="M6 4L18 11.5L12.5 13.2L15 19.5L12.2 20.6L9.7 14.3L6 17.5V4Z" fill={`url(#${c1})`} stroke="#FFFFFF" strokeWidth="1" strokeLinejoin="round" />;
    case "direct_select":
      return <path d="M7 5L17 11.5L12.3 13L14.5 18.8L12.2 19.7L10 13.9L7 16.5V5Z" fill="#FFFFFF" stroke={`url(#${c2})`} strokeWidth="1.5" strokeLinejoin="round" />;
    case "group_select":
      return (
        <>
          <rect x="5" y="5" width="6" height="6" rx="1.5" fill={`url(#${c1})`} />
          <rect x="13" y="5" width="6" height="6" rx="1.5" fill={`url(#${c2})`} />
          <rect x="5" y="13" width="6" height="6" rx="1.5" fill={`url(#${c2})`} />
          <rect x="13" y="13" width="6" height="6" rx="1.5" stroke={accent} strokeWidth="1.5" strokeDasharray="2 1.5" fill="none" />
        </>
      );
    case "lasso_select":
      return <path d="M12 5C7.5 5 5 7.7 5 11C5 13.8 7.6 15.6 10.6 15.8C10.2 17.5 11.2 19 13 19.5" stroke={`url(#${c1})`} strokeWidth="2.1" strokeLinecap="round" fill="none" />;
    case "magic_wand_select":
      return (
        <>
          <path d="M5 19L15.5 8.5" stroke={`url(#${c1})`} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M16 4L16.9 6.2L19 7.1L16.9 8L16 10.2L15.1 8L13 7.1L15.1 6.2L16 4Z" fill={accent} />
        </>
      );
    case "rotate":
      return <path d="M6.5 12A5.5 5.5 0 0 1 16.2 8.2M17.5 12A5.5 5.5 0 0 1 7.8 15.8M16.2 5V8.5H12.7M7.8 19V15.5H11.3" stroke={`url(#${c1})`} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />;
    case "reflect_copy":
      return (
        <>
          <path d="M12 4V20" stroke={accent} strokeWidth="1.5" strokeDasharray="2 2" />
          <path d="M9.5 7L5 12L9.5 17V7Z" fill={`url(#${c1})`} />
          <path d="M14.5 7L19 12L14.5 17V7Z" fill={`url(#${c2})`} />
        </>
      );
    case "scale":
      return (
        <>
          <rect x="5" y="11" width="8" height="8" rx="1.5" fill={`url(#${c2})`} />
          <path d="M11 5H19V13M19 5L12.5 11.5" stroke={`url(#${c1})`} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      );
    case "shear":
      return <path d="M8 7H19L16 17H5L8 7Z" fill={`url(#${c1})`} stroke={accent} strokeWidth="1.2" />;
    case "reshape":
      return <path d="M5 16C7 8 11 17 14 9C15.5 5.5 17.8 6 19 8" stroke={`url(#${c1})`} strokeWidth="2.2" strokeLinecap="round" fill="none" />;
    case "free_transform":
      return (
        <>
          <rect x="6.5" y="6.5" width="11" height="11" rx="1.5" stroke={`url(#${c1})`} strokeWidth="1.8" strokeDasharray="2.5 1.5" fill="none" />
          <circle cx="6.5" cy="6.5" r="2" fill={accent} />
          <circle cx="17.5" cy="17.5" r="2" fill={`url(#${c2})`} />
        </>
      );
    case "puppet_warp":
      return (
        <>
          <circle cx="12" cy="9.5" r="3.5" fill={`url(#${c1})`} />
          <path d="M12 13V20" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case "transform_again":
      return <path d="M5.5 12A6.5 6.5 0 1 1 7.5 16.6M5.5 8V12.2H9.7" stroke={`url(#${c1})`} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />;
    case "align_left":
      return (
        <>
          <path d="M5 5V19" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <rect x="8" y="7" width="11" height="3.5" rx="1" fill={`url(#${c1})`} />
          <rect x="8" y="13.5" width="7.5" height="3.5" rx="1" fill={`url(#${c2})`} />
        </>
      );
    case "align_center":
      return (
        <>
          <path d="M12 4.5V19.5" stroke={accent} strokeWidth="1.8" strokeDasharray="2 1.5" />
          <rect x="6" y="7.5" width="12" height="3.5" rx="1" fill={`url(#${c1})`} />
          <rect x="8" y="13.5" width="8" height="3.5" rx="1" fill={`url(#${c2})`} />
        </>
      );
    case "distribute_spacing":
      return (
        <>
          <path d="M5 6H19M5 18H19" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
          <rect x="8" y="9.5" width="8" height="5" rx="1.2" fill={`url(#${c1})`} />
        </>
      );

    // 2. Vector Curves & Shapes
    case "pen":
      return <path d="M16.5 4.5L19.5 7.5L11 16L6.5 17.5L8 13L16.5 4.5Z" fill={`url(#${c1})`} stroke={accent} strokeWidth="1.2" strokeLinejoin="round" />;
    case "add_anchor":
      return (
        <>
          <path d="M5 16C7.5 8.5 12.5 8.5 15 16" stroke={`url(#${c2})`} strokeWidth="2" fill="none" />
          <path d="M15 6V12M12 9H18" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case "delete_anchor":
      return (
        <>
          <path d="M5 16C7.5 8.5 12.5 8.5 15 16" stroke={`url(#${c2})`} strokeWidth="2" fill="none" />
          <path d="M12.5 9H17.5" stroke="#FDA4AF" strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case "convert_anchor":
      return (
        <>
          <path d="M6 17L12 6L18 17" stroke={`url(#${c1})`} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="12" cy="6" r="2.2" fill={accent} />
        </>
      );
    case "curvature":
      return <path d="M5 17C6 9 11 15 13 9C14.5 5 17.5 6 19 8" stroke={`url(#${c1})`} strokeWidth="2.2" strokeLinecap="round" fill="none" />;
    case "pencil":
      return <path d="M15.5 5L19 8.5L9.5 18L5.5 18.5L6 14.5L15.5 5Z" fill={`url(#${c1})`} stroke={accent} strokeWidth="1.1" />;
    case "smooth":
      return <path d="M4.5 14C7.5 8 11.5 16 15 10C16.8 7 18.2 7.5 19.5 9" stroke={`url(#${c1})`} strokeWidth="2.2" strokeLinecap="round" fill="none" />;
    case "path_eraser":
      return <path d="M6 15L13 8L18 13L11 20H7L6 15Z" fill={`url(#${c2})`} stroke={accent} strokeWidth="1.2" />;
    case "scissors":
      return (
        <>
          <circle cx="7.5" cy="16.5" r="2.2" stroke={accent} strokeWidth="1.6" fill="none" />
          <circle cx="16.5" cy="16.5" r="2.2" stroke={accent} strokeWidth="1.6" fill="none" />
          <path d="M9 14.8L16 6M15 14.8L8 6" stroke={`url(#${c1})`} strokeWidth="1.9" strokeLinecap="round" />
        </>
      );
    case "knife":
      return <path d="M6 17L16.5 5.5L18.5 7.5L10 17H6Z" fill={`url(#${c1})`} stroke={accent} strokeWidth="1.2" strokeLinejoin="round" />;
    case "join":
      return (
        <>
          <path d="M5 14H10.5M13.5 10H19" stroke={`url(#${c1})`} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="12" cy="12" r="2" fill={accent} />
        </>
      );
    case "line":
      return <path d="M5.5 18.5L18.5 5.5" stroke={`url(#${c1})`} strokeWidth="2.4" strokeLinecap="round" />;
    case "arc":
      return <path d="M6 18C6 10.5 11.5 6 18 6" stroke={`url(#${c1})`} strokeWidth="2.4" strokeLinecap="round" fill="none" />;
    case "spiral":
      return <path d="M12 12C12 10.6 13.4 9.8 14.6 10.5C16.2 11.4 16.5 13.8 15.2 15.4C13.3 17.6 9.8 17.5 7.8 15.2C5.2 12.2 5.8 7.5 8.8 5.5" stroke={`url(#${c1})`} strokeWidth="2" strokeLinecap="round" fill="none" />;
    case "polar_grid":
      return (
        <>
          <circle cx="12" cy="12" r="7" stroke={`url(#${c1})`} strokeWidth="1.6" fill="none" />
          <circle cx="12" cy="12" r="3.5" stroke={accent} strokeWidth="1.3" fill="none" />
          <path d="M5 12H19M12 5V19" stroke={accent} strokeWidth="1.2" />
        </>
      );
    case "rectangular_grid":
      return (
        <>
          <rect x="5.5" y="5.5" width="13" height="13" rx="1.5" stroke={`url(#${c1})`} strokeWidth="1.6" fill="none" />
          <path d="M10 5.5V18.5M14.5 5.5V18.5M5.5 10H18.5M5.5 14.5H18.5" stroke={accent} strokeWidth="1.2" />
        </>
      );
    case "width_tool":
      return <path d="M5 12C8.5 7.5 15.5 7.5 19 12C15.5 16.5 8.5 16.5 5 12Z" fill={`url(#${c1})`} stroke={accent} strokeWidth="1.2" />;
    case "shape_builder":
      return (
        <>
          <circle cx="10" cy="12" r="5" fill={`url(#${c1})`} fillOpacity="0.85" />
          <circle cx="14.5" cy="12" r="4.2" fill={`url(#${c2})`} fillOpacity="0.85" />
        </>
      );
    case "rect":
      return <rect x="5.5" y="6.5" width="13" height="11" rx="1.5" fill={`url(#${c1})`} stroke={accent} strokeWidth="1.2" />;
    case "rounded_rect":
      return <rect x="5.5" y="6.5" width="13" height="11" rx="4" fill={`url(#${c1})`} stroke={accent} strokeWidth="1.2" />;
    case "ellipse":
      return <ellipse cx="12" cy="12" rx="6.8" ry="5.2" fill={`url(#${c1})`} stroke={accent} strokeWidth="1.2" />;
    case "polygon":
      return <polygon points="12,5 18.5,9.5 16,18 8,18 5.5,9.5" fill={`url(#${c1})`} stroke={accent} strokeWidth="1.2" />;
    case "star":
      return <polygon points="12,4.5 14.3,9.3 19.5,10 15.7,13.7 16.6,19 12,16.5 7.4,19 8.3,13.7 4.5,10 9.7,9.3" fill={`url(#${c1})`} stroke={accent} strokeWidth="1.1" />;

    // 3. Seam, Stitch & Pattern
    case "stitch":
      return <path d="M4.5 12H19.5" stroke={`url(#${c1})`} strokeWidth="2.2" strokeLinecap="round" strokeDasharray="3.2 2" />;
    case "single_needle_stitch":
      return (
        <>
          <path d="M4.5 12H19.5" stroke={`url(#${c1})`} strokeWidth="2.2" strokeLinecap="round" strokeDasharray="3 2" />
          <circle cx="17.5" cy="12" r="2" fill={accent} />
        </>
      );
    case "twin_needle_stitch":
      return (
        <>
          <path d="M4.5 9H19.5" stroke={`url(#${c1})`} strokeWidth="2" strokeLinecap="round" strokeDasharray="3 2" />
          <path d="M4.5 15H19.5" stroke={`url(#${c2})`} strokeWidth="2" strokeLinecap="round" strokeDasharray="3 2" />
        </>
      );
    case "coverstitch_hem":
      return (
        <>
          <rect x="4.5" y="13.5" width="15" height="5.5" rx="1.2" fill={`url(#${c2})`} fillOpacity="0.45" stroke={accent} strokeWidth="1.2" />
          <path d="M4.5 10.5H19.5" stroke={`url(#${c1})`} strokeWidth="1.8" strokeDasharray="2.5 2" />
          <path d="M4.5 15.5H19.5" stroke={accent} strokeWidth="1.8" strokeDasharray="2.5 2" />
        </>
      );
    case "chainstitch_seam":
      return (
        <>
          <rect x="4.5" y="9" width="7.5" height="6" rx="3" stroke={`url(#${c1})`} strokeWidth="2" fill="none" />
          <rect x="12" y="9" width="7.5" height="6" rx="3" stroke={accent} strokeWidth="2" fill="none" />
        </>
      );
    case "zigzag_seam":
      return <polyline points="4.5,15 7.5,8.5 10.5,15.5 13.5,8.5 16.5,15.5 19.5,9" fill="none" stroke={`url(#${c1})`} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />;
    case "overlock_edge":
      return (
        <>
          <path d="M15 4.5V19.5" stroke={accent} strokeWidth="1.8" />
          <path d="M6 6.5H15M6 10.2H15M6 13.8H15M6 17.5H15" stroke={`url(#${c1})`} strokeWidth="1.8" strokeLinecap="round" />
        </>
      );
    case "seam_allowance":
      return (
        <>
          <rect x="5" y="5" width="14" height="14" rx="2" stroke={accent} strokeWidth="1.4" strokeDasharray="2.5 1.8" fill="none" />
          <rect x="8.2" y="8.2" width="7.6" height="7.6" rx="1.2" fill={`url(#${c1})`} />
        </>
      );
    case "seam_tap":
      return (
        <>
          <rect x="4.5" y="9" width="15" height="6" rx="1.5" fill={`url(#${c1})`} stroke={accent} strokeWidth="1.2" />
          <path d="M8 9V15M16 9V15" stroke="#0F172A" strokeWidth="1.5" />
        </>
      );
    case "grainline":
      return (
        <>
          <path d="M12 4.5V19.5" stroke={`url(#${c1})`} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M9.2 7.2L12 4.5L14.8 7.2M9.2 16.8L12 19.5L14.8 16.8" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      );
    case "fold_line":
      return (
        <>
          <path d="M12 4V20" stroke={accent} strokeWidth="1.8" strokeDasharray="2.5 2" />
          <path d="M7.5 10L9.8 12L7.5 14M16.5 10L14.2 12L16.5 14" stroke={`url(#${c1})`} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      );
    case "center_front_axis":
      return (
        <>
          <path d="M12 4V20" stroke={`url(#${c1})`} strokeWidth="2" strokeDasharray="4 2" />
          <path d="M8.5 8H15.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
        </>
      );
    case "center_back_axis":
      return (
        <>
          <path d="M12 4V20" stroke={`url(#${c2})`} strokeWidth="2" strokeDasharray="2.5 2" />
          <path d="M8.5 16H15.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
        </>
      );
    case "notch":
      return (
        <>
          <path d="M5 12H9.5L12 9L14.5 12H19" stroke={`url(#${c1})`} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="12" cy="15.5" r="1.6" fill={accent} />
        </>
      );
    case "dart_draft":
      return <polygon points="12,5 16.5,18.5 7.5,18.5" fill={`url(#${c1})`} stroke={accent} strokeWidth="1.3" strokeLinejoin="round" />;
    case "pleat_draft":
      return (
        <>
          <path d="M6 6V18M10 6V18M14 6V18M18 6V18" stroke={`url(#${c1})`} strokeWidth="2" strokeLinecap="round" />
          <path d="M6 12H18" stroke={accent} strokeWidth="1.4" strokeDasharray="2 2" />
        </>
      );
    case "gather_line":
      return <path d="M4.5 12C6.5 7.5 8.5 16.5 10.5 12C12.5 7.5 14.5 16.5 16.5 12C17.8 9.2 18.8 10.5 19.5 12" stroke={`url(#${c1})`} strokeWidth="2.1" strokeLinecap="round" fill="none" />;
    case "walk_seam":
      return (
        <>
          <path d="M5 16C7 9 11 7 15 11" stroke={`url(#${c1})`} strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M9 18C12 14 15 13 19 15" stroke={accent} strokeWidth="2" strokeLinecap="round" fill="none" />
        </>
      );
    case "true_corner":
      return <path d="M6 18V12C6 8.5 8.5 6 12 6H18" stroke={`url(#${c1})`} strokeWidth="2.3" strokeLinecap="round" fill="none" />;
    case "unfold_symmetry":
      return (
        <>
          <path d="M12 4.5V19.5" stroke={accent} strokeWidth="1.6" strokeDasharray="2 1.5" />
          <polygon points="11,7 5.5,12 11,17" fill={`url(#${c1})`} />
          <polygon points="13,7 18.5,12 13,17" fill={`url(#${c2})`} />
        </>
      );

    // 4. Distinct Trim, Swatch, Print & Color Tools
    case "eyedropper":
      return <path d="M14.5 5.5L18.5 9.5L16.5 11.5L15.5 10.5L9.5 16.5L6.5 17.5L7.5 14.5L13.5 8.5L12.5 7.5L14.5 5.5Z" fill={`url(#${c1})`} stroke={accent} strokeWidth="1.1" />;
    case "live_paint":
      return (
        <>
          <rect x="5" y="6" width="8.5" height="8.5" rx="2" fill={`url(#${c1})`} />
          <rect x="10.5" y="10.5" width="8.5" height="8.5" rx="2" fill={`url(#${c2})`} stroke={accent} strokeWidth="1" />
        </>
      );
    case "live_paint_bucket":
      return (
        <>
          <path d="M6 11L12 5L18 11L12 17L6 11Z" fill={`url(#${c1})`} stroke={accent} strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx="18" cy="16" r="2.3" fill={accent} />
        </>
      );
    case "gradient_mesh":
      return (
        <>
          <rect x="5.5" y="5.5" width="13" height="13" rx="3" fill={`url(#${c1})`} stroke={accent} strokeWidth="1.2" />
          <circle cx="9.5" cy="9.5" r="2" fill="#FFFFFF" fillOpacity="0.85" />
          <circle cx="14.5" cy="14.5" r="2" fill={accent} />
        </>
      );
    case "swatch_stamp":
      return (
        <>
          <rect x="5" y="5" width="6.5" height="6.5" rx="1.2" fill={`url(#${c1})`} />
          <rect x="12.5" y="5" width="6.5" height="6.5" rx="1.2" fill={accent} />
          <rect x="5" y="12.5" width="6.5" height="6.5" rx="1.2" fill={`url(#${c2})`} />
          <rect x="12.5" y="12.5" width="6.5" height="6.5" rx="1.2" fill="#FDE047" />
        </>
      );
    case "button_trim":
      return (
        <>
          <circle cx="12" cy="12" r="6.8" fill={`url(#${c1})`} stroke={accent} strokeWidth="1.3" />
          <circle cx="10.2" cy="10.2" r="1.2" fill="#0F172A" />
          <circle cx="13.8" cy="10.2" r="1.2" fill="#0F172A" />
          <circle cx="10.2" cy="13.8" r="1.2" fill="#0F172A" />
          <circle cx="13.8" cy="13.8" r="1.2" fill="#0F172A" />
        </>
      );
    case "zipper_trim":
      return (
        <>
          <path d="M12 4.5V19.5" stroke={accent} strokeWidth="1.6" />
          <rect x="9" y="6.5" width="2.5" height="2" rx="0.5" fill={`url(#${c1})`} />
          <rect x="12.5" y="8.5" width="2.5" height="2" rx="0.5" fill={`url(#${c1})`} />
          <rect x="9" y="10.5" width="2.5" height="2" rx="0.5" fill={`url(#${c1})`} />
          <rect x="10" y="13.5" width="4" height="4.5" rx="1" fill={`url(#${c2})`} />
        </>
      );
    case "drawcord_trim":
      return (
        <>
          <path d="M8.5 5V14.5C8.5 16.5 7 18 5.5 18M15.5 5V14.5C15.5 16.5 17 18 18.5 18" stroke={`url(#${c1})`} strokeWidth="2" strokeLinecap="round" fill="none" />
          <rect x="7" y="16.5" width="3" height="3.5" rx="1" fill={accent} />
          <rect x="14" y="16.5" width="3" height="3.5" rx="1" fill={accent} />
        </>
      );
    case "rib_trim_line":
      return (
        <>
          <rect x="4.5" y="7" width="15" height="10" rx="2" fill={`url(#${c1})`} fillOpacity="0.3" stroke={accent} strokeWidth="1.2" />
          <path d="M7.5 7.5V16.5M10.5 7.5V16.5M13.5 7.5V16.5M16.5 7.5V16.5" stroke={`url(#${c1})`} strokeWidth="1.6" />
        </>
      );
    case "woven_label_tag":
      return (
        <>
          <path d="M5 7.5H19V16.5H5V7.5Z" fill={`url(#${c1})`} stroke={accent} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M8 12H16" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
        </>
      );
    case "care_label_tag":
      return (
        <>
          <path d="M7 5H17V19L12 16.5L7 19V5Z" fill={`url(#${c1})`} stroke={accent} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M9.5 10C10.5 8.5 13.5 8.5 14.5 10" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </>
      );
    case "chest_print_box":
      return (
        <>
          <path d="M6.5 6L9.5 4.5H14.5L17.5 6L19.5 10L17 11.5V19H7V11.5L4.5 10L6.5 6Z" stroke={accent} strokeWidth="1.3" fill="none" strokeLinejoin="round" />
          <rect x="9.5" y="10" width="5" height="3.5" rx="0.8" fill={`url(#${c1})`} />
        </>
      );
    case "back_print_box":
      return (
        <>
          <path d="M6.5 6L9.5 4.5H14.5L17.5 6L19.5 10L17 11.5V19H7V11.5L4.5 10L6.5 6Z" stroke={accent} strokeWidth="1.3" fill="none" strokeLinejoin="round" />
          <rect x="9" y="9" width="6" height="7" rx="1" fill={`url(#${c2})`} />
        </>
      );
    case "sleeve_print_box":
      return (
        <>
          <path d="M5 9L15 6L19 13L9 17L5 9Z" stroke={accent} strokeWidth="1.3" fill="none" strokeLinejoin="round" />
          <rect x="9.5" y="9.5" width="5" height="4.5" rx="0.8" transform="rotate(-15 12 12)" fill={`url(#${c1})`} />
        </>
      );
    case "embroidery_badge":
      return (
        <>
          <polygon points="12,4.5 18.5,8 17,15.5 12,19.5 7,15.5 5.5,8" fill={`url(#${c1})`} stroke={accent} strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="2.5" fill="#0F172A" />
        </>
      );
    case "colorway_swap":
      return (
        <>
          <circle cx="8.5" cy="10" r="3.5" fill={`url(#${c1})`} />
          <circle cx="15.5" cy="14" r="3.5" fill={`url(#${c2})`} />
          <path d="M12.5 7.5H16.5V11.5M11.5 16.5H7.5V12.5" stroke={accent} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      );

    // 5. Distinct POM & Grading Tools
    case "dimension_pom":
      return (
        <>
          <path d="M4.5 12H19.5M4.5 8.5V15.5M19.5 8.5V15.5" stroke={`url(#${c1})`} strokeWidth="2" strokeLinecap="round" />
          <path d="M7.5 10L4.5 12L7.5 14M16.5 10L19.5 12L16.5 14" stroke={accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      );
    case "type":
      return <path d="M6.5 6.5H17.5M12 6.5V18M9.5 18H14.5" stroke={`url(#${c1})`} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />;
    case "vertical_type":
      return (
        <>
          <path d="M9.5 5V19M6.5 5H12.5" stroke={`url(#${c1})`} strokeWidth="2" strokeLinecap="round" />
          <path d="M16.5 8V16M14.5 14L16.5 16.5L18.5 14" stroke={accent} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      );
    case "area_type":
      return (
        <>
          <rect x="5" y="5.5" width="14" height="13" rx="1.8" stroke={accent} strokeWidth="1.4" strokeDasharray="2 1.5" fill="none" />
          <path d="M8 9.5H16M8 12.5H14.5M8 15.5H12" stroke={`url(#${c1})`} strokeWidth="1.8" strokeLinecap="round" />
        </>
      );
    case "path_type":
      return (
        <>
          <path d="M4.5 16C7.5 8.5 16.5 15.5 19.5 8" stroke={`url(#${c1})`} strokeWidth="2" strokeLinecap="round" fill="none" />
          <circle cx="9.5" cy="9.5" r="1.6" fill={accent} />
          <circle cx="14.5" cy="12.5" r="1.6" fill="#FFFFFF" />
        </>
      );
    case "pom_callout_arrow":
      return (
        <>
          <circle cx="6.5" cy="16.5" r="2.3" fill={accent} />
          <path d="M8.3 14.7L17.5 6.5M13 6.5H17.5V11" stroke={`url(#${c1})`} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      );
    case "tolerance_badge":
      return (
        <>
          <rect x="4.5" y="6.5" width="15" height="11" rx="2.5" fill={`url(#${c1})`} fillOpacity="0.25" stroke={accent} strokeWidth="1.3" />
          <path d="M9 10.5H15M12 7.5V13.5M9 16.5H15" stroke={`url(#${c1})`} strokeWidth="1.8" strokeLinecap="round" />
        </>
      );
    case "grade_rule_point":
      return (
        <>
          <path d="M6 18V6H18" stroke={accent} strokeWidth="1.5" strokeDasharray="2 1.5" fill="none" />
          <path d="M6 18L14 10L18 14" stroke={`url(#${c1})`} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="14" cy="10" r="2.2" fill="#FFFFFF" />
        </>
      );
    case "size_table_pin":
      return (
        <>
          <rect x="5" y="5.5" width="14" height="13" rx="2" fill={`url(#${c1})`} fillOpacity="0.25" stroke={accent} strokeWidth="1.3" />
          <path d="M5 10H19M10.5 10V18.5" stroke={`url(#${c1})`} strokeWidth="1.6" />
        </>
      );

    // 6. Distinct View & Artboard Tools
    case "pan":
      return <path d="M8.5 13V8.5M11 12V7M13.5 12V7.5M16 13V9.5M8.5 13C8.5 16.5 10.5 18.5 13.5 18.5C16.2 18.5 17.5 16.5 17.5 14V9.5" stroke={`url(#${c1})`} strokeWidth="1.9" strokeLinecap="round" fill="none" />;
    case "zoom":
      return (
        <>
          <circle cx="11" cy="11" r="5.5" stroke={`url(#${c1})`} strokeWidth="2.1" fill="none" />
          <path d="M15.2 15.2L19 19M11 8.5V13.5M8.5 11H13.5" stroke={accent} strokeWidth="1.9" strokeLinecap="round" />
        </>
      );
    case "artboard_tool":
      return <rect x="5" y="6" width="14" height="12" rx="1.5" stroke={`url(#${c1})`} strokeWidth="2" strokeDasharray="3 1.5" fill="none" />;
    case "slice_tool":
      return (
        <>
          <path d="M6 4.5V19.5M18 4.5V19.5M4.5 6H19.5M4.5 18H19.5" stroke={`url(#${c1})`} strokeWidth="1.6" strokeLinecap="round" />
          <rect x="9" y="9" width="6" height="6" rx="1" fill={accent} fillOpacity="0.35" />
        </>
      );
    case "measure_tool":
      return (
        <>
          <rect x="4.5" y="8.5" width="15" height="7" rx="1.5" fill={`url(#${c1})`} stroke={accent} strokeWidth="1.2" />
          <path d="M8 8.5V11.5M12 8.5V12.5M16 8.5V11.5" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" />
        </>
      );
    case "snap_toggle":
      return (
        <>
          <path d="M8 6.5V12C8 14.2 9.8 16 12 16C14.2 16 16 14.2 16 12V6.5" stroke={`url(#${c1})`} strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <path d="M8 6.5V9.5M16 6.5V9.5" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case "mirror_toggle":
      return (
        <>
          <path d="M12 4.5V19.5" stroke={accent} strokeWidth="1.8" strokeDasharray="2 2" />
          <polygon points="10,8 5.5,12 10,16" fill={`url(#${c1})`} />
          <polygon points="14,8 18.5,12 14,16" fill={`url(#${c2})`} />
        </>
      );
    case "callout_pin":
      return (
        <>
          <path d="M12 4.5C8.96 4.5 6.5 6.96 6.5 10C6.5 14.1 12 19.5 12 19.5C12 19.5 17.5 14.1 17.5 10C17.5 6.96 15.04 4.5 12 4.5Z" fill={`url(#${c1})`} stroke={accent} strokeWidth="1.2" />
          <circle cx="12" cy="10" r="2.2" fill="#0F172A" />
        </>
      );
    default:
      return (
        <>
          <circle cx="12" cy="12" r="5.5" fill={`url(#${c1})`} stroke={accent} strokeWidth="1.4" />
          <circle cx="12" cy="12" r="2" fill="#0F172A" />
        </>
      );
  }
}

export const AlgoSketchToolIcon: React.FC<AlgoSketchToolIconProps> = ({
  toolId,
  group = "SELECTION_TRANSFORM",
  size = 28,
  active = false,
}) => {
  const palette = GROUP_COLORS[group] ?? GROUP_COLORS.SELECTION_TRANSFORM;
  const grad1Id = `grad1-${toolId}`;
  const grad2Id = `grad2-${toolId}`;

  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: Math.max(6, Math.round(size * 0.28)),
        background: active
          ? "linear-gradient(145deg, #1E293B 0%, #0F172A 100%)"
          : "linear-gradient(145deg, #273244 0%, #161E2E 100%)",
        border: active ? `1.5px solid ${palette.from}` : "1px solid rgba(255,255,255,0.14)",
        boxShadow: active
          ? `0 0 0 2px ${palette.glow}, inset 0 1px 0 rgba(255,255,255,0.22)`
          : "inset 0 1px 0 rgba(255,255,255,0.12), 0 2px 4px rgba(0,0,0,0.25)",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <svg
        width={Math.round(size * 0.76)}
        height={Math.round(size * 0.76)}
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={grad1Id} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.from} />
            <stop offset="100%" stopColor={palette.to} />
          </linearGradient>
          <linearGradient id={grad2Id} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={palette.to} />
            <stop offset="100%" stopColor={palette.accent} />
          </linearGradient>
        </defs>
        {renderGlyph(toolId, grad1Id, grad2Id, palette.accent)}
      </svg>
    </span>
  );
};