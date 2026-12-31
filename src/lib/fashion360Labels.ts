export const FASHION360_LABELS = {
  AlgoSketch: "AlgoSketch",
  AlgoTinta: "AlgoSwatch",
  AlgoFolio: "AlgoLine",
  AlgoSutra: "AlgoDrape",
  AlgoKino: "AlgoReel",
  AlgoVellum: "AlgoSpec",
  ToffeeAI: "Toffee AI",
  AlgoNexus: "AlgoHub",
  SalesRetail: "Sales & Retail",
  Design: "Design",
  Product: "Product",
  Sourcing: "Sourcing & Merchandise",
  Merchandising: "Sourcing & Merchandise",
  VendorManagement: "Vendor Management",
  Quality: "Quality",
  Warehouse: "Warehouse",
  PhygitalStore: "Phygital Store",
  CxoProfit: "CXO Profit & Funnel",
  FinanceHrd: "Finance & HRD",
  HRD: "Finance & HRD",
  Communication: "Communication",
  PostSewingTitle: "Post-Sewing QC, Finishing & Carton Packing",
  PostSewingBadge: "Carton & QC Live",
  WmsScannerTitle: "WMS Barcode Scanner & Rack Heatmap",
  WmsScannerBadge: "WMS Heatmap Live",
  PickToLightTitle: "Warehouse Pick-to-Light & Camera Logs",
  PickToLightBadge: "Pick-to-Light + CCTV",
  FinanceHrTitle: "Finance, HRD & STR Command Center",
  CatalogTitle: "Photoshoot & Omnichannel Catalog",
  CatalogBadge: "Catalog Sync",
  SocialPrTitle: "Brand Elevation, Social Calendar, PR & Creator Seeding",
  SocialPrBadge: "Brand & Creator Sync",
  CxoProfitTitle: "CXO Profit & Funnel Intelligence",
  CxoProfitBadge: "CXO Profit Live",
  LinePlanTitle: "Machine Registry (MCH-*) & 20+ Machine Line Plan",
  LinePlanBadge: "20+ Machine Line Engine",
  Mod04HarvestedTrends: "Module 04 - Harvested Trends",
  Mod05BrandDna: "Module 05 - Brand DNA Profiles",
  Mod06ActiveTechPacks: "Module 06 - Active Tech Packs",
  Mod07SampleGates: "Module 07 - Sample Gates Logged",
  Mod08FabricRolls: "Module 08 - Fabric Rolls Inspected",
  Mod09ReleasedCutLots: "Modules 09-10 - Released Cut LOTs",
  VerifiedTrendsPreviewUnavailable: "Preview unavailable",
  OtbGateTitle: "Brand Onboarding, OTB Cap & Mandatory Cost Gate",
  TotalSeasonOtbCap: "Total Season OTB Cap",
  CommittedOtbSpend: "Committed OTB Spend",
  PoUnlockedStyles: "PO-Unlocked Styles",
  ProductionLotWipTitle: "Production LOT WIP & SAM Efficiency",
  PlannedLotQty: "Planned LOT Qty",
  ActualCutQty: "Actual Cut Qty",
  SewnGoodQty: "Sewn Good Qty",
  PackedReadyQty: "Packed Ready Qty",
  AllTrackedSkus: "All Tracked SKUs",
  WinnersStrLabel: "Winners (>=65% STR)",
  Level1MarkdownLabel: "Level 1 Markdown (15%)",
  Level2LiquidationLabel: "Level 2 Liquidation (35%)",
  MonitoringLabel: "Monitoring",
  PhygitalTagsTitle: "Phygital Store & Per-SKU Electronic MRP Hangtags",
  ActiveElectronicHangtags: "Active Electronic Hangtags",
  StoreFloorUnits: "Store Floor Units",
  HoPushPriceBenchmark: "HO Push Price Benchmark",
  InPlmVaultTitle: "In-PLM Video Conference & Zero-Email #DSN-* / #FG-* Vault",
  IndexedDsnFgThreads: "Indexed #DSN / #FG Threads",
  ApprovedLockedSpecs: "Approved & Locked Specs",
  ExternalEmailDependency: "External Email Dependency",
  ZeroEmailAuditValue: "0% (In-PLM Audit)",
  TeamVideoChatTitle: "Internal SW Network - Team Video Conference & Chat Box",
  TeamVideoRoomsHeading: "1. Team Video Conference Rooms",
  InternalTeamChatHeading: "2. Internal Team Chat Box",
  HybridSeatGpuTitle: "Hybrid Seat + GPU Token Billing",
  BrandTenant: "Brand Tenant",
  FgCode: "FG Code",
  OtbCapCommitted: "OTB Cap / Committed (Rs.)",
  TargetFob: "Target FOB (Rs./pc)",
  ToffeeCoPilotTitle: "Toffee AI Co-Pilot",
  AlgowearTexBrand: "ALGOWEAR TEX",
} as const;

export type Fashion360LabelKey = keyof typeof FASHION360_LABELS;

export function f360Label(rawOrKey: string): string {
  const trimmed = rawOrKey.trim();
  if (trimmed in FASHION360_LABELS) {
    return FASHION360_LABELS[trimmed as Fashion360LabelKey];
  }
  return trimmed
    .replaceAll("AlgoSketch", FASHION360_LABELS.AlgoSketch)
    .replaceAll("AlgoTinta", FASHION360_LABELS.AlgoTinta)
    .replaceAll("AlgoFolio", FASHION360_LABELS.AlgoFolio)
    .replaceAll("AlgoSutra", FASHION360_LABELS.AlgoSutra)
    .replaceAll("AlgoKino", FASHION360_LABELS.AlgoKino)
    .replaceAll("AlgoVellum", FASHION360_LABELS.AlgoVellum)
    .replaceAll("ToffeeAI", FASHION360_LABELS.ToffeeAI)
    .replaceAll("AlgoNexus", FASHION360_LABELS.AlgoNexus);
}