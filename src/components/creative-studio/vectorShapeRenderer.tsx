"use client";

import React from "react";
import { VectorShape, VectorTool } from "./studioTypes";

export interface ToolItem {
  id: VectorTool;
  label: string;
  key: string;
}

export const TOOL_LIST: ToolItem[] = [
  { id: "select", label: "Select / Move", key: "V" },
  { id: "pen", label: "Pen Path", key: "P" },
  { id: "bezier", label: "Bezier Curve", key: "B" },
  { id: "line", label: "Seam Line", key: "L" },
  { id: "topstitch", label: "Topstitch", key: "S" },
  { id: "rect", label: "Rectangle", key: "M" },
  { id: "ellipse", label: "Ellipse", key: "E" },
  { id: "poly", label: "Panel Poly", key: "G" },
  { id: "text", label: "POM Label", key: "T" },
  { id: "dimension", label: "POM Measure", key: "D" },
  { id: "scale", label: "Scale Block", key: "K" },
  { id: "rotate", label: "Rotate Block", key: "R" },
  { id: "offset", label: "Seam Offset", key: "O" },
  { id: "duplicate", label: "Duplicate SKU", key: "J" },
  { id: "eyedropper", label: "Eyedropper", key: "I" },
  { id: "eraser", label: "Eraser", key: "X" },
  { id: "pan", label: "Pan / Hand", key: "H" },
];

export function renderVectorShape(
  s: VectorShape,
  isSelected = false,
  onShapeDown?: (e: React.PointerEvent, sh: VectorShape) => void,
  cursorStyle?: string
) {
  if (!s.visible) return null;
  const strokeDash = s.dashed ? "5 4" : undefined;
  const commonProps = {
    onPointerDown: onShapeDown
      ? (ev: React.PointerEvent) => onShapeDown(ev, s)
      : undefined,
    style: { cursor: cursorStyle },
    stroke: isSelected ? "#f59e0b" : s.stroke,
    fill: s.fill || "none",
    strokeWidth: isSelected ? s.strokeWidth + 1 : s.strokeWidth,
    strokeDasharray: strokeDash,
    opacity: s.opacity,
  };

  if (
    (s.type === "pen" || s.type === "poly" || s.type === "polygon") &&
    s.points &&
    s.points.length > 1
  ) {
    const pts = s.points.map((p) => `${p.x},${p.y}`).join(" ");
    return s.type === "poly" || s.type === "polygon" ? (
      <polygon key={s.id} {...commonProps} points={pts} />
    ) : (
      <polyline key={s.id} {...commonProps} fill="none" points={pts} />
    );
  }
  if (s.type === "bezier" && s.points && s.points.length >= 3) {
    const [p0, p1, p2] = s.points;
    return (
      <path
        key={s.id}
        {...commonProps}
        fill="none"
        d={`M ${p0.x} ${p0.y} Q ${p1.x} ${p1.y} ${p2.x} ${p2.y}`}
      />
    );
  }
  if (s.type === "rect") {
    const x1 = s.x1 ?? s.x ?? 0;
    const y1 = s.y1 ?? s.y ?? 0;
    const x2 = s.x2 ?? (s.w !== undefined ? x1 + s.w : x1 + 60);
    const y2 = s.y2 ?? (s.h !== undefined ? y1 + s.h : y1 + 60);
    return (
      <rect
        key={s.id}
        {...commonProps}
        x={Math.min(x1, x2)}
        y={Math.min(y1, y2)}
        width={Math.abs(x2 - x1)}
        height={Math.abs(y2 - y1)}
      />
    );
  }
  if (s.type === "ellipse") {
    const cx = s.cx ?? ((s.x1 ?? 0) + (s.x2 ?? 60)) / 2;
    const cy = s.cy ?? ((s.y1 ?? 0) + (s.y2 ?? 40)) / 2;
    const rx =
      s.rx ?? Math.max(4, Math.abs((s.x2 ?? 60) - (s.x1 ?? 0)) / 2);
    const ry =
      s.ry ?? Math.max(4, Math.abs((s.y2 ?? 40) - (s.y1 ?? 0)) / 2);
    return (
      <ellipse key={s.id} {...commonProps} cx={cx} cy={cy} rx={rx} ry={ry} />
    );
  }
  if (s.type === "text") {
    return (
      <text
        key={s.id}
        {...commonProps}
        x={s.x1 ?? s.x ?? 40}
        y={s.y1 ?? s.y ?? 40}
        fontSize={s.fontSize || 12}
        fontWeight={600}
      >
        {s.text || s.name}
      </text>
    );
  }
  return (
    <line
      key={s.id}
      {...commonProps}
      x1={s.x1 ?? 0}
      y1={s.y1 ?? 0}
      x2={s.x2 ?? 100}
      y2={s.y2 ?? 0}
    />
  );
}