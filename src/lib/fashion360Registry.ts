import { FASHION360_LABELS } from "./fashion360Labels";
// Universal Fashion 360 Control Registry — Open Multi-Tenant Architecture
// Any brand, factory, or buying house can customize labels, presets, and storage paths.

export interface TenantWorkflowPreset {
  id: string;
  organizationName: string;
  currencyCode: string;
  currencySymbol: string;
  minBatchUnits: number;
  conceptToRetailDays: number;
  slowMoverReviewWeeks: number;
  slowMoverMarkdownPct: number;
  reorderStrThresholdPct: number;
  exportBasePath: string;
}

export const UI_LABELS = {
  save: "SAVE",
  reset: "RESET",
  export: "EXPORT",
  approve: "APPROVE",
  inspect: "INSPECT",
  close: "Close",
} as const;

export const TENANT_PRESETS: Record<string, TenantWorkflowPreset> = {
  algowear_agile: {
    id: "algowear_agile",
    organizationName: "Algowear Tex (Agile Micro-Batch)",
    currencyCode: "INR",
    currencySymbol: "₹",
    minBatchUnits: 50,
    conceptToRetailDays: 30,
    slowMoverReviewWeeks: 3,
    slowMoverMarkdownPct: 10,
    reorderStrThresholdPct: 55,
    exportBasePath: "F:\\AlgowearStudio\\exports",
  },
  open_custom: {
    id: "open_custom",
    organizationName: "Universal Open Brand (Configurable)",
    currencyCode: "USD",
    currencySymbol: "$",
    minBatchUnits: 1,
    conceptToRetailDays: 45,
    slowMoverReviewWeeks: 4,
    slowMoverMarkdownPct: 15,
    reorderStrThresholdPct: 60,
    exportBasePath: "F:\\AlgowearStudio\\exports",
  },
  enterprise_export: {
    id: "enterprise_export",
    organizationName: "Volume Export / Private Label",
    currencyCode: "USD",
    currencySymbol: "$",
    minBatchUnits: 1000,
    conceptToRetailDays: 75,
    slowMoverReviewWeeks: 6,
    slowMoverMarkdownPct: 20,
    reorderStrThresholdPct: 65,
    exportBasePath: "F:\\AlgowearStudio\\exports",
  },
};

export const OPS_DEPARTMENTS = [
  FASHION360_LABELS.SalesRetail,
  FASHION360_LABELS.Design,
  FASHION360_LABELS.Product,
  FASHION360_LABELS.Sourcing,
  FASHION360_LABELS.VendorManagement,
  FASHION360_LABELS.Quality,
  FASHION360_LABELS.Warehouse,
  FASHION360_LABELS.PhygitalStore,
  FASHION360_LABELS.CxoProfit,
  FASHION360_LABELS.FinanceHrd,
  FASHION360_LABELS.Communication,
] as const;

export const STUDIO_MODULES = [
  { id: "AlgoSketch", label: `${FASHION360_LABELS.AlgoKora} — Vector & Flat CAD`, domain: "CAD & Pattern" },
  { id: "AlgoSwatch", label: "AlgoSwatch — Colorways & Lab-Dip Tone", domain: "Color & Lab-Dip" },
  { id: "AlgoLine", label: "AlgoLine — Linesheets & Capsule Decks", domain: "Linesheets" },
  { id: "AlgoDrape", label: "AlgoDrape — 3D Cloth & Material Sim", domain: "3D & Material" },
  { id: "AlgoReel", label: "AlgoReel — Catalog Reels & Motion", domain: "Video & Reels" },
  { id: "AlgoSpec", label: "AlgoSpec — Tech-Pack QA & E-Stamp", domain: "Specs & E-Sign" },
  { id: "ToffeeAI", label: "Toffee AI — Generative Design Co-Pilot", domain: "AI Co-Pilot" },
  { id: "AlgoHub", label: "AlgoHub — STR Telemetry & Vendor Sync", domain: "Orchestration" },
] as const;



