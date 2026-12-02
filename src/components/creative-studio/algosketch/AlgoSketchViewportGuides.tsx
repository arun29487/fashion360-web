"use client";

import React from "react";
import { MeasureReadout } from "./canvasGeometry";

export interface MarqueeBoxRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface AlgoSketchViewportGuidesProps {
  artboardWidth: number;
  artboardHeight: number;
  showGrid: boolean;
  gridStroke: string;
  showPrintTiles: boolean;
  marqueeRect: MarqueeBoxRect | null;
  lassoPointsAttr: string;
  measureLine: MeasureReadout | null;
}

export default function AlgoSketchViewportGuides({
  artboardWidth,
  artboardHeight,
  showGrid,
  gridStroke,
  showPrintTiles,
  marqueeRect,
  lassoPointsAttr,
  measureLine,
}: AlgoSketchViewportGuidesProps) {
  const tileCols = Math.max(1, Math.ceil(artboardWidth / 280));
  const tileRows = Math.max(1, Math.ceil(artboardHeight / 310));
  const tileW = artboardWidth / tileCols;
  const tileH = artboardHeight / tileRows;

  return (
    <>
      {showGrid && (
        <g stroke={gridStroke} strokeWidth={0.75}>
          {Array.from({ length: Math.floor(artboardWidth / 40) }).map(
            (_, i) => {
              const gx = (i + 1) * 40;
              return (
                <line
                  key={`gx-${gx}`}
                  x1={gx}
                  y1={0}
                  x2={gx}
                  y2={artboardHeight}
                />
              );
            }
          )}
          {Array.from({ length: Math.floor(artboardHeight / 40) }).map(
            (_, i) => {
              const gy = (i + 1) * 40;
              return (
                <line
                  key={`gy-${gy}`}
                  x1={0}
                  y1={gy}
                  x2={artboardWidth}
                  y2={gy}
                />
              );
            }
          )}
        </g>
      )}

      {showPrintTiles && (
        <g pointerEvents="none">
          {Array.from({ length: tileCols }).map((_, c) =>
            Array.from({ length: tileRows }).map((__, r) => {
              const tx = c * tileW;
              const ty = r * tileH;
              return (
                <g key={`tile-${c}-${r}`}>
                  <rect
                    x={tx}
                    y={ty}
                    width={tileW}
                    height={tileH}
                    fill="none"
                    stroke="#8b5cf6"
                    strokeWidth={1}
                    strokeDasharray="6 4"
                    opacity={0.75}
                  />
                  <text
                    x={tx + 6}
                    y={ty + 14}
                    fill="#8b5cf6"
                    fontSize={10}
                    fontWeight={600}
                    opacity={0.85}
                  >
                    Sheet {r * tileCols + c + 1}
                  </text>
                </g>
              );
            })
          )}
        </g>
      )}

      {marqueeRect && (
        <rect
          x={marqueeRect.x}
          y={marqueeRect.y}
          width={marqueeRect.w}
          height={marqueeRect.h}
          fill="rgba(245, 158, 11, 0.12)"
          stroke="#f59e0b"
          strokeWidth={1.2}
          strokeDasharray="4 3"
          pointerEvents="none"
        />
      )}

      {lassoPointsAttr && (
        <polyline
          points={lassoPointsAttr}
          fill="rgba(16, 185, 129, 0.1)"
          stroke="#10b981"
          strokeWidth={1.4}
          strokeDasharray="4 2"
          pointerEvents="none"
        />
      )}

      {measureLine && (
        <g pointerEvents="none">
          <line
            x1={measureLine.start.x}
            y1={measureLine.start.y}
            x2={measureLine.end.x}
            y2={measureLine.end.y}
            stroke="#e11d48"
            strokeWidth={1.5}
            strokeDasharray="4 2"
          />
          <circle
            cx={measureLine.start.x}
            cy={measureLine.start.y}
            r={3.5}
            fill="#e11d48"
          />
          <circle
            cx={measureLine.end.x}
            cy={measureLine.end.y}
            r={3.5}
            fill="#e11d48"
          />
          <text
            x={(measureLine.start.x + measureLine.end.x) / 2 + 6}
            y={(measureLine.start.y + measureLine.end.y) / 2 - 6}
            fill="#e11d48"
            fontSize={11}
            fontWeight={700}
          >
            {measureLine.distancePx}px • {measureLine.angleDeg}°
          </text>
        </g>
      )}
    </>
  );
}