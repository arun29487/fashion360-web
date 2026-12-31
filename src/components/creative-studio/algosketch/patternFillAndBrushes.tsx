"use client";

import React from "react";
import { StitchPreset } from "./sketchTypes";

export type MotifFamilyId =
  | "FLORAL_BOTANICAL"
  | "GEO_STRIPE_CHECK"
  | "ANIMAL_CAMO"
  | "HERITAGE_RESIST"
  | "ABSTRACT_NOVELTY";

export type RepeatLayoutMode = "GRID" | "BRICK" | "HALF_DROP";

export type PrintFinishId =
  | "NONE"
  | "PIGMENT_REACTIVE"
  | "PLASTISOL_HD"
  | "PUFF_SUEDE_3D"
  | "DISCHARGE_DEVORE"
  | "FOIL_METALLIC"
  | "GLITTER_FLOCK";

export type FabricPatternKind =
  | "NONE"
  | "CUSTOM_IMAGE_AOP"
  | "STRIPES_H"
  | "STRIPES_V"
  | "PLAID_CHECK"
  | "RIB_1X1"
  | "RIB_2X2"
  | "HEATHER"
  | "DITSY_FLORAL"
  | "TROPICAL_BOTANICAL"
  | "CHINTZ_LIBERTY"
  | "HOUNDSTOOTH_TARTAN"
  | "POLKA_OGEE"
  | "BIG_CAT_SPOT"
  | "CAMO_WOODLAND"
  | "PAISLEY_AJRAKH"
  | "IKAT_BANDHANI"
  | "ABSTRACT_CONVERSATIONAL";

export interface PrintRepeatConfig {
  family: MotifFamilyId;
  patternKind: FabricPatternKind;
  finish: PrintFinishId;
  repeatMode: RepeatLayoutMode;
  tileSizePx: number;
  rotationDeg: number;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  halftoneLpi: number;
  trapMm: number;
  showRegMarks: boolean;
  customImageUrl?: string;
  customLabel?: string;
}

export const DEFAULT_PRINT_REPEAT_CONFIG: PrintRepeatConfig = {
  family: "FLORAL_BOTANICAL",
  patternKind: "DITSY_FLORAL",
  finish: "PIGMENT_REACTIVE",
  repeatMode: "HALF_DROP",
  tileSizePx: 36,
  rotationDeg: 0,
  primaryHex: "#1f3b2c",
  secondaryHex: "#e6dfd3",
  accentHex: "#c85a32",
  halftoneLpi: 55,
  trapMm: 0.25,
  showRegMarks: true,
};

export interface ColorwayVariant {
  id: "A" | "B" | "C";
  label: string;
  groundHex: string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
}


export const MOTIFS_BY_FAMILY: Record<
  MotifFamilyId,
  Array<{ value: FabricPatternKind; label: string }>
> = {
  FLORAL_BOTANICAL: [
    { value: "DITSY_FLORAL", label: "Ditsy Floral (Micro Repeat)" },
    { value: "TROPICAL_BOTANICAL", label: "Tropical Leaf & Botanical" },
    { value: "CHINTZ_LIBERTY", label: "Chintz / Liberty Medallion" },
  ],
  GEO_STRIPE_CHECK: [
    { value: "PLAID_CHECK", label: "Woven Check & Plaid" },
    { value: "HOUNDSTOOTH_TARTAN", label: "Houndstooth / Tartan" },
    { value: "STRIPES_H", label: "Horizontal Yarn / Print Stripe" },
    { value: "STRIPES_V", label: "Vertical Yarn / Print Stripe" },
    { value: "POLKA_OGEE", label: "Polka / Lattice Ogee" },
  ],
  ANIMAL_CAMO: [
    { value: "BIG_CAT_SPOT", label: "Big Cat / Leopard Rosette" },
    { value: "CAMO_WOODLAND", label: "Woodland Camo Patch" },
  ],
  HERITAGE_RESIST: [
    { value: "PAISLEY_AJRAKH", label: "Paisley / Ajrakh Block" },
    { value: "IKAT_BANDHANI", label: "Ikat / Bandhani Tie-Resist" },
  ],
  ABSTRACT_NOVELTY: [
    { value: "ABSTRACT_CONVERSATIONAL", label: "Abstract / Conversational" },
  ],
};

export function inferFamilyForPatternKind(kind: FabricPatternKind): MotifFamilyId {
  for (const [fam, list] of Object.entries(MOTIFS_BY_FAMILY) as Array<
    [MotifFamilyId, Array<{ value: FabricPatternKind; label: string }>]
  >) {
    if (list.some((item) => item.value === kind)) return fam;
  }
  return "ABSTRACT_NOVELTY";
}

export function buildColorwayMatrix(baseHex: string): ColorwayVariant[] {
  return [
    {
      id: "A",
      label: "Colorway A (Core Ground)",
      groundHex: "#f8fafc",
      primaryHex: baseHex || "#1f3b2c",
      secondaryHex: "#cbd5e1",
      accentHex: "#b45309",
    },
    {
      id: "B",
      label: "Colorway B (Deep Dyed)",
      groundHex: "#1e293b",
      primaryHex: "#e2e8f0",
      secondaryHex: baseHex || "#38bdf8",
      accentHex: "#f59e0b",
    },
    {
      id: "C",
      label: "Colorway C (Earth / Pigment)",
      groundHex: "#efe8dc",
      primaryHex: "#292524",
      secondaryHex: "#9a3412",
      accentHex: baseHex || "#3f6212",
    },
  ];
}

export function inferFabricPatternKind(
  swatchId?: string,
  name?: string
): FabricPatternKind {
  const token = `${swatchId ?? ""} ${name ?? ""}`.toLowerCase().replaceAll("-", "_");
  if (token.includes("custom_image_aop") || token.includes("custom_print")) return "CUSTOM_IMAGE_AOP";
  if (token.includes("tropical_botanical")) return "TROPICAL_BOTANICAL";
  if (token.includes("chintz_liberty")) return "CHINTZ_LIBERTY";
  if (token.includes("ditsy_floral") || token.includes("floral") || token.includes("botanical")) return "DITSY_FLORAL";
  if (token.includes("houndstooth_tartan") || token.includes("houndstooth") || token.includes("tartan")) return "HOUNDSTOOTH_TARTAN";
  if (token.includes("polka_ogee") || token.includes("polka") || token.includes("ogee")) return "POLKA_OGEE";
  if (token.includes("big_cat_spot") || token.includes("cat") || token.includes("leopard")) return "BIG_CAT_SPOT";
  if (token.includes("camo_woodland") || token.includes("camo")) return "CAMO_WOODLAND";
  if (token.includes("paisley_ajrakh") || token.includes("paisley") || token.includes("ajrakh")) return "PAISLEY_AJRAKH";
  if (token.includes("ikat_bandhani") || token.includes("ikat") || token.includes("bandhani")) return "IKAT_BANDHANI";
  if (token.includes("abstract_conversational") || token.includes("abstract") || token.includes("novelty")) return "ABSTRACT_CONVERSATIONAL";
  if (token.includes("plaid_check") || token.includes("plaid") || token.includes("check")) return "PLAID_CHECK";
  if (token.includes("rib_2x2") || (token.includes("rib") && token.includes("2x2"))) return "RIB_2X2";
  if (token.includes("rib")) return "RIB_1X1";
  if (token.includes("stripes_v") || (token.includes("stripe") && token.includes("vert"))) return "STRIPES_V";
  if (token.includes("stripes_h") || token.includes("stripe")) return "STRIPES_H";
  if (token.includes("heather") || token.includes("melange")) return "HEATHER";
  if (token.startsWith("aop_")) return "DITSY_FLORAL";
  return "NONE";
}

export function getFabricPatternId(
  kind: FabricPatternKind,
  baseHex: string,
  suffix = ""
): string | null {
  if (kind === "NONE") return null;
  const cleanHex = baseHex.replace(/[^a-zA-Z0-9]/g, "") || "base";
  const cleanSuffix = suffix ? `-${suffix.replace(/[^a-zA-Z0-9]/g, "")}` : "";
  return `fg-pat-${kind.toLowerCase()}-${cleanHex}`;
}

export function FabricPatternDefs({
  baseHex,
  kind,
  repeatConfig,
  customId,
}: {
  baseHex: string;
  kind: FabricPatternKind;
  repeatConfig?: PrintRepeatConfig;
  customId?: string;
}) {
  const effectiveKind = repeatConfig?.patternKind ?? kind;
  const primary = repeatConfig?.primaryHex ?? baseHex;
  const secondary = repeatConfig?.secondaryHex ?? "#f8fafc";
  const accent = repeatConfig?.accentHex ?? "#0f172a";
  const tile = Math.max(12, repeatConfig?.tileSizePx ?? 36);
  const rot = repeatConfig?.rotationDeg ?? 0;
  const mode = repeatConfig?.repeatMode ?? "GRID";

  const patId = customId ?? getFabricPatternId(effectiveKind, primary);
  if (!patId || effectiveKind === "NONE") return null;

  const transformAttr =
    rot !== 0 ? `rotate(${rot} ${tile / 2} ${tile / 2})` : undefined;
  const half = tile / 2;

  return (
    <defs>
      <pattern
        id={patId}
        width={tile}
        height={tile}
        patternUnits="userSpaceOnUse"
        patternTransform={transformAttr}
      >
        <rect width={tile} height={tile} fill={primary} />

        {effectiveKind === "CUSTOM_IMAGE_AOP" && repeatConfig?.customImageUrl && (
          <image
            href={repeatConfig.customImageUrl}
            x="0"
            y="0"
            width={tile}
            height={tile}
            preserveAspectRatio="xMidYMid slice"
          />
        )}

                {effectiveKind === "STRIPES_H" && (
          <>
            <rect y="0" width={tile} height={tile * 0.32} fill={accent} opacity="0.85" />
            <rect y={tile * 0.52} width={tile} height={tile * 0.14} fill={secondary} opacity="0.75" />
          </>
        )}

        {effectiveKind === "STRIPES_V" && (
          <>
            <rect x="0" width={tile * 0.32} height={tile} fill={accent} opacity="0.85" />
            <rect x={tile * 0.52} width={tile * 0.14} height={tile} fill={secondary} opacity="0.75" />
          </>
        )}

        {effectiveKind === "PLAID_CHECK" && (
          <>
            <rect x="0" width={tile * 0.35} height={tile} fill={accent} opacity="0.55" />
            <rect y="0" width={tile} height={tile * 0.35} fill={secondary} opacity="0.55" />
            <rect x={tile * 0.35} y={tile * 0.35} width={tile * 0.3} height={tile * 0.3} fill={accent} opacity="0.75" />
          </>
        )}

        {effectiveKind === "HOUNDSTOOTH_TARTAN" && (
          <>
            <polygon
              points={`${tile * 0.1},${tile * 0.1} ${tile * 0.5},${tile * 0.1} ${tile * 0.5},${tile * 0.5} ${tile * 0.9},${tile * 0.5} ${tile * 0.9},${tile * 0.9} ${tile * 0.5},${tile * 0.9} ${tile * 0.5},${tile * 0.5} ${tile * 0.1},${tile * 0.5}`}
              fill={accent}
              opacity="0.8"
            />
            <circle cx={tile * 0.3} cy={tile * 0.3} r={Math.max(2, tile * 0.08)} fill={secondary} />
          </>
        )}

        {effectiveKind === "RIB_2X2" && (
          <>
            <line x1={tile * 0.25} y1="0" x2={tile * 0.25} y2={tile} stroke={accent} strokeWidth="2.2" />
            <line x1={tile * 0.75} y1="0" x2={tile * 0.75} y2={tile} stroke={secondary} strokeWidth="2.2" />
          </>
        )}

        {effectiveKind === "RIB_1X1" && (
          <line x1={half} y1="0" x2={half} y2={tile} stroke={secondary} strokeWidth="2" />
        )}

        {effectiveKind === "HEATHER" && (
          <>
            <circle cx={tile * 0.25} cy={tile * 0.28} r={Math.max(2, tile * 0.08)} fill={accent} />
            <circle cx={tile * 0.72} cy={tile * 0.74} r={Math.max(2, tile * 0.08)} fill={secondary} />
          </>
        )}

        {effectiveKind === "DITSY_FLORAL" && (
          <>
            <circle cx={half} cy={tile * 0.22} r={Math.max(3, tile * 0.12)} fill={accent} />
            <circle cx={half} cy={tile * 0.78} r={Math.max(3, tile * 0.12)} fill={accent} />
            <circle cx={tile * 0.22} cy={half} r={Math.max(3, tile * 0.12)} fill={accent} />
            <circle cx={tile * 0.78} cy={half} r={Math.max(3, tile * 0.12)} fill={accent} />
            <circle cx={half} cy={half} r={Math.max(3, tile * 0.14)} fill={secondary} />
          </>
        )}

        {effectiveKind === "TROPICAL_BOTANICAL" && (
          <>
            <ellipse cx={tile * 0.32} cy={tile * 0.45} rx={Math.max(4, tile * 0.22)} ry={Math.max(2.5, tile * 0.1)} transform={`rotate(-32 ${tile * 0.32} ${tile * 0.45})`} fill={accent} />
            <ellipse cx={tile * 0.68} cy={tile * 0.58} rx={Math.max(4, tile * 0.22)} ry={Math.max(2.5, tile * 0.1)} transform={`rotate(28 ${tile * 0.68} ${tile * 0.58})`} fill={secondary} />
            <line x1={tile * 0.15} y1={tile * 0.6} x2={tile * 0.85} y2={tile * 0.35} stroke={secondary} strokeWidth="1.4" />
          </>
        )}

        {effectiveKind === "CHINTZ_LIBERTY" && (
          <>
            <circle cx={half} cy={half} r={Math.max(4, tile * 0.26)} fill="none" stroke={secondary} strokeWidth="1.5" />
            <circle cx={half} cy={half} r={Math.max(2.5, tile * 0.12)} fill={accent} />
            <circle cx={tile * 0.2} cy={tile * 0.2} r={Math.max(2, tile * 0.08)} fill={secondary} />
            <circle cx={tile * 0.8} cy={tile * 0.8} r={Math.max(2, tile * 0.08)} fill={secondary} />
          </>
        )}

        {effectiveKind === "POLKA_OGEE" && (
          <>
            <circle cx={tile * 0.28} cy={tile * 0.3} r={Math.max(3.5, tile * 0.15)} fill={secondary} />
            <circle cx={tile * 0.74} cy={tile * 0.72} r={Math.max(3.5, tile * 0.15)} fill={accent} />
          </>
        )}

        {effectiveKind === "BIG_CAT_SPOT" && (
          <>
            <path
              d={`M ${tile * 0.2} ${tile * 0.35} Q ${tile * 0.35} ${tile * 0.18} ${tile * 0.52} ${tile * 0.34} Q ${tile * 0.48} ${tile * 0.52} ${tile * 0.25} ${tile * 0.48} Z`}
              fill="none"
              stroke={accent}
              strokeWidth="2.2"
            />
            <circle cx={tile * 0.36} cy={tile * 0.35} r={Math.max(1.8, tile * 0.06)} fill={secondary} />
            <ellipse cx={tile * 0.75} cy={tile * 0.72} rx={Math.max(3, tile * 0.14)} ry={Math.max(2, tile * 0.09)} fill={accent} />
          </>
        )}

        {effectiveKind === "CAMO_WOODLAND" && (
          <>
            <polygon
              points={`${tile * 0.12},${tile * 0.22} ${tile * 0.46},${tile * 0.15} ${tile * 0.56},${tile * 0.42} ${tile * 0.32},${tile * 0.58} ${tile * 0.1},${tile * 0.45}`}
              fill={accent}
              opacity="0.82"
            />
            <polygon
              points={`${tile * 0.52},${tile * 0.55} ${tile * 0.88},${tile * 0.5} ${tile * 0.92},${tile * 0.85} ${tile * 0.62},${tile * 0.9}`}
              fill={secondary}
              opacity="0.72"
            />
          </>
        )}

        {effectiveKind === "PAISLEY_AJRAKH" && (
          <>
            <path
              d={`M ${half} ${tile * 0.14} C ${tile * 0.84} ${tile * 0.16} ${tile * 0.84} ${tile * 0.62} ${half} ${tile * 0.84} C ${tile * 0.22} ${tile * 0.84} ${tile * 0.22} ${tile * 0.54} ${tile * 0.45} ${tile * 0.48} C ${tile * 0.58} ${tile * 0.44} ${tile * 0.54} ${tile * 0.28} ${half} ${tile * 0.14} Z`}
              fill="none"
              stroke={secondary}
              strokeWidth="1.8"
            />
            <circle cx={half} cy={tile * 0.64} r={Math.max(2.5, tile * 0.1)} fill={accent} />
          </>
        )}

        {effectiveKind === "IKAT_BANDHANI" && (
          <>
            <line x1={tile * 0.2} y1="0" x2={tile * 0.2} y2={tile} stroke={secondary} strokeWidth="1.5" strokeDasharray="3 2" />
            <line x1={tile * 0.5} y1="0" x2={tile * 0.5} y2={tile} stroke={accent} strokeWidth="2" strokeDasharray="4 2" />
            <line x1={tile * 0.8} y1="0" x2={tile * 0.8} y2={tile} stroke={secondary} strokeWidth="1.5" strokeDasharray="3 2" />
          </>
        )}

        {effectiveKind === "ABSTRACT_CONVERSATIONAL" && (
          <>
            <rect x={tile * 0.18} y={tile * 0.2} width={tile * 0.36} height={tile * 0.36} rx={Math.max(2, tile * 0.08)} fill={accent} opacity="0.85" />
            <line x1={tile * 0.22} y1={tile * 0.78} x2={tile * 0.82} y2={tile * 0.25} stroke={secondary} strokeWidth="2" />
            <circle cx={tile * 0.74} cy={tile * 0.74} r={Math.max(3, tile * 0.13)} fill="none" stroke={secondary} strokeWidth="1.8" />
          </>
        )}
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