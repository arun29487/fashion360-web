"use client";

import React from "react";

export interface SliceRegion {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface AlgoSketchSliceOverlayProps {
  slices: SliceRegion[];
  selectedSliceId: string | null;
  onSlicePointerDown: (e: React.PointerEvent, sl: SliceRegion) => void;
}

export default function AlgoSketchSliceOverlay({
  slices,
  selectedSliceId,
  onSlicePointerDown,
}: AlgoSketchSliceOverlayProps) {
  if (slices.length === 0) return null;

  return (
    <>
      {slices.map((sl) => {
        const isSlSelected = selectedSliceId === sl.id;
        return (
          <g
            key={sl.id}
            onPointerDown={(e) => onSlicePointerDown(e, sl)}
            className="cursor-move"
          >
            <rect
              x={sl.x}
              y={sl.y}
              width={sl.w}
              height={sl.h}
              fill={
                isSlSelected
                  ? "rgba(168, 85, 247, 0.14)"
                  : "rgba(168, 85, 247, 0.05)"
              }
              stroke="#a855f7"
              strokeWidth={isSlSelected ? 1.8 : 1.2}
              strokeDasharray="5 3"
            />
            <text
              x={sl.x + 5}
              y={sl.y + 13}
              fill="#a855f7"
              fontSize={10}
              fontWeight={700}
            >
              {sl.label}
            </text>
          </g>
        );
      })}
    </>
  );
}