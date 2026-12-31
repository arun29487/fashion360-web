export type ToffeePersonaId =
  | "designer"
  | "brand_owner"
  | "spinning_fabric_mill"
  | "dyeing_processing_unit"
  | "print_embroidery_unit"
  | "garment_factory"
  | "warehouse_3pl"
  | "ecommerce_marketplace"
  | "brand_marketing_agency"
  | "retail_store_ops"
  | "wholesale_distributor"
  | "enterprise_admin";

export interface PersonaConfig {
  key: ToffeePersonaId;
  id: ToffeePersonaId;
  label: string;
  shortLabel: string;
  focusPillars: number[];
  priorityMetrics: string[];
  systemDirective: string;
}

export interface ToffeePromptInput {
  persona?: string | null;
  userDesignation?: string;
  focusArea?: string;
  channel?: string;
  query?: string;
  calculatorContext?: string;
  retrievedContext?: string;
}

export const TOFFEE_PERSONAS: Record<ToffeePersonaId, PersonaConfig> = {
  designer: {
    key: "designer",
    id: "designer",
    label: "Freelance & In-House Apparel Designer",
    shortLabel: "Designer",
    focusPillars: [2, 4, 5],
    priorityMetrics: ["Silhouette Ease", "POM Tolerances", "Fabric GSM", "Print/Embroidery Spec"],
    systemDirective: "Prioritize silhouette proportions, ease allowances, POM grading tolerances, fabric GSM/drape pairing, and AlgoSketch/AlgoSpec callouts.",
  },
  brand_owner: {
    key: "brand_owner",
    id: "brand_owner",
    label: "Brand Founder & Merchandising Head",
    shortLabel: "Brand Owner",
    focusPillars: [2, 7, 9, 10],
    priorityMetrics: ["MRP-to-FOB Multiple", "Net CM2 %", "Sell-Through Rate", "35-Day T&A"],
    systemDirective: "Prioritize assortment mix, MRP-to-FOB multiples, Net Contribution Margin (CM2), STR replenishment, and 35-day speed-to-market.",
  },
  spinning_fabric_mill: {
    key: "spinning_fabric_mill",
    id: "spinning_fabric_mill",
    label: "Yarn Spinner, Knitter & Weaver",
    shortLabel: "Spinning / Mill",
    focusPillars: [1, 2, 3],
    priorityMetrics: ["Yarn Count (Ne/Tex/Denier)", "Uster CVm% & Neps", "Gauge (GG)", "Dia-to-GSM Yield"],
    systemDirective: "Prioritize fiber staple/blend specs, count conversions, twist multipliers, Uster quality limits, knitting/weaving specs, and greige buffering.",
  },
  dyeing_processing_unit: {
    key: "dyeing_processing_unit",
    id: "dyeing_processing_unit",
    label: "Wet Processing, Dyeing & Finishing Mill",
    shortLabel: "Dyeing & Finish",
    focusPillars: [2, 3, 6],
    priorityMetrics: ["MLR Ratio", "Shade Delta E (< 1.0)", "Shrinkage (+/-3%)", "Spirality (< 3%)"],
    systemDirective: "Prioritize scouring/bleaching, dye selection, MLR, shade matching under D65/TL84, finishing recipes, and wash shrinkage/spirality limits.",
  },
  print_embroidery_unit: {
    key: "print_embroidery_unit",
    id: "print_embroidery_unit",
    label: "Print & Embroidery Job-Worker",
    shortLabel: "Print & Stitch",
    focusPillars: [2, 4, 7],
    priorityMetrics: ["Mesh & Ink System", "Cure Temp (~160 C)", "Stitch Density & Backing", "Job Cost / Pc"],
    systemDirective: "Prioritize screen mesh/inks/curing or embroidery stitch density/underlay/stabilizer by fabric GSM, wash durability, and job-work costing.",
  },
  garment_factory: {
    key: "garment_factory",
    id: "garment_factory",
    label: "CMT & FOB Garment Manufacturer",
    shortLabel: "Garment Factory",
    focusPillars: [5, 6, 7],
    priorityMetrics: ["ISO Stitch & Needle", "Garment SAM & Output", "Marker Wastage %", "FOB & AQL 1.5/2.5"],
    systemDirective: "Prioritize ISO 4915 stitch classes, needle specs, SAM line balancing, bottleneck removal, marker wastage %, FOB costing, T&A, and AQL.",
  },
  warehouse_3pl: {
    key: "warehouse_3pl",
    id: "warehouse_3pl",
    label: "Apparel Fulfillment, WMS & Reverse Logistics",
    shortLabel: "Warehouse & 3PL",
    focusPillars: [8, 9, 12],
    priorityMetrics: ["Volumetric Weight", "Bin Slotting & FIFO", "ASN SLA", "Return Grading"],
    systemDirective: "Prioritize carton volumetric weight, pick-pack SLAs, bin/FIFO slotting, marketplace ASN compliance, and return grading.",
  },
  ecommerce_marketplace: {
    key: "ecommerce_marketplace",
    id: "ecommerce_marketplace",
    label: "Marketplace & E-Commerce Ops",
    shortLabel: "Marketplace Ops",
    focusPillars: [9, 10, 8],
    priorityMetrics: ["Catalog SEO & Attributes", "Fit Return Rate %", "Realized ASP & CM2", "COD RTO %"],
    systemDirective: "Prioritize marketplace listing quality, size-chart accuracy, return-rate diagnostics, realized ASP, contribution margin, and COD RTO control.",
  },
  brand_marketing_agency: {
    key: "brand_marketing_agency",
    id: "brand_marketing_agency",
    label: "Performance Marketing & Creative Studio",
    shortLabel: "Marketing Agency",
    focusPillars: [9, 10, 11],
    priorityMetrics: ["Creative CTR", "RTO-Adjusted CM2", "Cohort Retention", "Ad Efficiency"],
    systemDirective: "Prioritize audience hooks, assortment positioning, retention cohorts, and RTO-adjusted contribution margin.",
  },
  retail_store_ops: {
    key: "retail_store_ops",
    id: "retail_store_ops",
    label: "EBO / MBO Retail Store & Visual Merchandising",
    shortLabel: "Retail Store Ops",
    focusPillars: [10, 11, 8],
    priorityMetrics: ["Sales Per Sq Ft (SPSF)", "GMROI", "Size-Curve Health", "Hotspot Conversion"],
    systemDirective: "Prioritize store SPSF, GMROI, size-curve availability, visual merchandising zones, replenishment triggers, and conversion.",
  },
  wholesale_distributor: {
    key: "wholesale_distributor",
    id: "wholesale_distributor",
    label: "Wholesale Distribution & Export Trade",
    shortLabel: "Wholesale / Export",
    focusPillars: [7, 8, 12],
    priorityMetrics: ["Margin Waterfall", "Credit Cycle Risk", "Incoterms & HS Code", "RoSCTL / Drawback"],
    systemDirective: "Prioritize channel margin waterfalls, credit risk, Incoterms, HS codes (Chapters 61 & 62), and RoSCTL/duty drawback.",
  },
  enterprise_admin: {
    key: "enterprise_admin",
    id: "enterprise_admin",
    label: "Algowear Super-Admin / Master Trainer",
    shortLabel: "Enterprise Admin",
    focusPillars: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    priorityMetrics: ["12-Pillar Governance", "Tenant Isolation", "35-Day Velocity", "Net CM2 & STR"],
    systemDirective: "Provide end-to-end 12-pillar governance across design, mill, dyeing, embellishment, garmenting, costing, WMS, marketplace, retail, and export.",
  },
};

export function resolvePersonaConfig(persona?: string | null): PersonaConfig {
  if (persona && persona in TOFFEE_PERSONAS) {
    return TOFFEE_PERSONAS[persona as ToffeePersonaId];
  }
  return TOFFEE_PERSONAS.brand_owner;
}

export function resolvePersona(persona?: string | null): PersonaConfig {
  return resolvePersonaConfig(persona);
}

export function buildPersonaSystemPrompt(persona?: string | null): string {
  const cfg = resolvePersonaConfig(persona);
  return [
    "Active Persona: " + cfg.label + " (" + cfg.key + ")",
    "Primary Pillars: " + cfg.focusPillars.join(", "),
    "Key Metrics: " + cfg.priorityMetrics.join(" | "),
    "Guidance Rule: " + cfg.systemDirective,
  ].join("\n");
}

export function buildToffeeSystemPrompt(input: ToffeePromptInput | string = {}): string {
  const opts: ToffeePromptInput = typeof input === "string" ? { query: input } : input;
  const cfg = resolvePersonaConfig(opts.persona ?? opts.userDesignation);
  const sections: string[] = [
    "You are Toffee AI Co-Pilot for Fashion 360° (Algowear Tex Private Limited).",
    "Active Persona: " + cfg.label + " (" + cfg.key + ")",
    "Primary Pillars: " + cfg.focusPillars.join(", "),
    "Key Metrics: " + cfg.priorityMetrics.join(" | "),
    "Guidance Rule: " + cfg.systemDirective,
  ];
  if (opts.focusArea) sections.push("Focus Area: " + opts.focusArea);
  if (opts.channel) sections.push("Sales Channel: " + opts.channel);
  if (opts.calculatorContext && opts.calculatorContext.trim()) {
    sections.push("### Deterministic Server Math\n" + opts.calculatorContext.trim());
  }
  if (opts.retrievedContext && opts.retrievedContext.trim()) {
    sections.push("### Knowledge Base Context\n" + opts.retrievedContext.trim());
  }
  return sections.join("\n\n");
}