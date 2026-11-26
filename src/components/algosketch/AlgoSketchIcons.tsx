"use client";

import React from "react";

interface AlgoSketchToolIconProps {
  tool: string;
  size?: number;
  className?: string;
}

/**
 * Pure vector icons for AlgoSketch (no alphabet letters rendered inside buttons).
 * Supports tool keys ("select", "pen", "stitch"), shortcut codes ("V", "P", "B"), or KORA IDs ("KORA-001").
 */
export function AlgoSketchToolIcon({
  tool,
  size = 18,
  className = "",
}: AlgoSketchToolIconProps) {
  const key = (tool || "").trim().toUpperCase();
  const fullLabel = key;

  const svgProps = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };

  if (key === "SELECT" || key === "V" || fullLabel.includes("SELECT")) {
    return <svg {...svgProps}><path d="M5 3l14 7.5-6.2 1.8-2.3 6.2L5 3z" /></svg>;
  }
  if (key === "DIRECT" || key === "A" || fullLabel.includes("DIRECT")) {
    return <svg {...svgProps}><path d="M5 3l12 6.5-5.2 1.5-1.8 5.2L5 3z" /><rect x="14.5" y="14.5" width="5" height="5" /></svg>;
  }
  if (key === "PEN" || key === "P" || fullLabel.includes("PEN")) {
    return <svg {...svgProps}><path d="M12 19l7-7 3 3-7 7-3-3z" /><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" /></svg>;
  }
  if (key === "BEZIER" || key === "B" || fullLabel.includes("BEZIER") || fullLabel.includes("CURVE") || fullLabel.includes("SPLINE")) {
    return <svg {...svgProps}><path d="M4 18C6 7 18 7 20 18" /><line x1="6" y1="6" x2="18" y2="6" strokeDasharray="2 2" /><circle cx="6" cy="6" r="1.5" /><circle cx="18" cy="6" r="1.5" /></svg>;
  }
  if (key === "PENCIL" || key === "N" || fullLabel.includes("PENCIL") || fullLabel.includes("FREEHAND") || fullLabel.includes("SKETCH")) {
    return <svg {...svgProps}><path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>;
  }
  if (key === "LINE" || key === "L" || fullLabel.includes("LINE") || fullLabel.includes("STRAIGHT")) {
    return <svg {...svgProps}><line x1="5" y1="19" x2="19" y2="5" /><circle cx="5" cy="19" r="2" /><circle cx="19" cy="5" r="2" /></svg>;
  }
  if (key === "STITCH" || key === "S" || fullLabel.includes("STITCH") || fullLabel.includes("SEAM")) {
    return <svg {...svgProps}><line x1="3" y1="9" x2="21" y2="9" strokeDasharray="3.2 2.2" /><line x1="3" y1="15" x2="21" y2="15" strokeDasharray="3.2 2.2" /></svg>;
  }
  if (key === "RECT" || key === "M" || fullLabel.includes("RECT") || fullLabel.includes("BOX")) {
    return <svg {...svgProps}><rect x="4" y="5" width="16" height="14" rx="1.5" /></svg>;
  }
  if (key === "ELLIPSE" || key === "E" || fullLabel.includes("ELLIPSE") || fullLabel.includes("CIRCLE") || fullLabel.includes("OVAL")) {
    return <svg {...svgProps}><circle cx="12" cy="12" r="8" /></svg>;
  }
  if (key === "POLYGON" || key === "G" || fullLabel.includes("POLYGON") || fullLabel.includes("BLOCK")) {
    return <svg {...svgProps}><path d="M8 4h8l4 4-2.5 3.5V20h-11v-8.5L4 8l4-4z" /></svg>;
  }
  if (fullLabel.includes("SLEEVE") || fullLabel.includes("RAGLAN")) {
    return <svg {...svgProps}><path d="M7 4h6l6 15-4.5 1.5L11 11l-1.5 9.5L5 19 7 4z" /></svg>;
  }
  if (fullLabel.includes("COLLAR") || fullLabel.includes("LAPEL") || fullLabel.includes("NECK")) {
    return <svg {...svgProps}><path d="M5 5l7 5 7-5" /><path d="M5 5l-2 9 9 5 9-5-2-9" /></svg>;
  }
  if (fullLabel.includes("POCKET") || fullLabel.includes("WELT") || fullLabel.includes("FLAP")) {
    return <svg {...svgProps}><path d="M5 5h14v9a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5V5z" /><line x1="5" y1="9" x2="19" y2="9" /></svg>;
  }
  if (fullLabel.includes("DART") || fullLabel.includes("PLEAT") || fullLabel.includes("GATHER")) {
    return <svg {...svgProps}><path d="M4 5l8 15L20 5" /><line x1="12" y1="5" x2="12" y2="20" strokeDasharray="2 2" /></svg>;
  }
  if (fullLabel.includes("NOTCH") || fullLabel.includes("GRAIN") || fullLabel.includes("AXIS")) {
    return <svg {...svgProps}><line x1="12" y1="3" x2="12" y2="21" /><polyline points="8 7 12 3 16 7" /><polyline points="8 17 12 21 16 17" /></svg>;
  }
  if (fullLabel.includes("ZIPPER") || fullLabel.includes("PLACKET") || fullLabel.includes("BUTTON")) {
    return <svg {...svgProps}><line x1="12" y1="3" x2="12" y2="21" /><line x1="9" y1="7" x2="15" y2="7" /><line x1="9" y1="11" x2="15" y2="11" /><line x1="9" y1="15" x2="15" y2="15" /></svg>;
  }
  if (fullLabel.includes("HEM") || fullLabel.includes("CUFF") || fullLabel.includes("YOKE") || fullLabel.includes("BAND")) {
    return <svg {...svgProps}><rect x="3" y="7" width="18" height="10" rx="2" /><line x1="3" y1="13" x2="21" y2="13" strokeDasharray="2.5 2" /></svg>;
  }
  if (fullLabel.includes("DIMENSION") || fullLabel.includes("MEASURE") || fullLabel.includes("RULER") || fullLabel.includes("POM")) {
    return <svg {...svgProps}><line x1="3" y1="12" x2="21" y2="12" /><polyline points="6 9 3 12 6 15" /><polyline points="18 9 21 12 18 15" /><line x1="3" y1="7" x2="3" y2="17" /><line x1="21" y1="7" x2="21" y2="17" /></svg>;
  }
  if (fullLabel.includes("SCALE") || fullLabel.includes("RESIZE") || fullLabel.includes("GRADE")) {
    return <svg {...svgProps}><rect x="4" y="10" width="10" height="10" rx="1" /><polyline points="13 4 20 4 20 11" /><line x1="13" y1="11" x2="20" y2="4" /></svg>;
  }
  if (fullLabel.includes("ROTATE") || fullLabel.includes("MIRROR") || fullLabel.includes("FLIP") || fullLabel.includes("SYMMETRY")) {
    return <svg {...svgProps}><path d="M21 12a9 9 0 1 1-2.64-6.36" /><polyline points="21 3 21 9 15 9" /></svg>;
  }
  if (fullLabel.includes("OFFSET") || fullLabel.includes("ALLOWANCE")) {
    return <svg {...svgProps}><rect x="3" y="5" width="12" height="12" rx="1" /><rect x="9" y="9" width="12" height="10" rx="1" strokeDasharray="2.5 2" /></svg>;
  }
  if (fullLabel.includes("DUPLICATE") || fullLabel.includes("COPY") || fullLabel.includes("CLONE") || fullLabel.includes("LAYER")) {
    return <svg {...svgProps}><rect x="8" y="8" width="12" height="12" rx="1.5" /><path d="M16 8V5a1.5 1.5 0 0 0-1.5-1.5h-9A1.5 1.5 0 0 0 4 5v9a1.5 1.5 0 0 0 1.5 1.5H8" /></svg>;
  }
  if (fullLabel.includes("ERASER") || fullLabel.includes("DELETE") || fullLabel.includes("TRIM") || fullLabel.includes("CUT")) {
    return <svg {...svgProps}><path d="M20 20H7L3 16a2 2 0 0 1 0-2.83l9.17-9.17a2 2 0 0 1 2.83 0L20 9a2 2 0 0 1 0 2.83L11.83 20" /></svg>;
  }
  if (fullLabel.includes("EYEDROPPER") || fullLabel.includes("COLOR") || fullLabel.includes("PANTONE") || fullLabel.includes("SWATCH")) {
    return <svg {...svgProps}><path d="M2 22l1-1h3l9-9" /><path d="M14.5 5.5l4 4" /><path d="M13 7l4-4 4 4-4 4z" /></svg>;
  }
  if (fullLabel.includes("PAN") || fullLabel.includes("HAND") || fullLabel.includes("MOVE")) {
    return <svg {...svgProps}><path d="M18 11V6a2 2 0 0 0-4 0v5" /><path d="M14 10V4a2 2 0 0 0-4 0v6" /><path d="M10 10.5V6a2 2 0 0 0-4 0v8a6 6 0 0 0 12 0v-3" /></svg>;
  }
  if (fullLabel.includes("GRID") || fullLabel.includes("SNAP") || fullLabel.includes("ALIGN")) {
    return <svg {...svgProps}><rect x="3" y="3" width="18" height="18" rx="1.5" /><line x1="9" y1="3" x2="9" y2="21" /><line x1="15" y1="3" x2="15" y2="21" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="3" y1="15" x2="21" y2="15" /></svg>;
  }
  if (fullLabel.includes("EXPORT") || fullLabel.includes("SAVE") || fullLabel.includes("BUNDLE") || fullLabel.includes("DXF") || fullLabel.includes("SVG")) {
    return <svg {...svgProps}><path d="M12 3v12" /><polyline points="7 10 12 15 17 10" /><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" /></svg>;
  }

  let h = 0;
  for (let i = 0; i < fullLabel.length; i++) {
    h = ((h << 5) - h + fullLabel.charCodeAt(i)) | 0;
  }
  switch (Math.abs(h) % 16) {
    case 0:
      return <svg {...svgProps}><circle cx="12" cy="12" r="7" /><line x1="12" y1="2" x2="12" y2="6" /><line x1="12" y1="18" x2="12" y2="22" /></svg>;
    case 1:
      return <svg {...svgProps}><rect x="4" y="4" width="16" height="16" rx="2" /><circle cx="8" cy="8" r="1.5" fill="currentColor" /><circle cx="16" cy="16" r="1.5" fill="currentColor" /></svg>;
    case 2:
      return <svg {...svgProps}><polygon points="12 3 21 19 3 19" /><line x1="12" y1="9" x2="12" y2="15" /></svg>;
    case 3:
      return <svg {...svgProps}><path d="M4 17l6-10 4 6 6-8" /><circle cx="10" cy="7" r="1.5" /><circle cx="14" cy="13" r="1.5" /></svg>;
    case 4:
      return <svg {...svgProps}><line x1="4" y1="7" x2="20" y2="7" /><line x1="4" y1="12" x2="20" y2="12" strokeDasharray="3 2" /><line x1="4" y1="17" x2="20" y2="17" /></svg>;
    case 5:
      return <svg {...svgProps}><rect x="5" y="4" width="14" height="16" rx="2" /><line x1="5" y1="9" x2="19" y2="9" /><circle cx="12" cy="14" r="1.5" /></svg>;
    case 6:
      return <svg {...svgProps}><path d="M6 20V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v14" /><line x1="6" y1="12" x2="18" y2="12" /></svg>;
    case 7:
      return <svg {...svgProps}><circle cx="9" cy="12" r="5" /><circle cx="16" cy="12" r="3" strokeDasharray="2 2" /></svg>;
    case 8:
      return <svg {...svgProps}><path d="M4 6h16" /><path d="M7 6l5 13 5-13" /></svg>;
    case 9:
      return <svg {...svgProps}><rect x="3" y="6" width="8" height="12" rx="1" /><rect x="13" y="6" width="8" height="12" rx="1" /></svg>;
    case 10:
      return <svg {...svgProps}><path d="M5 19L19 5" /><polyline points="13 5 19 5 19 11" /><polyline points="11 19 5 19 5 13" /></svg>;
    case 11:
      return <svg {...svgProps}><circle cx="12" cy="12" r="8" /><path d="M12 4v8l6 4" /></svg>;
    case 12:
      return <svg {...svgProps}><rect x="4" y="5" width="16" height="14" rx="1" /><line x1="8" y1="5" x2="8" y2="19" /><line x1="16" y1="5" x2="16" y2="19" /></svg>;
    case 13:
      return <svg {...svgProps}><path d="M4 12h16" /><path d="M12 4v16" /><circle cx="12" cy="12" r="4" /></svg>;
    case 14:
      return <svg {...svgProps}><polygon points="12 3 20 12 12 21 4 12" /><line x1="4" y1="12" x2="20" y2="12" /></svg>;
    default:
      return <svg {...svgProps}><rect x="5" y="5" width="14" height="14" rx="4" /><circle cx="12" cy="12" r="2.5" /></svg>;
  }
}
