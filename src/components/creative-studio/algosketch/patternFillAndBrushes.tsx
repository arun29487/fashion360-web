"use client";

import React from "react";
import { StitchPreset } from "./sketchTypes";

export type FabricPatternKind =
  | "NONE"
  | "STRIPES_H"
  | "STRIPES_V"
  | "PLAID_CHECK"
  | "RIB_1X1"
  | "RIB_2X2"
  | "HEATHER";

export function inferFabricPatternKind(
  swatchId?: string,
  name?: string
): FabricPatternKind {
  const token = `${swatchId ?? ""} ${name ?? ""}`.toLowerCase();
  if (token.includes("plaid") || token.includes("check")) return "PLAID_CHECK";
  if (token.includes("rib") && token.includes("2x2")) return "RIB_2X2";
  if (token.includes("rib")) return "RIB_1X1";
  if (token.includes("stripe") && token.includes("vert")) return "STRIPES_V";
  if (token.includes("stripe")) return "STRIPES_H";
  if (token.includes("heather") || token.includes("melange")) return "HEATHER";
  return "NONE";
}

export function getFabricPatternId(
  kind: FabricPatternKind,
  baseHex: string
): string | null {
  if (kind === "NONE") return null;
  const cleanHex = baseHex.replace(/[^a-zA-Z0-9]/g, "") || "base";
  return `fg-pat-${kind.toLowerCase()}-${cleanHex}`;
}

export function FabricPatternDefs({
  baseHex,
  kind,
}: {
  baseHex: string;
  kind: FabricPatternKind;
}) {
  const patId = getFabricPatternId(kind, baseHex);
  if (!patId || kind === "NONE") return null;

  const accentHex = "#0f172a";
  const lightAccent = "#f8fafc";

  if (kind === "STRIPES_H") {
    return (
      <defs>
        <pattern
          id={patId}
          width="12"
          height="12"
          patternUnits="userSpaceOnUse"
        >
          <rect width="12" height="12" fill={baseHex} />
          <rect y="0" width="12" height="4" fill={accentHex} opacity="0.28" />
        </pattern>
      </defs>
    );
  }

  if (kind === "STRIPES_V") {
    return (
      <defs>
        <pattern
          id={patId}
          width="12"
          height="12"
          patternUnits="userSpaceOnUse"
        >
          <rect width="12" height="12" fill={baseHex} />
          <rect x="0" width="4" height="12" fill={accentHex} opacity="0.28" />
        </pattern>
      </defs>
    );
  }

  if (kind === "PLAID_CHECK") {
    return (
      <defs>
        <pattern
          id={patId}
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <rect width="16" height="16" fill={baseHex} />
          <rect x="0" width="5" height="16" fill={accentHex} opacity="0.22" />
          <rect y="0" width="16" height="5" fill={lightAccent} opacity="0.32" />
        </pattern>
      </defs>
    );
  }

  if (kind === "RIB_2X2") {
    return (
      <defs>
        <pattern
          id={patId}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
        >
          <rect width="8" height="8" fill={baseHex} />
          <line
            x1="2"
            y1="0"
            x2="2"
            y2="8"
            stroke={accentHex}
            strokeWidth="1.2"
            opacity="0.3"
          />
          <line
            x1="6"
            y1="0"
            x2="6"
            y2="8"
            stroke={lightAccent}
            strokeWidth="1.2"
            opacity="0.35"
          />
        </pattern>
      </defs>
    );
  }

  if (kind === "RIB_1X1") {
    return (
      <defs>
        <pattern
          id={patId}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
        >
          <rect width="6" height="6" fill={baseHex} />
          <line
            x1="3"
            y1="0"
            x2="3"
            y2="6"
            stroke={accentHex}
            strokeWidth="1"
            opacity="0.28"
          />
        </pattern>
      </defs>
    );
  }

  return (
    <defs>
      <pattern
        id={patId}
        width="10"
        height="10"
        patternUnits="userSpaceOnUse"
      >
        <rect width="10" height="10" fill={baseHex} />
        <circle cx="2" cy="3" r="0.9" fill={accentHex} opacity="0.25" />
        <circle cx="7" cy="7" r="0.9" fill={lightAccent} opacity="0.4" />
      </pattern>
    </defs>
  );
}

export function resolveStitchBrushDash(
  preset?: StitchPreset,
  explicitDash?: string
): string | undefined {
  if (explicitDash) return explicitDash;
  if (!preset) return undefined;
  switch (preset) {
    case "SINGLE_NEEDLE":
      return "5 3";
    case "TWIN_NEEDLE":
      return "3 2";
    case "CHAINSTITCH":
      return "7 2 2 2";
    case "ZIG_ZAG":
      return "2 2";
    case "SOLID_SEAM":
    default:
      return undefined;
  }
}
