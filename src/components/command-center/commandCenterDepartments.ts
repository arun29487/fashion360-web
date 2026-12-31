import { f360Label } from "../../lib/fashion360Labels";

export interface WorkflowTabSpec {
  title: string;
  summary: string;
  gateOrMetric: string;
}

export interface DeptItem {
  id: string;
  label: string;
  brandWorkflows: WorkflowTabSpec[];
  factoryWorkflows: WorkflowTabSpec[];
}

export const DEPARTMENTS: DeptItem[] = [
  {
    id: "sales_retail",
    label: f360Label("SalesRetail"),
    brandWorkflows: [
      {
        title: "Brand Onboarding & Registration",
        summary:
          "Register brand tenant, sales channels, target categories, and micro-batch MOQ parameters.",
        gateOrMetric: "Gate: Brand profile & channel mapping active",
      },
      {
        title: "Open-To-Buy & Assortment Mix",
        summary:
          "Allocate seasonal/monthly OTB budget across styles and track committed vs. remaining spend.",
        gateOrMetric: "Gate: Spend cannot exceed remaining OTB budget",
      },
      {
        title: "Mandatory Cost Approval Gate",
        summary:
          "Enforces costing sign-off on every style/FG line item before any Purchase Order can be released.",
        gateOrMetric: "Gate: PO locked until Cost Status = APPROVED",
      },
      {
        title: "30-Day STR, 3-Week 10% Slow-Mover Markdown & Replenishment",
        summary:
          "Monitors 30-day sell-through rate, flags slow movers at 3 weeks for 10% markdown, and triggers fast-seller replenishment.",
        gateOrMetric: "Rule: 3-week slow-mover check -> 10% markdown",
      },
      {
        title: "Brand Elevation, Social Calendar, PR & Creator Seeding",
        summary:
          "Coordinates campaign calendar, creator seeding dispatches, and PR deliverables tied to style launches.",
        gateOrMetric: "Metric: Campaign-to-STR uplift tracking",
      },
    ],
    factoryWorkflows: [
      {
        title: "Buyer Account & Order Forecast",
        summary:
          "Reviews incoming buyer forecasts, seasonal style mix, and expected micro-batch order volume.",
        gateOrMetric: "Gate: Forecast aligned with mill/line capacity",
      },
      {
        title: "Capacity & Delivery Schedule Alignment",
        summary:
          "Matches sewing line hours, SAM load, and dispatch dates against buyer delivery windows.",
        gateOrMetric: "Gate: Zero unconfirmed delivery dates",
      },
    ],
  },
  {
    id: "design",
    label: "Design",
    brandWorkflows: [
      {
        title: "Algo Creative Studio",
        summary:
          "AlgoSketch vector CAD (up to 6000% zoom & mirror) plus consolidated studios for Algowear Tex.",
        gateOrMetric: "Gate: Direct F:\\AlgowearStudio\\exports SVG/JSON output",
      },
      {
        title: "Omnichannel Trend Radar",
        summary:
          "Captures marketplace, retail, and social signals across silhouettes, colors, and trims.",
        gateOrMetric: "Metric: Signal-to-capsule adoption rate",
      },
      {
        title: "Brand DNA Guardrails",
        summary:
          "Validates new concepts against brand fit, price bracket, and core aesthetic rules.",
        gateOrMetric: "Gate: DNA alignment check prior to tech pack",
      },
      {
        title: "AI Construction, Print Technique & Trim Library",
        summary:
          "Reusable reference library of stitch/seam constructions, print methods, and approved trims.",
        gateOrMetric: "Metric: Reusable trim & construction library",
      },
    ],
    factoryWorkflows: [
      {
        title: "Approved Buyer Tech Pack & Artwork Viewer",
        summary:
          "Displays locked buyer tech packs, graded specs, and approved placement artwork for production.",
        gateOrMetric: "Gate: Production uses approved revision only",
      },
      {
        title: "Construction & Print Spec Reference",
        summary:
          "Floor reference for seam types, stitch density, and print/wash technical instructions.",
        gateOrMetric: "Metric: Spec clarity on cutting & sewing floor",
      },
    ],
  },
  {
    id: "product",
    label: "Product",
    brandWorkflows: [
      {
        title: "Design Code & 7-Cluster Season Plan",
        summary:
          "Assigns master Design Codes and maps styles across season clusters and capsules.",
        gateOrMetric: "Gate: Unique Design Code per style",
      },
      {
        title: "Delivery-Driven T&A Schedule",
        summary:
          "Backward-schedules critical path milestones from target ex-factory/delivery dates.",
        gateOrMetric: "Gate: Milestone slippage alerts active",
      },
      {
        title: "Pre-Production Sample Gates (Fit, PP, TOP, Lab Dips, FPT/GPT, Sealer)",
        summary:
          "Tracks Fit, PP, TOP, lab dips, fabric/garment testing, and sealer approvals before bulk cut.",
        gateOrMetric: "Gate: PP & TOP sign-off before bulk cutting",
      },
      {
        title: "Color FG Code & Size/Color SKU Matrix",
        summary:
          "Generates color-wise Finished Goods codes and size/color SKU breakdowns.",
        gateOrMetric: "Gate: Every size/color has a unique SKU",
      },
    ],
    factoryWorkflows: [
      {
        title: "Sample Submission & Approval Log",
        summary:
          "Logs lab dip, fit, PP, and TOP sample submissions and buyer approval status.",
        gateOrMetric: "Gate: Approved sample required for bulk",
      },
      {
        title: "FG Code & Size/Color Matrix",
        summary:
          "Shows size-wise and color-wise quantity splits for each FG code.",
        gateOrMetric: "Metric: Exact size/color run quantities",
      },
    ],
  },
  {
    id: "sourcing_merch",
    label: f360Label("Sourcing"),
    brandWorkflows: [
      {
        title: "Fabric & Trims Nomination",
        summary:
          "Assigns nominated fabric mills and trim suppliers for approved styles.",
        gateOrMetric: "Gate: Nominated supplier linked to BOM",
      },
      {
        title: "Industrial Consumption & P3/P4 Costing",
        summary:
          "Calculates knit grams/garment or woven meters/garment with wastage and rolls up FOB costing.",
        gateOrMetric: "Gate: Costing verified before PO release",
      },
      {
        title: "Compliance-Gated PO Release",
        summary:
          "Releases purchase orders only when cost approval and required compliance gates pass.",
        gateOrMetric: "Gate: Blocked if cost or compliance fails",
      },
      {
        title: "Photoshoot & Omnichannel Cataloging",
        summary:
          "Tracks shoot assets and SKU catalog readiness across D2C, marketplaces, and quick-commerce.",
        gateOrMetric: "Gate: SKU attributes complete for listing",
      },
    ],
    factoryWorkflows: [
      {
        title: "Store — Fabric Store",
        summary:
          "Manages factory fabric store inward roll receipts, GSM/lot checks, and outward roll issues to cutting.",
        gateOrMetric: "Gate: Roll verification & cutting issue slip",
      },
      {
        title: "Store — Trims Store",
        summary:
          "Manages factory trims store receipts, bin balances, and outward trim issuance by LOT/style.",
        gateOrMetric: "Metric: Trim ledger vs. physical count",
      },
      {
        title: "Buyer PO Acceptance, Mill T&A & Ex-Mill Tracking",
        summary:
          "Tracks buyer PO confirmation, mill delivery milestones, and ex-mill dispatch dates.",
        gateOrMetric: "Gate: Ex-mill ETA tracked per PO",
      },
    ],
  },
  {
    id: "vendor_mgmt",
    label: f360Label("VendorManagement"),
    brandWorkflows: [
      {
        title: "Factory & Mill Onboarding & Audit Status",
        summary:
          "Tracks factory/mill onboarding records, capability profiles, and audit validity.",
        gateOrMetric: "Gate: Active vendor status required",
      },
      {
        title: "Vendor Line Allocation & LOT Capacity Watch",
        summary:
          "Monitors machine count per line, SAM targets, daily output capacity, and LOT allocation.",
        gateOrMetric: "Metric: 20+ machine readiness & daily pcs target",
      },
      {
        title: "Code-Wise Production & LOT Milestone Watch",
        summary:
          "Tracks style/LOT progress across cutting, sewing, finishing/packing, and dispatch.",
        gateOrMetric: "Gate: Real-time LOT stage visibility",
      },
    ],
    factoryWorkflows: [
      {
        title: "Factory Operation",
        summary:
          "12-stage floor flow, 5-tier barcode genealogy (ROL/TRM -> BDL -> CHD -> GAR -> CTN), +/-5% PO tolerance alerts & worker/dept scorecards.",
        gateOrMetric: "Gate: Live LOT scan & 97%/95.5% buffer alert",
      },
      {
        title: "Machine Asset Registry & 20+ Machine Line Plan",
        summary:
          "Registers MCH-* equipment assets and plans 20+ machine lines with SAM daily targets.",
        gateOrMetric: "Gate: Track MCH-* status & line headcount",
      },
      {
        title: "Multi-Buyer LOT Allotment & Cutting Bundle QR",
        summary:
          "Allots buyer LOTs to lines and links cutting bundles with QR tracking.",
        gateOrMetric: "Gate: Clean multi-buyer LOT separation",
      },
      {
        title: "Sewing Line WIP & SAM Telemetry",
        summary:
          "Monitors live line work-in-progress, SAM standard times, and line efficiency.",
        gateOrMetric: "Metric: Line WIP & SAM output vs. target",
      },
      {
        title: "Finishing & Packing",
        summary:
          "Covers pressing, 1.2mm needle/metal detection, polybagging, hangtagging, and carton packing.",
        gateOrMetric: "Gate: 100% metal detection & carton count",
      },
    ],
  },
  {
    id: "quality",
    label: "Quality",
    brandWorkflows: [
      {
        title: "Sedex Pillar 4 & OEKO-TEX Audit Expiry Gate",
        summary:
          "Flags expiring or lapsed Sedex Pillar 4 and OEKO-TEX certifications before shipment.",
        gateOrMetric: "Gate: Block if audit certificate expired",
      },
      {
        title: "FPT/GPT Lab Testing, AQL 2.5 Audit & Warehouse QC",
        summary:
          "Logs physical/chemical lab tests, AQL 2.5 final inspections, and warehouse inward QC.",
        gateOrMetric: "Gate: Pass required before dispatch",
      },
    ],
    factoryWorkflows: [
      {
        title: "Fabric 4-Point Roll QC",
        summary:
          "Records 4-point fabric roll defect points against the <=24 points acceptance threshold.",
        gateOrMetric: "Gate: Reject/hold roll if >24 penalty pts",
      },
      {
        title: "Inline/Interim DHU% & 1.2mm Metal Detector Gate",
        summary:
          "Tracks inline/interim Defects Per Hundred Units (DHU%) and 1.2mm metal detector checks.",
        gateOrMetric: "Gate: DHU% alert & 1.2mm metal pass",
      },
    ],
  },
  {
    id: "warehouse",
    label: "Warehouse",
    brandWorkflows: [
      {
        title: "Single-Pool D2C, Marketplace & Q-Commerce Stock Sync",
        summary:
          "Maintains unified available-to-sell stock across D2C, marketplaces, and quick-commerce.",
        gateOrMetric: "Rule: Single inventory pool across channels",
      },
      {
        title: "Pick-to-Light Bin LED & Inward/Outward Camera Logs",
        summary:
          "Guides bin picking with LED indicators and links inward/outward video verification logs.",
        gateOrMetric: "Gate: Pick accuracy & camera log trail",
      },
      {
        title: "Reverse Logistics RTO/CIR Grade A/B/C Triage",
        summary:
          "Grades returned items (RTO/CIR) into Grade A/B/C for restock, rework, or liquidation.",
        gateOrMetric: "Rule: Grade A/B/C return disposition",
      },
    ],
    factoryWorkflows: [
      {
        title: "Finished Carton/Lot ASN, Gatepass & Dispatch Handover",
        summary:
          "Generates ASN carton lists, gatepasses, and handover sign-offs for outgoing dispatches.",
        gateOrMetric: "Gate: Gatepass & ASN required at gate",
      },
    ],
  },
  {
    id: "phygital_store",
    label: f360Label("PhygitalStore"),
    brandWorkflows: [
      {
        title: "Phygital Store & Per-SKU Electronic MRP Hangtags",
        summary:
          "Syncs store inventory, styling assists, and instant central MRP price updates to per-SKU electronic hangtags.",
        gateOrMetric: "Rule: 1-click HO price push to SKU hangtags",
      },
    ],
    factoryWorkflows: [],
  },
  {
    id: "cxo_profit",
    label: f360Label("CxoProfit"),
    brandWorkflows: [
      {
        title: "Design-to-Sale Funnel & All-India Watch",
        summary:
          "Tracks end-to-end 30-day cycle from Design Code to 30-day STR across All-India zones.",
        gateOrMetric: "Metric: 30-day loop & 34.2% EBITDA target",
      },
      {
        title: "Code-Wise WIP & Loss-Leakage Ledger",
        summary:
          "Guards gross margin against fabric wastage, DHU% rework, slow-mover markdowns, and marketplace penalties.",
        gateOrMetric: "Gate: Leakage alert & margin recovery",
      },
    ],
    factoryWorkflows: [
      {
        title: "Factory Floor Margin, Efficiency & Loss-Leakage Watch",
        summary:
          "Tracks Tiruppur line SAM efficiency, cutting wastage, and rework cost leakage per LOT.",
        gateOrMetric: "Metric: Line efficiency & zero-leakage target",
      },
    ],
  },
  {
    id: "finance_hrd",
    label: f360Label("FinanceHrd"),
    brandWorkflows: [
      {
        title: "GST Invoicing, 3-Way Match, Gatepass & E-Way Bill",
        summary:
          "Reconciles PO, GRN/gatepass, and GST invoice before payment and tracks E-Way bills.",
        gateOrMetric: "Gate: 3-way match before vendor payout",
      },
      {
        title: "AR/AP Aging, Marketplace SLA Audit & Bank UTR Settlement",
        summary:
          "Tracks receivables/payables aging, marketplace fee/SLA deductions, and bank UTR settlements.",
        gateOrMetric: "Metric: UTR settlement & SLA recovery",
      },
      {
        title: "Corporate Roster & Per-Seat + GPU Credit Token Billing",
        summary:
          "Manages corporate staff roles, seat licenses, and AI/GPU credit token usage.",
        gateOrMetric: "Metric: Active seats & token balance",
      },
    ],
    factoryWorkflows: [
      {
        title: "Factory Supplier Payments, GST Tax & Invoicing",
        summary:
          "Handles factory vendor bills, GST tax compliance, and outbound payment runs.",
        gateOrMetric: "Gate: Tax & approval check prior to pay",
      },
      {
        title: "Factory Workforce Roster & Monthly Payroll",
        summary:
          "Tracks factory floor attendance, shifts, and monthly payroll processing.",
        gateOrMetric: "Metric: Shift attendance & payroll run",
      },
    ],
  },
  {
    id: "communication",
    label: "Communication",
    brandWorkflows: [
      {
        title: "Team Video Conference & Chat Box (SW Network)",
        summary:
          "Live video rooms and internal team chat across Brand Portal and Factory ERP/MES.",
        gateOrMetric: "Live Team Video & SW Chat",
      },
    ],
    factoryWorkflows: [
      {
        title: "Team Video Conference & Chat Box (SW Network)",
        summary:
          "Live video rooms and internal team chat across Factory ERP/MES and Brand Portal.",
        gateOrMetric: "Live Team Video & SW Chat",
      },
    ],
  },
];

export const TOFFEE_ENDPOINT_BY_DEPT: Record<string, string> = {
  sales_retail: "/api/toffee/sales-retail-brief",
  design: "/api/toffee/design-brief",
  product: "/api/toffee/product-brief",
  sourcing_merch: "/api/toffee/sourcing-brief",
  vendor_mgmt: "/api/toffee/vendor-brief",
  quality: "/api/toffee/quality-brief",
  warehouse: "/api/toffee/wms-brief",
  phygital_store: "/api/toffee/phygital-brief",
  cxo_profit: "/api/toffee/cxo-brief",
  finance_hrd: "/api/toffee/finance-hr-brief",
  communication: "/api/toffee/communication-brief",
};