"use client";

import React from "react";
import {
  buildArcPathD,
  buildPolygonPoints,
  buildStarPoints,
  buildSvgPathD,
} from "./canvasGeometry";
import {
  FabricPatternDefs,
  FabricPatternKind,
  getFabricPatternId,
  resolveStitchBrushDash,
} from "./patternFillAndBrushes";
import { GarmentShape } from "./sketchTypes";
import {
  buildTextCurvePathD,
  TextCurvePreset,
} from "./typographyPathOps";

export interface NodeRenderStyleOptions {
  patternKind?: FabricPatternKind;
  patternBaseHex?: string;
  textCurvePreset?: TextCurvePreset;
  letterSpacingPx?: number;
}

export function renderGarmentNode(
  sh: GarmentShape,
  isSelected: boolean,
  isIsolatedTarget: boolean,
  isDimmedByIsolation: boolean,
  saCm: number | undefined,
  onDown: (e: React.PointerEvent, s: GarmentShape) => void,
  onDoubleClick: (e: React.MouseEvent, s: GarmentShape) => void,
  styleOpts?: NodeRenderStyleOptions
) {
  if (!sh.visible) return null;
  const stroke = isSelected
    ? "#f59e0b"
    : isIsolatedTarget
    ? "#10b981"
    : sh.stroke;
  const strokeWidth =
    isSelected || isIsolatedTarget ? sh.strokeWidth + 1 : sh.strokeWidth;
  const dashArray = resolveStitchBrushDash(sh.stitchPreset, sh.dashArray);
  const patternKind = styleOpts?.patternKind ?? "NONE";
  const patternBaseHex = styleOpts?.patternBaseHex ?? sh.fill;
  const patId =
    sh.fill && sh.fill !== "none" && sh.fill !== "transparent"
      ? getFabricPatternId(patternKind, patternBaseHex)
      : null;
  const resolvedFill = patId ? `url(#${patId})` : sh.fill;

  const x = sh.x ?? 120;
  const y = sh.y ?? 100;
  const w = sh.w ?? 160;
  const h = sh.h ?? 120;
  const effectiveOpacity = isDimmedByIsolation ? sh.opacity * 0.25 : sh.opacity;
  const saOffsetPx =
    typeof saCm === "number" && saCm > 0 ? Math.round(saCm * 8) : 0;
  const rotDeg = sh.rotationDeg ?? 0;
  const rotCx = x + w / 2;
  const rotCy = y + h / 2;
  const rotAttr = rotDeg ? `rotate(${rotDeg} ${rotCx} ${rotCy})` : undefined;

  if (sh.kind === "path" && sh.anchors && sh.anchors.length > 1) {
    const d = buildSvgPathD(sh.anchors, sh.closed !== false);
    const dx = sh.x ?? 0;
    const dy = sh.y ?? 0;
    const tr = [
      dx !== 0 || dy !== 0 ? `translate(${dx}, ${dy})` : "",
      rotAttr ?? "",
    ]
      .filter(Boolean)
      .join(" ");
    return (
      <g key={sh.id}>
        {patId && <FabricPatternDefs baseHex={patternBaseHex} kind={patternKind} />}
        <path
          d={d}
          transform={tr || undefined}
          fill={resolvedFill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={dashArray}
          strokeLinejoin="round"
          strokeLinecap="round"
          opacity={effectiveOpacity}
          onPointerDown={(e) => onDown(e, sh)}
          onDoubleClick={(e) => onDoubleClick(e, sh)}
          className="cursor-pointer"
        />
      </g>
    );
  }

  if (sh.kind === "polygon") {
    return (
      <g key={sh.id}>
        {patId && <FabricPatternDefs baseHex={patternBaseHex} kind={patternKind} />}
        <polygon
          transform={rotAttr}
          points={buildPolygonPoints(x, y, w, h, sh.sides ?? 6)}
          fill={resolvedFill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={dashArray}
          strokeLinejoin="round"
          opacity={effectiveOpacity}
          onPointerDown={(e) => onDown(e, sh)}
          onDoubleClick={(e) => onDoubleClick(e, sh)}
          className="cursor-pointer"
        />
      </g>
    );
  }

  if (sh.kind === "star") {
    return (
      <g key={sh.id}>
        {patId && <FabricPatternDefs baseHex={patternBaseHex} kind={patternKind} />}
        <polygon
          transform={rotAttr}
          points={buildStarPoints(
            x,
            y,
            w,
            h,
            sh.sides ?? 5,
            sh.starInnerRatio ?? 0.45
          )}
          fill={resolvedFill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={dashArray}
          strokeLinejoin="round"
          opacity={effectiveOpacity}
          onPointerDown={(e) => onDown(e, sh)}
          onDoubleClick={(e) => onDoubleClick(e, sh)}
          className="cursor-pointer"
        />
      </g>
    );
  }

  if (sh.kind === "arc") {
    return (
      <path
        key={sh.id}
        transform={rotAttr}
        d={buildArcPathD(
          x,
          y,
          w,
          h,
          sh.startAngleDeg ?? 0,
          sh.endAngleDeg ?? 180
        )}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={dashArray}
        strokeLinecap="round"
        opacity={effectiveOpacity}
        onPointerDown={(e) => onDown(e, sh)}
        onDoubleClick={(e) => onDoubleClick(e, sh)}
        className="cursor-pointer"
      />
    );
  }

  if (sh.kind === "ellipse") {
    const cx = x + w / 2;
    const cy = y + h / 2;
    const rx = Math.max(6, Math.abs(w / 2));
    const ry = Math.max(6, Math.abs(h / 2));
    const badgeColor = sh.fill === "#1e293b" ? "#ffffff" : "#0f172a";
    return (
      <g
        key={sh.id}
        transform={rotDeg ? `rotate(${rotDeg} ${cx} ${cy})` : undefined}
      >
        {patId && <FabricPatternDefs baseHex={patternBaseHex} kind={patternKind} />}
        <ellipse
          cx={cx}
          cy={cy}
          rx={rx}
          ry={ry}
          fill={resolvedFill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={dashArray}
          opacity={effectiveOpacity}
          onPointerDown={(e) => onDown(e, sh)}
          onDoubleClick={(e) => onDoubleClick(e, sh)}
          className="cursor-pointer"
        />
        {sh.text && (
          <text
            x={cx}
            y={cy + 3}
            fill={badgeColor}
            fontSize={9}
            fontWeight={700}
            textAnchor="middle"
            pointerEvents="none"
          >
            {sh.text}
          </text>
        )}
        {saOffsetPx > 0 && (
          <ellipse
            cx={cx}
            cy={cy}
            rx={rx + saOffsetPx}
            ry={ry + saOffsetPx}
            fill="none"
            stroke="#059669"
            strokeWidth={1}
            strokeDasharray="4 3"
            pointerEvents="none"
          />
        )}
      </g>
    );
  }

  if (sh.kind === "grainline") {
    const x2 = x + w;
    const y2 = y + h;
    return (
      <g
        key={sh.id}
        transform={rotAttr}
        opacity={effectiveOpacity}
        onPointerDown={(e) => onDown(e, sh)}
        onDoubleClick={(e) => onDoubleClick(e, sh)}
        className="cursor-pointer"
      >
        <line
          x1={x}
          y1={y}
          x2={x2}
          y2={y2}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
        <polyline
          points={`${x - 4},${y + 6} ${x},${y} ${x + 4},${y + 6}`}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
        <polyline
          points={`${x2 - 4},${y2 - 6} ${x2},${y2} ${x2 + 4},${y2 - 6}`}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      </g>
    );
  }

  if (sh.kind === "notch") {
    const nw = Math.max(10, Math.abs(w));
    const nh = Math.max(10, Math.abs(h));
    return (
      <polyline
        key={sh.id}
        transform={rotAttr}
        points={`${x},${y} ${x + nw / 2},${y + nh} ${x + nw},${y}`}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        opacity={effectiveOpacity}
        onPointerDown={(e) => onDown(e, sh)}
        onDoubleClick={(e) => onDoubleClick(e, sh)}
        className="cursor-pointer"
      />
    );
  }

  if (sh.kind === "line" || sh.kind === "stitch") {
    return (
      <g
        key={sh.id}
        transform={rotAttr}
        onPointerDown={(e) => onDown(e, sh)}
        onDoubleClick={(e) => onDoubleClick(e, sh)}
        opacity={effectiveOpacity}
        className="cursor-pointer"
      >
        <line
          x1={x}
          y1={y}
          x2={x + w}
          y2={y + h}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={
            dashArray ?? (sh.kind === "stitch" ? "4 3" : undefined)
          }
        />
        {sh.text && (
          <text
            x={x + w / 2}
            y={y + h / 2 - 5}
            fill={stroke}
            fontSize={9}
            fontWeight={700}
            textAnchor="middle"
          >
            {sh.text}
          </text>
        )}
      </g>
    );
  }

  if (sh.kind === "dimension_pom") {
    const span = Math.max(40, Math.abs(w));
    const label = `${sh.pomCode || "POM"}: ${sh.measurementCm ?? 0} cm`;
    return (
      <g
        key={sh.id}
        transform={rotAttr}
        onPointerDown={(e) => onDown(e, sh)}
        onDoubleClick={(e) => onDoubleClick(e, sh)}
        opacity={effectiveOpacity}
        className="cursor-pointer"
      >
        <line
          x1={x}
          y1={y}
          x2={x + span}
          y2={y}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
        <line
          x1={x}
          y1={y - 5}
          x2={x}
          y2={y + 5}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
        <line
          x1={x + span}
          y1={y - 5}
          x2={x + span}
          y2={y + 5}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
        <text
          x={x + span / 2}
          y={y - 6}
          textAnchor="middle"
          fill={stroke}
          fontSize={sh.fontSize ?? 11}
          fontWeight={600}
        >
          {label}
        </text>
      </g>
    );
  }

  if (sh.kind === "text") {
    const curvePreset = styleOpts?.textCurvePreset ?? "NONE";
    const letterSpacing = styleOpts?.letterSpacingPx ?? 0.5;
    const textContent = sh.text || sh.name;
    const curvePathId = `tp-${sh.id}`;

    if (curvePreset !== "NONE") {
      const curveD = buildTextCurvePathD(
        x,
        y,
        Math.max(140, Math.abs(w)),
        curvePreset,
        28
      );
      return (
        <g
          key={sh.id}
          transform={rotAttr}
          onPointerDown={(e) => onDown(e, sh)}
          onDoubleClick={(e) => onDoubleClick(e, sh)}
          className="cursor-pointer"
        >
          <defs>
            <path id={curvePathId} d={curveD} />
          </defs>
          <path
            d={curveD}
            fill="none"
            stroke="#0ea5e9"
            strokeWidth={0.75}
            strokeDasharray="3 3"
            opacity={isSelected ? 0.7 : 0}
          />
          <text
            fill={stroke}
            fontSize={sh.fontSize ?? 13}
            fontWeight={700}
            letterSpacing={letterSpacing}
            opacity={effectiveOpacity}
          >
            <textPath href={`#${curvePathId}`} startOffset="50%" textAnchor="middle">
              {textContent}
            </textPath>
          </text>
        </g>
      );
    }

    return (
      <g
        key={sh.id}
        transform={`translate(${x}, ${y})${rotAttr ? ` ${rotAttr}` : ""}`}
        onPointerDown={(e) => onDown(e, sh)}
        onDoubleClick={(e) => onDoubleClick(e, sh)}
        className="cursor-pointer"
      >
        <text
          fill={stroke}
          fontSize={sh.fontSize ?? 12}
          fontWeight={600}
          letterSpacing={letterSpacing}
          opacity={effectiveOpacity}
        >
          {textContent}
        </text>
      </g>
    );
  }

  const rx =
    sh.cornerStyle === "CHAMFER"
      ? 0
      : Math.min(sh.cornerRadius ?? 0, Math.abs(w) / 2, Math.abs(h) / 2);
  const bx = Math.min(x, x + w);
  const by = Math.min(y, y + h);
  const bw = Math.max(6, Math.abs(w));
  const bh = Math.max(6, Math.abs(h));
  const isDarkFill =
    typeof sh.fill === "string" &&
    (sh.fill.toLowerCase() === "#1e293b" ||
      sh.fill.toLowerCase() === "#0f172a" ||
      sh.fill.toLowerCase() === "#1e3a8a");
  const rectTextFill = isDarkFill ? "#f8fafc" : "#0f172a";

  return (
    <g
      key={sh.id}
      transform={
        rotDeg
          ? `rotate(${rotDeg} ${bx + bw / 2} ${by + bh / 2})`
          : undefined
      }
    >
      {patId && <FabricPatternDefs baseHex={patternBaseHex} kind={patternKind} />}
      <rect
        x={bx}
        y={by}
        width={bw}
        height={bh}
        rx={rx}
        ry={rx}
        fill={resolvedFill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={dashArray}
        opacity={effectiveOpacity}
        onPointerDown={(e) => onDown(e, sh)}
        onDoubleClick={(e) => onDoubleClick(e, sh)}
        className="cursor-pointer"
      />
      {sh.text && (
        <text
          x={bx + bw / 2}
          y={by + bh / 2 + 3}
          fill={rectTextFill}
          fontSize={9}
          fontWeight={700}
          textAnchor="middle"
          pointerEvents="none"
        >
          {sh.text}
        </text>
      )}
      {saOffsetPx > 0 && (
        <g pointerEvents="none">
          <rect
            x={bx - saOffsetPx}
            y={by - saOffsetPx}
            width={bw + saOffsetPx * 2}
            height={bh + saOffsetPx * 2}
            rx={rx + saOffsetPx}
            ry={rx + saOffsetPx}
            fill="none"
            stroke="#059669"
            strokeWidth={1}
            strokeDasharray="4 3"
          />
          <text
            x={bx - saOffsetPx + 4}
            y={by - saOffsetPx - 3}
            fill="#059669"
            fontSize={9}
            fontWeight={700}
          >
            SA {saCm}cm
          </text>
        </g>
      )}
    </g>
  );
}