"use client";

import React from "react";
import { GarmentShape } from "./sketchTypes";

interface AlgoSketchAnchorOverlayProps {
  directEditShapes: GarmentShape[];
  selectedAnchorId: string | null;
  onAnchorPointerDown: (
    e: React.PointerEvent,
    shapeId: string,
    anchorId: string,
    anchorPart: "point" | "handleIn" | "handleOut"
  ) => void;
}

export default function AlgoSketchAnchorOverlay({
  directEditShapes,
  selectedAnchorId,
  onAnchorPointerDown,
}: AlgoSketchAnchorOverlayProps) {
  if (directEditShapes.length === 0) return null;

  return (
    <>
      {directEditShapes.map((sh) => {
        const ox = sh.x ?? 0;
        const oy = sh.y ?? 0;
        return (
          <g key={`anchors-${sh.id}`} transform={`translate(${ox}, ${oy})`}>
            {(sh.anchors ?? []).map((node) => {
              const isNodeActive = selectedAnchorId === node.id;
              const isSmooth = Boolean(node.smooth || node.handleIn || node.handleOut);
              return (
                <g key={node.id}>
                  {node.handleIn && (
                    <>
                      <line
                        x1={node.point.x}
                        y1={node.point.y}
                        x2={node.handleIn.x}
                        y2={node.handleIn.y}
                        stroke="#0284c7"
                        strokeWidth={1}
                      />
                      <circle
                        cx={node.handleIn.x}
                        cy={node.handleIn.y}
                        r={3.5}
                        fill="#38bdf8"
                        stroke="#0f172a"
                        strokeWidth={1}
                        onPointerDown={(e) =>
                          onAnchorPointerDown(e, sh.id, node.id, "handleIn")
                        }
                        className="cursor-move"
                      />
                    </>
                  )}
                  {node.handleOut && (
                    <>
                      <line
                        x1={node.point.x}
                        y1={node.point.y}
                        x2={node.handleOut.x}
                        y2={node.handleOut.y}
                        stroke="#0284c7"
                        strokeWidth={1}
                      />
                      <circle
                        cx={node.handleOut.x}
                        cy={node.handleOut.y}
                        r={3.5}
                        fill="#38bdf8"
                        stroke="#0f172a"
                        strokeWidth={1}
                        onPointerDown={(e) =>
                          onAnchorPointerDown(e, sh.id, node.id, "handleOut")
                        }
                        className="cursor-move"
                      />
                    </>
                  )}
                  {isSmooth ? (
                    <circle
                      cx={node.point.x}
                      cy={node.point.y}
                      r={4.5}
                      fill={isNodeActive ? "#f59e0b" : "#ecfeff"}
                      stroke="#0284c7"
                      strokeWidth={1.5}
                      onPointerDown={(e) =>
                        onAnchorPointerDown(e, sh.id, node.id, "point")
                      }
                      className="cursor-move"
                    />
                  ) : (
                    <rect
                      x={node.point.x - 4}
                      y={node.point.y - 4}
                      width={8}
                      height={8}
                      fill={isNodeActive ? "#f59e0b" : "#ffffff"}
                      stroke="#0284c7"
                      strokeWidth={1.5}
                      onPointerDown={(e) =>
                        onAnchorPointerDown(e, sh.id, node.id, "point")
                      }
                      className="cursor-move"
                    />
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
    </>
  );
}