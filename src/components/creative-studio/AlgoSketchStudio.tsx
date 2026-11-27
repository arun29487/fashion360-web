"use client";
import { AlgoSketchToolIcon } from "../algosketch/AlgoSketchIcons";
import { f360Label } from "../../lib/fashion360Labels";
import React, { useEffect, useRef, useState } from "react";
import {
  ARTBOARD_H,
  ARTBOARD_W,
  MAX_ZOOM,
  MIN_ZOOM,
  Point2D,
  VectorShape,
  VectorTool,
  saveToFDrive,
} from "./studioTypes";

export function renderVectorShape(
  s: VectorShape,
  isSelected = false,
  onShapeDown?: (e: React.PointerEvent, sh: VectorShape) => void,
  cursorStyle?: string
) {
  if (!s.visible) return null;
  const strokeDash = s.dashed ? "5 4" : undefined;
  const commonProps = {
        onPointerDown: onShapeDown ? (ev: React.PointerEvent) => onShapeDown(ev, s) : undefined,
    style: { cursor: cursorStyle },
    stroke: isSelected ? "#f59e0b" : s.stroke,
    fill: s.fill || "none",
    strokeWidth: isSelected ? s.strokeWidth + 1 : s.strokeWidth,
    strokeDasharray: strokeDash,
    opacity: s.opacity,
  };

  if ((s.type === "pen" || s.type === "poly" || s.type === "polygon") && s.points && s.points.length > 1) {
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
    const rx = s.rx ?? Math.max(4, Math.abs((s.x2 ?? 60) - (s.x1 ?? 0)) / 2);
    const ry = s.ry ?? Math.max(4, Math.abs((s.y2 ?? 40) - (s.y1 ?? 0)) / 2);
    return <ellipse key={s.id} {...commonProps} cx={cx} cy={cy} rx={rx} ry={ry} />;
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

export interface AlgoKoraStudioProps {
  styleCode: string;
  styleName: string;
  shapes: VectorShape[];
  setShapes: React.Dispatch<React.SetStateAction<VectorShape[]>>;
  onStatus: (msg: string) => void;
  isMaximized?: boolean;
  onBackToHub?: () => void;
}

interface ToolItem {
  id: VectorTool;
  label: string;
  key: string;
}

const TOOL_LIST: ToolItem[] = [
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

export interface KoraToolSpec {
  code: string;
  name: string;
  mappedTool?: VectorTool;
}

export const KORA_CATALOG: KoraToolSpec[] = [
  { code: "KORA-001", name: "Select / Move", mappedTool: "select" },
  { code: "KORA-002", name: "Direct Anchor Nudge", mappedTool: "select" },
  { code: "KORA-003", name: "Pen Path", mappedTool: "pen" },
  { code: "KORA-004", name: "Bezier Curve", mappedTool: "bezier" },
  { code: "KORA-005", name: "Seam Line", mappedTool: "line" },
  { code: "KORA-006", name: "Topstitch", mappedTool: "topstitch" },
  { code: "KORA-007", name: "Rectangle Block", mappedTool: "rect" },
  { code: "KORA-008", name: "Ellipse / Neckline", mappedTool: "ellipse" },
  { code: "KORA-009", name: "Panel Poly", mappedTool: "poly" },
  { code: "KORA-010", name: "POM Label", mappedTool: "text" },
  { code: "KORA-011", name: "POM Measure", mappedTool: "dimension" },
  { code: "KORA-012", name: "Scale Block", mappedTool: "scale" },
  { code: "KORA-013", name: "Rotate Block", mappedTool: "rotate" },
  { code: "KORA-014", name: "Seam Offset", mappedTool: "offset" },
  { code: "KORA-015", name: "Duplicate SKU", mappedTool: "duplicate" },
  { code: "KORA-016", name: "Eyedropper Swatch", mappedTool: "eyedropper" },
  { code: "KORA-017", name: "Eraser / Trim", mappedTool: "eraser" },
  { code: "KORA-018", name: "Pan / Hand", mappedTool: "pan" },
  { code: "KORA-019", name: "Collar Stand Draft" },
  { code: "KORA-020", name: "Rib Cuff Spec" },
  { code: "KORA-021", name: "Hem Placket Spec" },
  { code: "KORA-022", name: "Raglan Sleeve Line" },
  { code: "KORA-023", name: "Set-In Armhole Curve" },
  { code: "KORA-024", name: "Drop-Shoulder Line" },
  { code: "KORA-025", name: "Yoke Seam Guide" },
  { code: "KORA-026", name: "Dart Intake Marker" },
  { code: "KORA-027", name: "Pleat Fold Guide" },
  { code: "KORA-028", name: "Gusset Panel Spec" },
  { code: "KORA-029", name: "Pocket Welt Box" },
  { code: "KORA-030", name: "Patch Pocket Outline" },
  { code: "KORA-031", name: "Cargo Bellows Pocket" },
  { code: "KORA-032", name: "Zipper Fly Line" },
  { code: "KORA-033", name: "Button & Buttonhole" },
  { code: "KORA-034", name: "Snap Fastener Pin" },
  { code: "KORA-035", name: "Drawcord Eyelet" },
  { code: "KORA-036", name: "Elastic Waistband" },
  { code: "KORA-037", name: "Binding Tape Edge" },
  { code: "KORA-038", name: "Overlock Stitch Sim" },
  { code: "KORA-039", name: "Coverstitch Twin Row" },
  { code: "KORA-040", name: "Chainstitch Seam" },
  { code: "KORA-041", name: "Bartack Reinforcement" },
  { code: "KORA-042", name: "Grainline Arrow" },
  { code: "KORA-043", name: "Fold-Line Symbol" },
  { code: "KORA-044", name: "Notch Mark V-Cut" },
  { code: "KORA-045", name: "Drill Hole Punch" },
  { code: "KORA-046", name: "Size Grade Stepper" },
  { code: "KORA-047", name: "Chest POM Callout" },
  { code: "KORA-048", name: "HPS Length Callout" },
  { code: "KORA-049", name: "Shoulder Width POM" },
  { code: "KORA-050", name: "Sleeve Length POM" },
  { code: "KORA-051", name: "Armhole Straight POM" },
  { code: "KORA-052", name: "Neck Opening POM" },
  { code: "KORA-053", name: "Sweep Width POM" },
  { code: "KORA-054", name: "Inseam Length POM" },
  { code: "KORA-055", name: "Outseam Length POM" },
  { code: "KORA-056", name: "Thigh Circumference POM" },
  { code: "KORA-057", name: "Knee Opening POM" },
  { code: "KORA-058", name: "Leg Opening POM" },
  { code: "KORA-059", name: "Front Rise POM" },
  { code: "KORA-060", name: "Back Rise POM" },
  { code: "KORA-061", name: "Waist Relaxed POM" },
  { code: "KORA-062", name: "Hip 1-Inch Below POM" },
  { code: "KORA-063", name: "Tolerance Band Tag" },
  { code: "KORA-064", name: "GSM Fabric Callout" },
  { code: "KORA-065", name: "Yarn Count & Knit Spec" },
  { code: "KORA-066", name: "Colorway Chip Assign" },
  { code: "KORA-067", name: "Lab-Dip Reference Tag" },
  { code: "KORA-068", name: "Contrast Trim Callout" },
  { code: "KORA-069", name: "Print Placement Box" },
  { code: "KORA-070", name: "Embroidery Motif Box" },
  { code: "KORA-071", name: "Heat Transfer Stamp" },
  { code: "KORA-072", name: "Woven Main Label Tag" },
  { code: "KORA-073", name: "Care & Wash Label Tag" },
  { code: "KORA-074", name: "Size Neck Tab Marker" },
  { code: "KORA-075", name: "Hangtag Placement" },
  { code: "KORA-076", name: "Barcode / EAN Box" },
  { code: "KORA-077", name: "Packaging Fold Guide" },
  { code: "KORA-078", name: "Polybag Spec Callout" },
  { code: "KORA-079", name: "Master Carton Marker" },
  { code: "KORA-080", name: "SAM Operation Anchor" },
  { code: "KORA-081", name: "Machine Type Tag" },
  { code: "KORA-082", name: "SPI Stitch Density Tag" },
  { code: "KORA-083", name: "Thread Ticket Callout" },
  { code: "KORA-084", name: "Shrinkage Allowance Note" },
  { code: "KORA-085", name: "Spreading & Lay Marker" },
  { code: "KORA-086", name: "Marker Efficiency Guide" },
  { code: "KORA-087", name: "Offcut Waste Zone" },
  { code: "KORA-088", name: "QC Check Point Pin" },
  { code: "KORA-089", name: "Defect Zone Flag" },
  { code: "KORA-090", name: "AQL Inspection Zone" },
  { code: "KORA-091", name: "Shade Swatch Recolor" },
  { code: "KORA-092", name: "Front / Back View Toggle" },
  { code: "KORA-093", name: "Inside-Out Seam View" },
  { code: "KORA-094", name: "Fit Block Overlay" },
  { code: "KORA-095", name: "Grade Nest Preview" },
  { code: "KORA-096", name: "Seam Allowance Band" },
  { code: "KORA-097", name: "Corner Fillet Smooth" },
  { code: "KORA-098", name: "Boolean Panel Merge" },
  { code: "KORA-099", name: "Panel Split Cut" },
  { code: "KORA-100", name: "Align to Centerline" },
  { code: "KORA-101", name: "Distribute Spacing" },
  { code: "KORA-102", name: "Layer Lock Toggle" },
  { code: "KORA-103", name: "Layer Visibility Toggle" },
  { code: "KORA-104", name: "Snapshot Version Tag" },
  { code: "KORA-105", name: "Starter Flat Generator" },
  { code: "KORA-106", name: "Tech-Pack Spec Link" },
  { code: "KORA-107", name: "F-Drive Bundle Export" },
];

const KORA_ICON_LIST: Array<{ code: string; name: string; iconId: VectorTool }> = KORA_CATALOG.map((item, idx) => ({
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

export default function AlgoSketchStudio({
styleCode,
  styleName,
  shapes,
  setShapes,
  onStatus,
  isMaximized = false,
  onBackToHub,
}: AlgoKoraStudioProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [transformAction, setTransformAction] = useState<{
    mode: "move" | "resize";
    id: string;
    startX: number;
    startY: number;
    orig: VectorShape;
  } | null>(null);
const [tool, setTool] = useState<VectorTool>("pen");
  const [selectedKoraCode, setSelectedKoraCode] = useState<string>("KORA-001");
  const [koraGroup, setKoraGroup] = useState<"all" | "path" | "garment" | "spec">("all");
  const [showKoraDock, setShowKoraDock] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<VectorShape | null>(null);
  const [multiPoints, setMultiPoints] = useState<Point2D[]>([]);
  const [dragOrigin, setDragOrigin] = useState<Point2D | null>(null);
  const [dragShapeStart, setDragShapeStart] = useState<VectorShape | null>(null);

  const [zoom, setZoom] = useState<number>(100);
  const [pan, setPan] = useState<Point2D>({ x: 0, y: 0 });
  const [panStart, setPanStart] = useState<Point2D | null>(null);

  const [mirrorSymmetry, setMirrorSymmetry] = useState<boolean>(true);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showRulers, setShowRulers] = useState<boolean>(true);
  const [snapToGrid, setSnapToGrid] = useState<boolean>(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const lower = e.key.toLowerCase();

      if ((e.ctrlKey || e.metaKey) && lower === "s") {
        e.preventDefault();
        void saveFlatBundle();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && lower === "d" && selectedId) {
        e.preventDefault();
        setShapes((prev) => {
          const target = prev.find((item) => item.id === selectedId);
          if (!target) return prev;
          const cloned: VectorShape = {
            ...target,
            id: `${target.id}_dup_${Date.now()}`,
            name: `${target.name} Copy`,
            x1: target.x1 !== undefined ? target.x1 + 16 : undefined,
            y1: target.y1 !== undefined ? target.y1 + 16 : undefined,
            x2: target.x2 !== undefined ? target.x2 + 16 : undefined,
            y2: target.y2 !== undefined ? target.y2 + 16 : undefined,
            x: target.x !== undefined ? target.x + 16 : undefined,
            y: target.y !== undefined ? target.y + 16 : undefined,
            points: target.points?.map((p) => ({ x: p.x + 16, y: p.y + 16 })),
          };
          setSelectedId(cloned.id);
          onStatus(`Duplicated ${target.name}`);
          return [...prev, cloned];
        });
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (lower === "f") {
        addStarterFlat();
        return;
      }

      if (lower === "c") {
        setPan({ x: 0, y: 0 });
        setZoom(100);
        onStatus("Reset canvas view to 100% center");
        return;
      }

      const match = TOOL_LIST.find((item) => item.key.toLowerCase() === lower);
      if (match) {
        setTool(match.id);
        onStatus(`Tool: ${match.label} (${match.key})`);
      } else if (e.key === "Escape") {
        setMultiPoints([]);
        setDraft(null);
        setSelectedId(null);
      } else if ((e.key === "Backspace" || e.key === "Delete") && selectedId) {
        setShapes((prev) => prev.filter((item) => item.id !== selectedId));
        setSelectedId(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, setShapes]);

  const snapVal = (n: number) => (snapToGrid ? Math.round(n / 10) * 10 : Math.round(n));

  const toArtboardPoint = (clientX: number, clientY: number): Point2D => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) {
      return { x: snapVal(ARTBOARD_W / 2), y: snapVal(ARTBOARD_H / 2) };
    }
    const nx = ((clientX - rect.left) / rect.width) * ARTBOARD_W;
    const ny = ((clientY - rect.top) / rect.height) * ARTBOARD_H;
    return { x: snapVal(nx), y: snapVal(ny) };
  };

  const mirrorShape = (shape: VectorShape): VectorShape => {
    const mid = ARTBOARD_W / 2;
    const mx = (val?: number) => (val === undefined ? undefined : mid + (mid - val));
    const mirroredPoints = shape.points?.map((p) => ({ x: mid + (mid - p.x), y: p.y }));
    return {
      ...shape,
      id: `${shape.id}_m`,
      name: `${shape.name} (Mirror)`,
      x1: mx(shape.x1),
      x2: mx(shape.x2),
      x: mx(shape.x),
      cx: mx(shape.cx),
      points: mirroredPoints,
    };
  };

  const commitMultiPointShape = () => {
    if (multiPoints.length < 2) {
      setMultiPoints([]);
      return;
    }
    const baseType = tool === "poly" ? "poly" : "pen";
    const created: VectorShape = {
      id: `shp_${Date.now()}`,
      type: baseType,
      name: `${baseType === "poly" ? "Panel Poly" : "Pen Path"} ${shapes.length + 1}`,
      points: multiPoints,
      stroke: "#111827",
      fill: baseType === "poly" ? "rgba(245, 158, 11, 0.14)" : "none",
      strokeWidth: 2,
      opacity: 1,
      visible: true,
    };
    const nextShapes = mirrorSymmetry ? [created, mirrorShape(created)] : [created];
    setShapes((prev) => [...prev, ...nextShapes]);
    setMultiPoints([]);
    setSelectedId(created.id);
    onStatus(`Added ${created.name}`);
  };

  const addStarterFlat = () => {
    const cx = ARTBOARD_W / 2;
    const body: VectorShape = {
      id: `flat_body_${Date.now()}`,
      type: "rect",
      name: "Drop-Shoulder Tee Block",
      x1: cx - 150,
      y1: 130,
      x2: cx + 150,
      y2: 450,
      stroke: "#0f172a",
      fill: "#f8fafc",
      strokeWidth: 2,
      opacity: 1,
      visible: true,
    };
    const seam: VectorShape = {
      id: `flat_seam_${Date.now() + 1}`,
      type: "topstitch",
      name: "Hem Topstitch",
      x1: cx - 144,
      y1: 438,
      x2: cx + 144,
      y2: 438,
      stroke: "#d97706",
      fill: "none",
      strokeWidth: 1.5,
      opacity: 1,
      dashed: true,
      visible: true,
    };
    setShapes((prev) => [...prev, body, seam]);
    setSelectedId(body.id);
    onStatus(`Inserted starter flat block for ${styleCode || "Style"}`);
  };

  const handleShapePointerDown = (e: React.PointerEvent, shape: VectorShape) => {
    if (tool === "eyedropper") {
      e.stopPropagation();
      onStatus(`Sampled stroke ${shape.stroke} from ${shape.name}`);
      return;
    }
    if (tool === "eraser") {
      e.stopPropagation();
      setShapes((prev) => prev.filter((item) => item.id !== shape.id));
      if (selectedId === shape.id) setSelectedId(null);
      onStatus(`Erased ${shape.name}`);
      return;
    }
    if (tool === "duplicate") {
      e.stopPropagation();
      const copy: VectorShape = {
        ...shape,
        id: `${shape.id}_dup_${Date.now()}`,
        name: `${shape.name} Copy`,
        x1: shape.x1 !== undefined ? shape.x1 + 16 : undefined,
        y1: shape.y1 !== undefined ? shape.y1 + 16 : undefined,
        x2: shape.x2 !== undefined ? shape.x2 + 16 : undefined,
        y2: shape.y2 !== undefined ? shape.y2 + 16 : undefined,
        x: shape.x !== undefined ? shape.x + 16 : undefined,
        y: shape.y !== undefined ? shape.y + 16 : undefined,
        points: shape.points?.map((p) => ({ x: p.x + 16, y: p.y + 16 })),
      };
      setShapes((prev) => [...prev, copy]);
      setSelectedId(copy.id);
      onStatus(`Duplicated ${shape.name}`);
      return;
    }
    if (tool === "offset") {
      e.stopPropagation();
      const seamOffset: VectorShape = {
        ...shape,
        id: `${shape.id}_off_${Date.now()}`,
        name: `${shape.name} Seam Offset`,
        dashed: true,
        stroke: "#0f766e",
        strokeWidth: 1.5,
        x1: shape.x1 !== undefined ? shape.x1 + 10 : undefined,
        y1: shape.y1 !== undefined ? shape.y1 + 10 : undefined,
        x2: shape.x2 !== undefined ? shape.x2 + 10 : undefined,
        y2: shape.y2 !== undefined ? shape.y2 + 10 : undefined,
        points: shape.points?.map((p) => ({ x: p.x + 10, y: p.y + 10 })),
      };
      setShapes((prev) => [...prev, seamOffset]);
      setSelectedId(seamOffset.id);
      onStatus(`Created seam offset for ${shape.name}`);
      return;
    }
    if (tool === "scale") {
      e.stopPropagation();
      const factor = 1.1;
      const cx =
        shape.x1 !== undefined && shape.x2 !== undefined
          ? (shape.x1 + shape.x2) / 2
          : shape.x ?? ARTBOARD_W / 2;
      const cy =
        shape.y1 !== undefined && shape.y2 !== undefined
          ? (shape.y1 + shape.y2) / 2
          : shape.y ?? ARTBOARD_H / 2;
      const sc = (val?: number, origin = 0) =>
        val === undefined ? undefined : origin + (val - origin) * factor;
      setShapes((prev) =>
        prev.map((item) =>
          item.id !== shape.id
            ? item
            : {
                ...item,
                x1: sc(item.x1, cx),
                x2: sc(item.x2, cx),
                y1: sc(item.y1, cy),
                y2: sc(item.y2, cy),
                points: item.points?.map((p) => ({
                  x: cx + (p.x - cx) * factor,
                  y: cy + (p.y - cy) * factor,
                })),
              }
        )
      );
      setSelectedId(shape.id);
      onStatus(`Scaled ${shape.name} (+10%)`);
      return;
    }
    if (tool === "rotate") {
      e.stopPropagation();
      const rad = (15 * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const cx =
        shape.x1 !== undefined && shape.x2 !== undefined
          ? (shape.x1 + shape.x2) / 2
          : shape.x ?? ARTBOARD_W / 2;
      const cy =
        shape.y1 !== undefined && shape.y2 !== undefined
          ? (shape.y1 + shape.y2) / 2
          : shape.y ?? ARTBOARD_H / 2;
      const rotPt = (px: number, py: number) => {
        const dx = px - cx;
        const dy = py - cy;
        return {
          x: cx + dx * cos - dy * sin,
          y: cy + dx * sin + dy * cos,
        };
      };
      setShapes((prev) =>
        prev.map((item) => {
          if (item.id !== shape.id) return item;
          const p1 = item.x1 !== undefined && item.y1 !== undefined ? rotPt(item.x1, item.y1) : null;
          const p2 = item.x2 !== undefined && item.y2 !== undefined ? rotPt(item.x2, item.y2) : null;
          return {
            ...item,
            x1: p1 ? p1.x : item.x1,
            y1: p1 ? p1.y : item.y1,
            x2: p2 ? p2.x : item.x2,
            y2: p2 ? p2.y : item.y2,
            points: item.points?.map((p) => rotPt(p.x, p.y)),
          };
        })
      );
      setSelectedId(shape.id);
      onStatus(`Rotated ${shape.name} (+15 deg)`);
      return;
    }
    if (tool === "select") {
      e.stopPropagation();
      const pt = toArtboardPoint(e.clientX, e.clientY);
      setSelectedId(shape.id);
      setDragOrigin(pt);
      setDragShapeStart({ ...shape, points: shape.points?.map((p) => ({ ...p })) });
    }
  };

  const onDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const pt = toArtboardPoint(e.clientX, e.clientY);
    if (tool === "pan") {
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      return;
    }
    if (tool === "select") {
      setSelectedId(null);
      return;
    }
    if (tool === "pen" || tool === "poly") {
      setMultiPoints((prev) => [...prev, pt]);
      return;
    }
    if (tool === "text") {
      const label: VectorShape = {
        id: `pom_${Date.now()}`,
        type: "text",
        name: `POM Callout ${shapes.length + 1}`,
        x1: pt.x,
        y1: pt.y,
        x2: pt.x + 80,
        y2: pt.y + 18,
        stroke: "#0f172a",
        fill: "#0f172a",
        strokeWidth: 1,
        opacity: 1,
        text: "POM-01 Chest",
        visible: true,
      };
      setShapes((prev) => [...prev, label]);
      setSelectedId(label.id);
      return;
    }
    if (tool === "dimension") {
      const pxDist = Math.max(20, Math.round(Math.abs((dragOrigin?.x ?? pt.x) - pt.x) || 60));
      const cmVal = (pxDist / 4).toFixed(1);
      const dimCallout: VectorShape = {
        id: `dim_${Date.now()}`,
        type: "text",
        name: `POM Dim ${shapes.length + 1}`,
        x1: pt.x,
        y1: pt.y,
        x2: pt.x + 90,
        y2: pt.y + 18,
        stroke: "#0284c7",
        fill: "#0284c7",
        strokeWidth: 1,
        opacity: 1,
        text: `POM-${shapes.length + 1}: ${cmVal} cm`,
        visible: true,
      };
      setShapes((prev) => [...prev, dimCallout]);
      setSelectedId(dimCallout.id);
      onStatus(`Placed ${dimCallout.text}`);
      return;
    }

    setDragOrigin(pt);
    setDraft({
      id: `draft_${Date.now()}`,
      type: tool === "bezier" ? "bezier" : tool === "topstitch" ? "topstitch" : tool === "rect" ? "rect" : tool === "ellipse" ? "ellipse" : "line",
      name: `${tool.toUpperCase()} ${shapes.length + 1}`,
      x1: pt.x,
      y1: pt.y,
      x2: pt.x,
      y2: pt.y,
      points: [pt, pt],
      stroke: tool === "topstitch" ? "#d97706" : "#0f172a",
      fill: tool === "rect" || tool === "ellipse" ? "rgba(15, 23, 42, 0.04)" : "none",
      strokeWidth: tool === "topstitch" ? 1.5 : 2,
      opacity: 1,
      dashed: tool === "topstitch",
      visible: true,
    });
  };

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (tool === "pan" && panStart) {
      setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
      return;
    }
    const pt = toArtboardPoint(e.clientX, e.clientY);
    if (tool === "select" && dragOrigin && dragShapeStart && selectedId) {
      const dx = pt.x - dragOrigin.x;
      const dy = pt.y - dragOrigin.y;
      setShapes((prev) =>
        prev.map((item) => {
          if (item.id !== selectedId) return item;
          return {
            ...item,
            x1: dragShapeStart.x1 !== undefined ? dragShapeStart.x1 + dx : undefined,
            y1: dragShapeStart.y1 !== undefined ? dragShapeStart.y1 + dy : undefined,
            x2: dragShapeStart.x2 !== undefined ? dragShapeStart.x2 + dx : undefined,
            y2: dragShapeStart.y2 !== undefined ? dragShapeStart.y2 + dy : undefined,
            points: dragShapeStart.points?.map((p) => ({ x: p.x + dx, y: p.y + dy })),
          };
        })
      );
      return;
    }
    if (!draft || !dragOrigin) return;
    if (draft.type === "bezier") {
      const midX = (dragOrigin.x + pt.x) / 2;
      const ctrlY = Math.min(dragOrigin.y, pt.y) - 45;
      setDraft({
        ...draft,
        x2: pt.x,
        y2: pt.y,
        points: [dragOrigin, { x: midX, y: ctrlY }, pt],
      });
    } else {
      setDraft({ ...draft, x2: pt.x, y2: pt.y });
    }
  };

  const onUp = () => {
    if (tool === "pan") {
      setPanStart(null);
      return;
    }
    if (tool === "select") {
      setDragOrigin(null);
      setTransformAction(null);
      setDragShapeStart(null);
      return;
    }
    if (draft) {
      const finalized: VectorShape = { ...draft, id: `shp_${Date.now()}` };
      const added = mirrorSymmetry ? [finalized, mirrorShape(finalized)] : [finalized];
      setShapes((prev) => [...prev, ...added]);
      setSelectedId(finalized.id);
      setDraft(null);
      setDragOrigin(null);
    }
  };

    const handleLeftToolSelect = (toolKey: string, toolLabel?: string) => {
    setTool(toolKey as VectorTool);
    if (toolLabel) {
      onStatus(`Active tool: ${toolLabel}`);
    }
  };

  const spawnDesignerToolShape = (toolId: string, label?: string) => {
    const idKey = (toolId || "").toLowerCase();
    setTool(toolId as VectorTool);
    const id = `shp_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const offset = (shapes.length % 7) * 20;
    const baseX = 160 + offset;
    const baseY = 135 + offset;
    const activeShape = shapes.find((s) => s.id === selectedId) || shapes[shapes.length - 1];

    if (idKey === "duplicate" && activeShape) {
      const baseTitle = activeShape.name || "Piece";
      const copy: VectorShape = {
        ...activeShape,
        id,
        name: `${baseTitle} Copy`,
        x: activeShape.x !== undefined ? activeShape.x + 24 : undefined,
        y: activeShape.y !== undefined ? activeShape.y + 24 : undefined,
        x1: activeShape.x1 !== undefined ? activeShape.x1 + 24 : undefined,
        y1: activeShape.y1 !== undefined ? activeShape.y1 + 24 : undefined,
        x2: activeShape.x2 !== undefined ? activeShape.x2 + 24 : undefined,
        y2: activeShape.y2 !== undefined ? activeShape.y2 + 24 : undefined,
      };
      setShapes((prev) => [...prev, copy]);
      setSelectedId(copy.id);
      onStatus(`Duplicated ${baseTitle}`);
      return;
    }

    if (idKey === "offset" && activeShape) {
      const seamOffset: VectorShape = {
        ...activeShape,
        id,
        name: "Seam Allowance (+1cm)",
        x: activeShape.x !== undefined ? activeShape.x - 8 : undefined,
        y: activeShape.y !== undefined ? activeShape.y - 8 : undefined,
        w: activeShape.w !== undefined ? activeShape.w + 16 : undefined,
        h: activeShape.h !== undefined ? activeShape.h + 16 : undefined,
        rx: activeShape.rx !== undefined ? activeShape.rx + 8 : undefined,
        ry: activeShape.ry !== undefined ? activeShape.ry + 8 : undefined,
        dashed: true,
        stroke: "#d97706",
      };
      setShapes((prev) => [...prev, seamOffset]);
      setSelectedId(seamOffset.id);
      onStatus("Added 1cm seam allowance offset");
      return;
    }

    if (idKey === "scale" && activeShape) {
      const baseTitle = activeShape.name || "Piece";
      setShapes((prev) =>
        prev.map((s) =>
          s.id === activeShape.id
            ? {
                ...s,
                w: s.w !== undefined ? Math.round(s.w * 1.12) : s.w,
                h: s.h !== undefined ? Math.round(s.h * 1.12) : s.h,
                rx: s.rx !== undefined ? Math.round(s.rx * 1.12) : s.rx,
                ry: s.ry !== undefined ? Math.round(s.ry * 1.12) : s.ry,
              }
            : s
        )
      );
      onStatus(`Scaled ${baseTitle} (+12% grade)`);
      return;
    }

    if (idKey === "mirror") {
      setMirrorSymmetry((v) => !v);
      onStatus("Toggled center-front mirror symmetry");
      return;
    }

    if (idKey === "eraser" && activeShape) {
      const baseTitle = activeShape.name || "Layer";
      setShapes((prev) => prev.filter((s) => s.id !== activeShape.id));
      setSelectedId(null);
      onStatus(`Removed ${baseTitle}`);
      return;
    }

    if (idKey === "eyedropper" && activeShape) {
      const palette = ["#0f172a", "#1d4ed8", "#b91c1c", "#047857", "#7c3aed", "#d97706"];
      const nextColor = palette[(shapes.length + 1) % palette.length];
      setShapes((prev) =>
        prev.map((s) => (s.id === activeShape.id ? { ...s, stroke: nextColor } : s))
      );
      onStatus(`Applied colorway ${nextColor}`);
      return;
    }

    const pieceName = label || "CAD Piece";
    let created: VectorShape;
    if (idKey === "ellipse") {
      created = {
        id,
        type: "ellipse",
        name: pieceName,
        x: baseX + 70,
        y: baseY + 46,
        rx: 68,
        ry: 46,
        stroke: "#1e293b",
        fill: "rgba(16, 185, 129, 0.08)",
        strokeWidth: 2,
        opacity: 1,
        visible: true,
      } as VectorShape;
    } else if (
      idKey === "line" ||
      idKey === "stitch" ||
      idKey === "pen" ||
      idKey === "bezier" ||
      idKey === "pencil" ||
      idKey === "dimension"
    ) {
      created = {
        id,
        type: "line",
        name:
          idKey === "dimension"
            ? "POM 48.0 cm"
            : idKey === "stitch"
            ? "Twin-Needle Stitch"
            : pieceName,
        x1: baseX,
        y1: baseY + 38,
        x2: baseX + 190,
        y2: idKey === "bezier" ? baseY + 80 : baseY + 38,
        stroke:
          idKey === "stitch" ? "#d97706" : idKey === "dimension" ? "#2563eb" : "#0f172a",
        fill: "none",
        strokeWidth: 2,
        opacity: 1,
        visible: true,
        dashed: idKey === "stitch" || idKey === "dimension",
      } as VectorShape;
    } else {
      created = {
        id,
        type: "rect",
        name: idKey === "polygon" ? "Bodice Block" : pieceName,
        x: baseX,
        y: baseY,
        w: idKey === "polygon" ? 135 : 155,
        h: idKey === "polygon" ? 145 : 92,
        stroke: "#1e293b",
        fill: "rgba(59, 130, 246, 0.08)",
        strokeWidth: 2,
        opacity: 1,
        visible: true,
      } as VectorShape;
    }

    const nextShapes = mirrorSymmetry ? [created, mirrorShape(created)] : [created];
    setShapes((prev) => [...prev, ...nextShapes]);
    setSelectedId(created.id);
    onStatus(`Active tool: ${pieceName}`);
  };

  const handleCanvasPointerMoveTransform = (clientX: number, clientY: number) => {
    if (!transformAction) return false;
    const dx = Math.round(clientX - transformAction.startX);
    const dy = Math.round(clientY - transformAction.startY);
    const o = transformAction.orig;

    setShapes((prev) =>
      prev.map((s) => {
        if (s.id !== transformAction.id) return s;
        if (transformAction.mode === "move") {
          return {
            ...s,
            x: o.x !== undefined ? o.x + dx : s.x,
            y: o.y !== undefined ? o.y + dy : s.y,
            x1: o.x1 !== undefined ? o.x1 + dx : s.x1,
            y1: o.y1 !== undefined ? o.y1 + dy : s.y1,
            x2: o.x2 !== undefined ? o.x2 + dx : s.x2,
            y2: o.y2 !== undefined ? o.y2 + dy : s.y2,
          };
        }
        return {
          ...s,
          w: o.w !== undefined ? Math.max(24, o.w + dx) : s.w,
          h: o.h !== undefined ? Math.max(24, o.h + dy) : s.h,
          rx: o.rx !== undefined ? Math.max(12, o.rx + Math.round(dx / 2)) : s.rx,
          ry: o.ry !== undefined ? Math.max(12, o.ry + Math.round(dy / 2)) : s.ry,
          x2: o.x2 !== undefined ? o.x2 + dx : s.x2,
          y2: o.y2 !== undefined ? o.y2 + dy : s.y2,
        };
      })
    );
    return true;
  };

const runKoraCommand = (code: string) => {
    const spec = KORA_CATALOG.find((item) => item.code === code) || KORA_CATALOG[0];
    if (!spec) return;
    setSelectedKoraCode(spec.code);
    if (spec.mappedTool) {
      setTool(spec.mappedTool);
      onStatus(`${spec.code} (${spec.name}) -> ${spec.mappedTool}`);
      return;
    }
    if (spec.code === "KORA-105") { addStarterFlat(); return; }
    if (spec.code === "KORA-107") { void saveFlatBundle(); return; }
    if (spec.code === "KORA-092" || spec.code === "KORA-100") {
      setMirrorSymmetry((v) => !v);
      onStatus(`${spec.code} toggled symmetry`);
      return;
    }
    if (spec.code === "KORA-103") {
      setShowGrid((v) => !v);
      onStatus(`${spec.code} toggled grid`);
      return;
    }
    const idx = shapes.length + 1;
    const tagX = 160 + ((idx * 28) % 640);
    const tagY = 120 + ((idx * 22) % 340);
    const marker: VectorShape = {
      id: `kora_${spec.code.toLowerCase()}_${Date.now()}`,
      type: "text",
      name: `${spec.code}: ${spec.name}`,
      x1: tagX, y1: tagY, x2: tagX + 120, y2: tagY + 18,
      stroke: "#0f172a", fill: "#0f172a", strokeWidth: 1, opacity: 1,
      text: `${spec.code} • ${spec.name}`, visible: true,
    };
    setShapes((prev) => [...prev, marker]);
    setSelectedId(marker.id);
    onStatus(`Applied ${spec.code}: ${spec.name}`);
  };

  const saveFlatBundle = async () => {
    const payload = JSON.stringify(
      {
        styleCode: styleCode || "AW-STYLE",
        styleName: styleName || "Garment Flat",
        zoom,
        shapes,
      },
      null,
      2
    );
    await saveToFDrive(
      `${styleCode || "algosketch"}_flat.json`,
      payload,
      "algosketch",
      onStatus
    );
  };

  const scaleFactor = zoom / 100;
  const vbW = ARTBOARD_W / scaleFactor;
  const vbH = ARTBOARD_H / scaleFactor;
  const vbX = (ARTBOARD_W - vbW) / 2 - pan.x / scaleFactor;
  const vbY = (ARTBOARD_H - vbH) / 2 - pan.y / scaleFactor;

  const handleBackClick = () => {
    if (onBackToHub) {
      onBackToHub();
      return;
    }
    onStatus("Returned to Creative Studio Hub.");
  };

  if (isMaximized) {
    return (
      <div className="fixed inset-0 z-50 bg-[#252930] text-[#eef2f7] flex flex-col select-none">
        <div className="h-11 bg-[#1b1e24] border-b border-[#323742] px-3 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleBackClick}
              className="px-2.5 py-1 rounded bg-[#2c313c] hover:bg-[#383f4d] text-xs font-medium text-white border border-[#434a59]"
            >
              {"<- Back"}
            </button>
            <span className="text-xs font-semibold text-amber-400">
              AlgoSketch - Vector & Flat CAD
            </span>
            <span className="text-[11px] text-[#9aa4b5] hidden sm:inline">
              • {styleCode || "AW-STYLE"} ({Math.round(zoom)}%)
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={addStarterFlat}
              className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-medium"
            >
              + Starter Flat
            </button>
            <button
              type="button"
              onClick={() => setMirrorSymmetry((v) => !v)}
              className={`px-2 py-1 rounded border ${
                mirrorSymmetry
                  ? "bg-emerald-600 border-emerald-500 text-white"
                  : "bg-[#262b34] border-[#383f4d] text-[#cbd5e1]"
              }`}
            >
              Mirror
            </button>
            <button
              type="button"
              onClick={() => setShowGrid((v) => !v)}
              className={`px-2 py-1 rounded border ${
                showGrid
                  ? "bg-sky-700 border-sky-500 text-white"
                  : "bg-[#262b34] border-[#383f4d] text-[#cbd5e1]"
              }`}
            >
              Grid
            </button>
            <button
              type="button"
              onClick={() => setShowRulers((v) => !v)}
              className={`px-2 py-1 rounded border ${
                showRulers
                  ? "bg-sky-700 border-sky-500 text-white"
                  : "bg-[#262b34] border-[#383f4d] text-[#cbd5e1]"
              }`}
            >
              Rulers
            </button>
            <button
              type="button"
              onClick={() => setSnapToGrid((v) => !v)}
              className={`px-2 py-1 rounded border ${
                snapToGrid
                  ? "bg-amber-600 border-amber-400 text-white"
                  : "bg-[#262b34] border-[#383f4d] text-[#cbd5e1]"
              }`}
            >
              Snap
            </button>
          </div>
        </div>
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[215px_1fr_250px] gap-3 p-3 overflow-hidden">
          <div className="bg-[#161920] border border-[#2a2f3a] rounded p-2 space-y-1 overflow-y-auto min-h-0">
            <div className="text-[11px] font-semibold text-[#9aa4b5] px-1 pb-1">CAD Tools</div>
            {TOOL_LIST.map((tItem) => (
              <button
                key={tItem.id}
                type="button"
                onClick={() => {
                  setTool(tItem.id);
                  if (tItem.id === "duplicate" && selectedId) {
                    const found = shapes.find((s) => s.id === selectedId);
                    if (found) {
                      const copy = { ...found, id: found.id + "_copy_" + Date.now(), name: (found.name || found.type) + " Copy", x: (found.x ?? 180) + 18, y: (found.y ?? 140) + 18 };
                      setShapes((prev) => [...prev, copy]);
                      setSelectedId(copy.id);
                      onStatus("Duplicated " + copy.name);
                    }
                  } else if (tItem.id === "eraser" && selectedId) {
                    setShapes((prev) => prev.filter((s) => s.id !== selectedId));
                    setSelectedId(null);
                    onStatus("Deleted selected layer");
                  }
                }}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs ` + (tool === tItem.id ? "bg-amber-500 text-slate-950 font-semibold" : "bg-[#1e232d] text-[#cbd5e1] hover:bg-[#272d3a]")}
              >
                <span className="inline-flex items-center gap-2 truncate">
                  <span className="font-mono text-[10px] px-1 py-0.5 rounded bg-black/25">{tItem.key}</span>
                  <span className="truncate">{tItem.label}</span>
                </span>
              </button>
            ))}
          </div>
          <div className="bg-[#262b34] border border-[#353c49] rounded p-3 flex items-center justify-center min-h-0 overflow-hidden">
            <svg
              ref={svgRef}
              width={ARTBOARD_W}
              height={ARTBOARD_H}
              viewBox={vbX + " " + vbY + " " + vbW + " " + vbH}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onDoubleClick={() => { if (multiPoints.length > 0) commitMultiPointShape(); }}
              className="bg-white shadow-lg touch-none w-full h-full max-h-[78vh]"
            >
              {showGrid && <rect width={ARTBOARD_W} height={ARTBOARD_H} fill="#ffffff" stroke="#e2e8f0" />}
              {shapes.map((s) => renderVectorShape(s, s.id === selectedId, handleShapePointerDown))}
              {draft && renderVectorShape(draft)}
              {draft && mirrorSymmetry && renderVectorShape(mirrorShape(draft))}
            </svg>
          </div>
          <div className="bg-[#161920] border border-[#2a2f3a] rounded p-3 text-xs flex flex-col gap-3 min-h-0 overflow-hidden">
            <div className="flex flex-col min-h-0 flex-1">
              <div className="font-semibold text-[#cbd5e1] pb-1.5 shrink-0">KORA Specs ({KORA_ICON_LIST.length})</div>
              <div className="overflow-y-auto space-y-1 pr-1 min-h-0 flex-1">
                {KORA_ICON_LIST.map((kItem) => (
                  <button
                    key={kItem.code}
                    type="button"
                    onClick={() => { setSelectedKoraCode(kItem.code); setTool(kItem.iconId); onStatus(kItem.code + " - " + kItem.name); }}
                    className={`w-full text-left px-2 py-1 rounded truncate ` + (selectedKoraCode === kItem.code ? "bg-amber-500/20 text-amber-300 border border-amber-500/40" : "bg-[#1e232d] text-[#cbd5e1] hover:bg-[#272d3a]")}
                  >
                    <span className="font-mono text-[10px] mr-1.5 opacity-80">{kItem.code}</span>
                    <span>{kItem.name}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col min-h-0 flex-1 border-t border-[#2a2f3a] pt-2">
              <div className="font-semibold text-[#cbd5e1] pb-1.5 shrink-0">Layers ({shapes.length})</div>
              <div className="overflow-y-auto space-y-1 pr-1 min-h-0 flex-1">
                {shapes.map((sh) => (
                  <button
                    key={sh.id}
                    type="button"
                    onClick={() => setSelectedId(sh.id)}
                    className={`w-full text-left px-2 py-1 rounded truncate ` + (selectedId === sh.id ? "bg-amber-500/20 text-amber-300" : "bg-[#1e232d] text-[#cbd5e1]")}
                  >
                    {sh.name || sh.type}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#161920] px-3 py-2 rounded border border-[#2a2f3a]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleBackClick}
            className="px-2 py-1 rounded bg-[#232833] hover:bg-[#2e3543] text-xs text-white border border-[#363d4d]"
          >
            {"<- Back"}
          </button>
          <span className="text-xs font-semibold text-amber-400">
            AlgoSketch - Vector & Flat CAD
          </span>
          <span className="text-[11px] text-[#9aa4b5]">
            • {styleCode || "AW-STYLE"} ({Math.round(zoom)}%)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={addStarterFlat}
            className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-medium"
          >
            + Starter Flat
          </button>
          <button
            type="button"
            onClick={() => setMirrorSymmetry((v) => !v)}
            className={`px-2 py-1 rounded border ${
              mirrorSymmetry
                ? "bg-emerald-600 border-emerald-500 text-white"
                : "bg-[#222731] border-[#343b4a] text-[#cbd5e1]"
            }`}
          >
            Mirror
          </button>
          <button
            type="button"
            onClick={() => setShapes((p) => p.slice(0, mirrorSymmetry ? -2 : -1))}
            className="px-2 py-1 rounded bg-[#222731] hover:bg-[#2c323f] border border-[#343b4a] text-[#e2e8f0]"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={saveFlatBundle}
            className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold"
          >SAVE</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr_210px] gap-3">
        <div className="bg-[#161920] border border-[#2a2f3a] rounded p-2 space-y-1">
          {TOOL_LIST.map((tItem) => (
            <button
              key={tItem.id}
              type="button"
              onClick={() => setTool(tItem.id)}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs ${
                tool === tItem.id
                  ? "bg-amber-500 text-slate-950 font-semibold"
                  : "bg-[#1e232d] text-[#cbd5e1] hover:bg-[#272d3a]"
              }`}
            >
              <span>{tItem.label}</span>
              <span className="font-mono text-[10px] opacity-80">{tItem.key}</span>
            </button>
          ))}
        </div>

        <div className="bg-[#262b34] border border-[#353c49] rounded p-3 flex items-center justify-center min-h-[420px]">
          <svg
            ref={svgRef}
            width={ARTBOARD_W}
            height={ARTBOARD_H}
            viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onDoubleClick={() => {
              if (multiPoints.length > 0) commitMultiPointShape();
            }}
            className="bg-white shadow-lg touch-none w-full h-[400px]"
          >
            {showGrid && (
              <rect width={ARTBOARD_W} height={ARTBOARD_H} fill="#ffffff" stroke="#e2e8f0" />
            )}
            {shapes.map((s) => renderVectorShape(s, s.id === selectedId, handleShapePointerDown))}
            {draft && renderVectorShape(draft)}
            {draft && mirrorSymmetry && renderVectorShape(mirrorShape(draft))}
          
              {selectedId && (() => {
                const sel = shapes.find((item) => item.id === selectedId);
                if (!sel) return null;
                const hx = sel.x !== undefined && sel.w !== undefined ? sel.x + sel.w : sel.x2 ?? (sel.x ?? 220) + 120;
                const hy = sel.y !== undefined && sel.h !== undefined ? sel.y + sel.h : sel.y2 ?? (sel.y ?? 180) + 80;
                return (
                  <g
                    data-resize-handle="se"
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      setTransformAction({
                        mode: "resize",
                        id: sel.id,
                        startX: e.clientX,
                        startY: e.clientY,
                        orig: { ...sel },
                      });
                    }}
                    style={{ cursor: "nwse-resize" }}
                  >
                    <rect
                      x={hx - 6}
                      y={hy - 6}
                      width={12}
                      height={12}
                      rx={2}
                      fill="#f59e0b"
                      stroke="#0f172a"
                      strokeWidth={1.8}
                    />
                  </g>
                );
              })()}
            </svg>
        </div>

        <div className="bg-[#161920] border border-[#2a2f3a] rounded p-3 text-xs space-y-2">
          <div className="font-semibold text-[#cbd5e1]">Layers ({shapes.length})</div>
          {shapes.map((sh) => (
            <button
              key={sh.id}
              type="button"
              onClick={() => setSelectedId(sh.id)}
              className={`w-full text-left px-2 py-1 rounded truncate ${
                selectedId === sh.id ? "bg-amber-500/20 text-amber-300" : "bg-[#1e232d] text-[#cbd5e1]"
              }`}
            >
              {sh.name || sh.type}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}





