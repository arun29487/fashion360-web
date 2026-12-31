"use client";

import { AlgoSketchToolIcon } from "./algosketch/AlgoSketchIcons";
import ToffeeDepartmentPopup from "@/components/Toffee/ToffeeDepartmentPopup";
import { f360Label } from "../lib/fashion360Labels";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import UpstreamDesignPlmUi from "./UpstreamDesignPlmUi";
import AlgoCreativeStudio from "./creative-studio/AlgoCreativeStudio";
import PreProdFabricCuttingUi from "./PreProdFabricCuttingUi";
import PostSewingCartonUi from "./PostSewingCartonUi";
import DynamicStrReplenishmentUi from "./DynamicStrReplenishmentUi";
import FinanceHrStrCommandCenter from "./FinanceHrStrCommandCenter";
import BrandOnboardingOtbGateUi from "./BrandOnboardingOtbGateUi";
import FabricTrimsCostingUi from "./FabricTrimsCostingUi";
import * as FactoryOpModule from "./factory-ops/FactoryOperationUi";
import QualityAuditUi from "./factory-ops/QualityAuditUi";
import FactoryMachineLinePlanUi from "./FactoryMachineLinePlanUi";
import PhotoshootOmnichannelCatalogUi from "./PhotoshootOmnichannelCatalogUi";
import WarehousePickToLightCameraUi from "./WarehousePickToLightCameraUi";
import PhygitalStoreElectronicTagsUi from "./PhygitalStoreElectronicTagsUi";
import BrandElevationSocialPrUi from "./BrandElevationSocialPrUi";
import CxoProfitProtectionUi from "./CxoProfitProtectionUi";
import TeamVideoChatNetworkUi from "./TeamVideoChatNetworkUi";
import HybridSeatGpuBillingUi from "./HybridSeatGpuBillingUi";
import BrandHeaderLogo from "./BrandHeaderLogo";

const FactoryOperationUi: React.ComponentType<any> =
  (FactoryOpModule as any).default ||
  (FactoryOpModule as any).FactoryOperationUi ||
  (() => null);

type PortalMode = "BRAND_ORG" | "FACTORY_ORG";
type ThemeKey = "ivory_linen" | "sandstone" | "obsidian_emerald" | "midnight_slate";

interface DualTheme {
  key: ThemeKey;
  label: string;
  bg: string;
  panel: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  css: string;
}

const OPS_STORAGE_KEY = "fashion360_ops_session_v2";

const DUAL_THEMES: Record<ThemeKey, DualTheme> = {
  ivory_linen: {
    key: "ivory_linen",
    label: "Ivory Linen (Light)",
    bg: "bg-[#f7f5f0]",
    panel: "bg-[#ffffff]",
    border: "border-[#ded8cc]",
    text: "text-[#1d211e]",
    muted: "text-[#5b635d]",
    accent: "bg-[#2f4538] text-[#f7f5f0]",
    css: ".f360-shell main [class*=\"bg-slate-9\"], .f360-shell main [class*=\"bg-gray-9\"], .f360-shell main [class*=\"bg-zinc-9\"] { background-color: #ffffff !important; border-color: #ded8cc !important; color: #1d211e !important; } .f360-shell main [class*=\"text-slate-3\"], .f360-shell main [class*=\"text-slate-4\"], .f360-shell main [class*=\"text-gray-4\"] { color: #3d443f !important; } .f360-shell main input, .f360-shell main select, .f360-shell main textarea { background-color: #f7f5f0 !important; color: #1d211e !important; border-color: #cfc8ba !important; }"
  },
  sandstone: {
    key: "sandstone",
    label: "Sandstone (Light)",
    bg: "bg-[#f4efe6]",
    panel: "bg-[#fcfaf5]",
    border: "border-[#dcd2c2]",
    text: "text-[#241e18]",
    muted: "text-[#6b5e51]",
    accent: "bg-[#6e4f32] text-[#fcfaf5]",
    css: ".f360-shell main [class*=\"bg-slate-9\"], .f360-shell main [class*=\"bg-gray-9\"], .f360-shell main [class*=\"bg-zinc-9\"] { background-color: #fcfaf5 !important; border-color: #dcd2c2 !important; color: #241e18 !important; } .f360-shell main [class*=\"text-slate-3\"], .f360-shell main [class*=\"text-slate-4\"], .f360-shell main [class*=\"text-gray-4\"] { color: #4a4036 !important; } .f360-shell main input, .f360-shell main select, .f360-shell main textarea { background-color: #f4efe6 !important; color: #241e18 !important; border-color: #cbbba6 !important; }"
  },
  obsidian_emerald: {
    key: "obsidian_emerald",
    label: "Obsidian Emerald (Dark)",
    bg: "bg-[#0e1412]",
    panel: "bg-[#151e1a]",
    border: "border-[#25362f]",
    text: "text-[#ebe9e2]",
    muted: "text-[#97a59e]",
    accent: "bg-[#2f5e4b] text-[#ebe9e2]",
    css: ".f360-shell main [class*=\"bg-slate-9\"], .f360-shell main [class*=\"bg-gray-9\"], .f360-shell main [class*=\"bg-zinc-9\"] { background-color: #151e1a !important; border-color: #25362f !important; color: #ebe9e2 !important; } .f360-shell main input, .f360-shell main select, .f360-shell main textarea { background-color: #0e1412 !important; color: #ebe9e2 !important; border-color: #2d4239 !important; }"
  },
  midnight_slate: {
    key: "midnight_slate",
    label: "Midnight Slate (Dark)",
    bg: "bg-[#0e131b]",
    panel: "bg-[#151d29]",
    border: "border-[#263449]",
    text: "text-[#e8ecf2]",
    muted: "text-[#96a4b8]",
    accent: "bg-[#385275] text-[#e8ecf2]",
    css: ".f360-shell main [class*=\"bg-slate-9\"], .f360-shell main [class*=\"bg-gray-9\"], .f360-shell main [class*=\"bg-zinc-9\"] { background-color: #151d29 !important; border-color: #263449 !important; color: #e8ecf2 !important; } .f360-shell main input, .f360-shell main select, .f360-shell main textarea { background-color: #0e131b !important; color: #e8ecf2 !important; border-color: #2f4059 !important; }"
  }
};

interface WorkflowTabSpec {
  title: string;
  summary: string;
  gateOrMetric: string;
}

interface DeptItem {
  id: string;
  label: string;
  brandWorkflows: WorkflowTabSpec[];
  factoryWorkflows: WorkflowTabSpec[];
}

const DEPARTMENTS: DeptItem[] = [
  {
    id: "sales_retail",
    label: f360Label("SalesRetail"),
    brandWorkflows: [
      { title: "Brand Onboarding & Registration", summary: "Register brand tenant, sales channels, target categories, and micro-batch MOQ parameters.", gateOrMetric: "Gate: Brand profile & channel mapping active" },
      { title: "Open-To-Buy & Assortment Mix", summary: "Allocate seasonal/monthly OTB budget across styles and track committed vs. remaining spend.", gateOrMetric: "Gate: Spend cannot exceed remaining OTB budget" },
      { title: "Mandatory Cost Approval Gate", summary: "Enforces costing sign-off on every style/FG line item before any Purchase Order can be released.", gateOrMetric: "Gate: PO locked until Cost Status = APPROVED" },
      { title: "30-Day STR, 3-Week 10% Slow-Mover Markdown & Replenishment", summary: "Monitors 30-day sell-through rate, flags slow movers at 3 weeks for 10% markdown, and triggers fast-seller replenishment.", gateOrMetric: "Rule: 3-week slow-mover check -> 10% markdown" },
      { title: "Brand Elevation, Social Calendar, PR & Creator Seeding", summary: "Coordinates campaign calendar, creator seeding dispatches, and PR deliverables tied to style launches.", gateOrMetric: "Metric: Campaign-to-STR uplift tracking" }
    ],
    factoryWorkflows: [
      { title: "Buyer Account & Order Forecast", summary: "Reviews incoming buyer forecasts, seasonal style mix, and expected micro-batch order volume.", gateOrMetric: "Gate: Forecast aligned with mill/line capacity" },
      { title: "Capacity & Delivery Schedule Alignment", summary: "Matches sewing line hours, SAM load, and dispatch dates against buyer delivery windows.", gateOrMetric: "Gate: Zero unconfirmed delivery dates" }
    ]
  },
  {
    id: "design",
    label: "Design",
    brandWorkflows: [
      { title: "Algo Creative Studio", summary: "AlgoSketch vector CAD (up to 6000% zoom & mirror) plus 8 consolidated studios for Algowear Tex.", gateOrMetric: "Gate: Direct F:\\AlgowearStudio\\exports SVG/JSON output" },
      { title: "Omnichannel Trend Radar", summary: "Captures marketplace, retail, and social signals across silhouettes, colors, and trims.", gateOrMetric: "Metric: Signal-to-capsule adoption rate" },
      { title: "Brand DNA Guardrails", summary: "Validates new concepts against brand fit, price bracket, and core aesthetic rules.", gateOrMetric: "Gate: DNA alignment check prior to tech pack" },
      { title: "AI Construction, Print Technique & Trim Library", summary: "Reusable reference library of stitch/seam constructions, print methods, and approved trims.", gateOrMetric: "Metric: Reusable trim & construction library" }
    ],
    factoryWorkflows: [
      { title: "Approved Buyer Tech Pack & Artwork Viewer", summary: "Displays locked buyer tech packs, graded specs, and approved placement artwork for production.", gateOrMetric: "Gate: Production uses approved revision only" },
      { title: "Construction & Print Spec Reference", summary: "Floor reference for seam types, stitch density, and print/wash technical instructions.", gateOrMetric: "Metric: Spec clarity on cutting & sewing floor" }
    ]
  },
  {
    id: "product",
    label: "Product",
    brandWorkflows: [
      { title: "Design Code & 7-Cluster Season Plan", summary: "Assigns master Design Codes and maps styles across season clusters and capsules.", gateOrMetric: "Gate: Unique Design Code per style" },
      { title: "Delivery-Driven T&A Schedule", summary: "Backward-schedules critical path milestones from target ex-factory/delivery dates.", gateOrMetric: "Gate: Milestone slippage alerts active" },
      { title: "Pre-Production Sample Gates (Fit, PP, TOP, Lab Dips, FPT/GPT, Sealer)", summary: "Tracks Fit, PP, TOP, lab dips, fabric/garment testing, and sealer approvals before bulk cut.", gateOrMetric: "Gate: PP & TOP sign-off before bulk cutting" },
      { title: "Color FG Code & Size/Color SKU Matrix", summary: "Generates color-wise Finished Goods codes and size/color SKU breakdowns.", gateOrMetric: "Gate: Every size/color has a unique SKU" }
    ],
    factoryWorkflows: [
      { title: "Sample Submission & Approval Log", summary: "Logs lab dip, fit, PP, and TOP sample submissions and buyer approval status.", gateOrMetric: "Gate: Approved sample required for bulk" },
      { title: "FG Code & Size/Color Matrix", summary: "Shows size-wise and color-wise quantity splits for each FG code.", gateOrMetric: "Metric: Exact size/color run quantities" }
    ]
  },
  {
    id: "sourcing_merch",
    label: f360Label("Sourcing"),
    brandWorkflows: [
      { title: "Fabric & Trims Nomination", summary: "Assigns nominated fabric mills and trim suppliers for approved styles.", gateOrMetric: "Gate: Nominated supplier linked to BOM" },
      { title: "Industrial Consumption & P3/P4 Costing", summary: "Calculates knit grams/garment or woven meters/garment with wastage and rolls up FOB costing.", gateOrMetric: "Gate: Costing verified before PO release" },
      { title: "Compliance-Gated PO Release", summary: "Releases purchase orders only when cost approval and required compliance gates pass.", gateOrMetric: "Gate: Blocked if cost or compliance fails" },
      { title: "Photoshoot & Omnichannel Cataloging", summary: "Tracks shoot assets and SKU catalog readiness across D2C, marketplaces, and quick-commerce.", gateOrMetric: "Gate: SKU attributes complete for listing" }
    ],
    factoryWorkflows: [
      { title: "Store — Fabric Store", summary: "Manages factory fabric store inward roll receipts, GSM/lot checks, and outward roll issues to cutting.", gateOrMetric: "Gate: Roll verification & cutting issue slip" },
      { title: "Store — Trims Store", summary: "Manages factory trims store receipts, bin balances, and outward trim issuance by LOT/style.", gateOrMetric: "Metric: Trim ledger vs. physical count" },
      { title: "Buyer PO Acceptance, Mill T&A & Ex-Mill Tracking", summary: "Tracks buyer PO confirmation, mill delivery milestones, and ex-mill dispatch dates.", gateOrMetric: "Gate: Ex-mill ETA tracked per PO" }
    ]
  },
  {
    id: "vendor_mgmt",
    label: f360Label("VendorManagement"),
    brandWorkflows: [
      { title: "Factory & Mill Onboarding & Audit Status", summary: "Tracks factory/mill onboarding records, capability profiles, and audit validity.", gateOrMetric: "Gate: Active vendor status required" },
      { title: "Vendor Line Allocation & LOT Capacity Watch", summary: "Monitors machine count per line, SAM targets, daily output capacity, and LOT allocation.", gateOrMetric: "Metric: 20+ machine readiness & daily pcs target" },
      { title: "Code-Wise Production & LOT Milestone Watch", summary: "Tracks style/LOT progress across cutting, sewing, finishing/packing, and dispatch.", gateOrMetric: "Gate: Real-time LOT stage visibility" }
    ],
    factoryWorkflows: [
      { title: "Factory Operation", summary: "12-stage floor flow, 5-tier barcode genealogy (ROL/TRM -> BDL -> CHD -> GAR -> CTN), +/-5% PO tolerance alerts & worker/dept scorecards.", gateOrMetric: "Gate: Live LOT scan & 97%/95.5% buffer alert" },
      { title: "Machine Asset Registry & 20+ Machine Line Plan", summary: "Registers MCH-* equipment assets and plans 20+ machine lines with SAM daily targets.", gateOrMetric: "Gate: Track MCH-* status & line headcount" },
      { title: "Multi-Buyer LOT Allotment & Cutting Bundle QR", summary: "Allots buyer LOTs to lines and links cutting bundles with QR tracking.", gateOrMetric: "Gate: Clean multi-buyer LOT separation" },
      { title: "Sewing Line WIP & SAM Telemetry", summary: "Monitors live line work-in-progress, SAM standard times, and line efficiency.", gateOrMetric: "Metric: Line WIP & SAM output vs. target" },
      { title: "Finishing & Packing", summary: "Covers pressing, 1.2mm needle/metal detection, polybagging, hangtagging, and carton packing.", gateOrMetric: "Gate: 100% metal detection & carton count" }
    ]
  },
  {
    id: "quality",
    label: "Quality",
    brandWorkflows: [
      { title: "Sedex Pillar 4 & OEKO-TEX Audit Expiry Gate", summary: "Flags expiring or lapsed Sedex Pillar 4 and OEKO-TEX certifications before shipment.", gateOrMetric: "Gate: Block if audit certificate expired" },
      { title: "FPT/GPT Lab Testing, AQL 2.5 Audit & Warehouse QC", summary: "Logs physical/chemical lab tests, AQL 2.5 final inspections, and warehouse inward QC.", gateOrMetric: "Gate: Pass required before dispatch" }
    ],
    factoryWorkflows: [
      { title: "Fabric 4-Point Roll QC", summary: "Records 4-point fabric roll defect points against the <=24 points acceptance threshold.", gateOrMetric: "Gate: Reject/hold roll if >24 penalty pts" },
      { title: "Inline/Interim DHU% & 1.2mm Metal Detector Gate", summary: "Tracks inline/interim Defects Per Hundred Units (DHU%) and 1.2mm metal detector checks.", gateOrMetric: "Gate: DHU% alert & 1.2mm metal pass" }
    ]
  },
  {
    id: "warehouse",
    label: "Warehouse",
    brandWorkflows: [
      { title: "Single-Pool D2C, Marketplace & Q-Commerce Stock Sync", summary: "Maintains unified available-to-sell stock across D2C, marketplaces, and quick-commerce.", gateOrMetric: "Rule: Single inventory pool across channels" },
      { title: "Pick-to-Light Bin LED & Inward/Outward Camera Logs", summary: "Guides bin picking with LED indicators and links inward/outward video verification logs.", gateOrMetric: "Gate: Pick accuracy & camera log trail" },
      { title: "Reverse Logistics RTO/CIR Grade A/B/C Triage", summary: "Grades returned items (RTO/CIR) into Grade A/B/C for restock, rework, or liquidation.", gateOrMetric: "Rule: Grade A/B/C return disposition" }
    ],
    factoryWorkflows: [
      { title: "Finished Carton/Lot ASN, Gatepass & Dispatch Handover", summary: "Generates ASN carton lists, gatepasses, and handover sign-offs for outgoing dispatches.", gateOrMetric: "Gate: Gatepass & ASN required at gate" }
    ]
  },
  {
    id: "phygital_store",
    label: f360Label("PhygitalStore"),
    brandWorkflows: [
      { title: "Phygital Store & Per-SKU Electronic MRP Hangtags", summary: "Syncs store inventory, styling assists, and instant central MRP price updates to per-SKU electronic hangtags.", gateOrMetric: "Rule: 1-click HO price push to SKU hangtags" }
    ],
    factoryWorkflows: []
  },
  {
    id: "cxo_profit",
    label: f360Label("CxoProfit"),
    brandWorkflows: [
      { title: "Design-to-Sale Funnel & All-India Watch", summary: "Tracks end-to-end 30-day cycle from Design Code to 30-day STR across All-India zones.", gateOrMetric: "Metric: 30-day loop & 34.2% EBITDA target" },
      { title: "Code-Wise WIP & Loss-Leakage Ledger", summary: "Guards gross margin against fabric wastage, DHU% rework, slow-mover markdowns, and marketplace penalties.", gateOrMetric: "Gate: Leakage alert & margin recovery" }
    ],
    factoryWorkflows: [
      { title: "Factory Floor Margin, Efficiency & Loss-Leakage Watch", summary: "Tracks Tiruppur line SAM efficiency, cutting wastage, and rework cost leakage per LOT.", gateOrMetric: "Metric: Line efficiency & zero-leakage target" }
    ]
  },
  {
    id: "finance_hrd",
    label: f360Label("FinanceHrd"),
    brandWorkflows: [
      { title: "GST Invoicing, 3-Way Match, Gatepass & E-Way Bill", summary: "Reconciles PO, GRN/gatepass, and GST invoice before payment and tracks E-Way bills.", gateOrMetric: "Gate: 3-way match before vendor payout" },
      { title: "AR/AP Aging, Marketplace SLA Audit & Bank UTR Settlement", summary: "Tracks receivables/payables aging, marketplace fee/SLA deductions, and bank UTR settlements.", gateOrMetric: "Metric: UTR settlement & SLA recovery" },
      { title: "Corporate Roster & Per-Seat + GPU Credit Token Billing", summary: "Manages corporate staff roles, seat licenses, and AI/GPU credit token usage.", gateOrMetric: "Metric: Active seats & token balance" }
    ],
    factoryWorkflows: [
      { title: "Factory Supplier Payments, GST Tax & Invoicing", summary: "Handles factory vendor bills, GST tax compliance, and outbound payment runs.", gateOrMetric: "Gate: Tax & approval check prior to pay" },
      { title: "Factory Workforce Roster & Monthly Payroll", summary: "Tracks factory floor attendance, shifts, and monthly payroll processing.", gateOrMetric: "Metric: Shift attendance & payroll run" }
    ]
  },
  {
    id: "communication",
    label: "Communication",
    brandWorkflows: [
      { title: "Team Video Conference & Chat Box (SW Network)", summary: "Live video rooms and internal team chat across Brand Portal and Factory ERP/MES.", gateOrMetric: "Live Team Video & SW Chat" }
    ],
    factoryWorkflows: [
      { title: "Team Video Conference & Chat Box (SW Network)", summary: "Live video rooms and internal team chat across Factory ERP/MES and Brand Portal.", gateOrMetric: "Live Team Video & SW Chat" }
    ]
  }
];

export default function Fashion360CommandCenter() {
  const [portal, setPortal] = useState<PortalMode>("BRAND_ORG");
  const [activeDept, setActiveDept] = useState<string>("communication");
  const [openTabs, setOpenTabs] = useState<string[]>(["Team Video Conference & Chat Box (SW Network)"]);
  const [themeKey, setThemeKey] = useState<ThemeKey>("ivory_linen");
  const [organizationId, setOrganizationId] = useState<string>("");
  const [orgs, setOrgs] = useState<Array<{ id: string; name: string }>>([]);
  const [hydrated, setHydrated] = useState<boolean>(false);

  useEffect(() => {
    fetch("/api/organizations")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const list = Array.isArray(d) ? d : Array.isArray(d?.organizations) ? d.organizations : [];
        if (list.length > 0) {
          setOrgs(list);
          setOrganizationId(String(list[0].id));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const params = new URLSearchParams(window.location.search);
      const urlDept = params.get("dept");
      const urlTab = params.get("tab");
      const rawSaved = window.localStorage.getItem(OPS_STORAGE_KEY);
      const saved = rawSaved ? JSON.parse(rawSaved) : {};

      const restoredPortal: PortalMode =
        saved.portal === "FACTORY_ORG" ? "FACTORY_ORG" : "BRAND_ORG";
      const allowedDepts =
        restoredPortal === "FACTORY_ORG"
          ? DEPARTMENTS.filter((item) => item.id !== "phygital_store")
          : DEPARTMENTS;
      const candidateDept = urlDept || saved.activeDept || "communication";
      const validDept =
        allowedDepts.find((d) => d.id === candidateDept)?.id || "communication";
      const deptObj = allowedDepts.find((d) => d.id === validDept);
      const validWorkflows = deptObj
        ? (restoredPortal === "BRAND_ORG" ? deptObj.brandWorkflows : deptObj.factoryWorkflows)
        : [];

      let restoredTabs: string[] = [];
      if (urlTab && validWorkflows.some((w) => w.title === urlTab)) {
        restoredTabs = [urlTab];
      } else if (
        Array.isArray(saved.openTabs) &&
        saved.openTabs.length > 0 &&
        validWorkflows.some((w) => saved.openTabs.includes(w.title))
      ) {
        restoredTabs = saved.openTabs.filter((t: string) =>
          validWorkflows.some((w) => w.title === t)
        );
      } else if (validWorkflows.length > 0) {
        restoredTabs = [validWorkflows[0].title];
      }

      setPortal(restoredPortal);
      setActiveDept(validDept);
      setOpenTabs(restoredTabs);
      if (
        saved.themeKey === "ivory_linen" ||
        saved.themeKey === "sandstone" ||
        saved.themeKey === "obsidian_emerald" ||
        saved.themeKey === "midnight_slate"
      ) {
        setThemeKey(saved.themeKey);
      }
    } catch {
      // ignore parse errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !hydrated) return;
    try {
      window.localStorage.setItem(
        OPS_STORAGE_KEY,
        JSON.stringify({ portal, activeDept, openTabs, themeKey })
      );
      const params = new URLSearchParams(window.location.search);
      params.set("dept", activeDept);
      if (openTabs[0]) {
        params.set("tab", openTabs[0]);
      } else {
        params.delete("tab");
      }
      const nextUrl = `${window.location.pathname}?${params.toString()}`;
      window.history.replaceState(null, "", nextUrl);
    } catch {
      // ignore storage/history errors
    }
  }, [portal, activeDept, openTabs, themeKey, hydrated]);

  const t = DUAL_THEMES[themeKey];
  const visibleDepartments =
    portal === "FACTORY_ORG"
      ? DEPARTMENTS.filter((item) => item.id !== "phygital_store")
      : DEPARTMENTS;
  const currentDept = visibleDepartments.find((item) => item.id === activeDept) || visibleDepartments[0];
  const workflows = portal === "BRAND_ORG" ? currentDept.brandWorkflows : currentDept.factoryWorkflows;
  const cleanOrgId = organizationId.trim();
  const TOFFEE_ENDPOINT_BY_DEPT: Record<string, string> = {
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
  const activeToffeeEndpoint =
    TOFFEE_ENDPOINT_BY_DEPT[currentDept.id] || "/api/toffee/floor-brief";
  const toffeeBusinessPortal =
    portal === "FACTORY_ORG" ? "factory_erp" : "brand_portal";

  function handleSelectDept(deptId: string, nextPortal?: PortalMode) {
    const modeToUse = nextPortal || portal;
    setActiveDept(deptId);
    const nextDept = DEPARTMENTS.find((item) => item.id === deptId);
    const nextSubs = nextDept ? (modeToUse === "BRAND_ORG" ? nextDept.brandWorkflows : nextDept.factoryWorkflows) : [];
    setOpenTabs(nextSubs.length > 0 ? [nextSubs[0].title] : []);
  }

  function handlePortalSwitch(nextPortal: PortalMode) {
    setPortal(nextPortal);
    const allowedDepts =
      nextPortal === "FACTORY_ORG"
        ? DEPARTMENTS.filter((item) => item.id !== "phygital_store")
        : DEPARTMENTS;
    const targetDept = allowedDepts.find((item) => item.id === currentDept.id) || allowedDepts[0];
    setActiveDept(targetDept.id);
    const nextSubs = nextPortal === "BRAND_ORG" ? targetDept.brandWorkflows : targetDept.factoryWorkflows;
    setOpenTabs(nextSubs.length > 0 ? [nextSubs[0].title] : []);
  }

  function toggleWorkflowTab(tabTitle: string) {
    if (tabTitle === "Algo Creative Studio" && openTabs.includes(tabTitle)) {
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("algowear:back-to-hub"));
      }
      return;
    }

    setOpenTabs((prev) => {
      if (prev.includes(tabTitle)) {
        return [];
      }
      return [tabTitle];
    });
  }

  function renderSingleTabBody(tabTitle: string) {
    const spec = workflows.find((w) => w.title === tabTitle);
    return (
      <div key={tabTitle} className={`rounded-xl border ${t.border} ${t.panel} p-4 space-y-4`}>
        <div className={`flex items-start justify-between gap-2 border-b ${t.border} pb-3`}>
          <div>
            <h3 className="text-sm font-bold">{tabTitle}</h3>
            {spec && <p className={`mt-0.5 text-xs ${t.muted}`}>{spec.summary} &middot; <strong>{spec.gateOrMetric}</strong></p>}
          </div>
          <button type="button" onClick={() => toggleWorkflowTab(tabTitle)} className={`rounded border ${t.border} px-2 py-1 text-[11px] font-semibold ${t.muted}`}>Close</button>
        </div>

        {tabTitle === "Algo Creative Studio" && <AlgoCreativeStudio isLightTheme={themeKey === "ivory_linen" || themeKey === "sandstone"} />}

        {tabTitle === "Team Video Conference & Chat Box (SW Network)" && (
          <TeamVideoChatNetworkUi organizationId={cleanOrgId} />
        )}

        {(tabTitle === "Design-to-Sale Funnel & All-India Watch" || tabTitle === "Code-Wise WIP & Loss-Leakage Ledger" || tabTitle === "Factory Floor Margin, Efficiency & Loss-Leakage Watch") && (
          <CxoProfitProtectionUi organizationId={cleanOrgId} selectedWorkflow={tabTitle} />
        )}

        {tabTitle === "Brand Elevation, Social Calendar, PR & Creator Seeding" && (
          <BrandElevationSocialPrUi organizationId={cleanOrgId} />
        )}

        {tabTitle === "Phygital Store & Per-SKU Electronic MRP Hangtags" && (
          <PhygitalStoreElectronicTagsUi organizationId={cleanOrgId} />
        )}

        {(tabTitle === "Pick-to-Light Bin LED & Inward/Outward Camera Logs" || tabTitle === "Finished Carton/Lot ASN, Gatepass & Dispatch Handover") && (
          <WarehousePickToLightCameraUi organizationId={cleanOrgId} selectedWorkflow={tabTitle} />
        )}

        {tabTitle === "Photoshoot & Omnichannel Cataloging" && (
          <PhotoshootOmnichannelCatalogUi organizationId={cleanOrgId} />
        )}

        {(tabTitle === "Fabric & Trims Nomination" || tabTitle === "Industrial Consumption & P3/P4 Costing" || tabTitle === "Factory Fabric & Trims PO + Raw Stock Ledger" || tabTitle === "Store — Fabric Store" || tabTitle === "Store — Trims Store") && (
          <FabricTrimsCostingUi organizationId={cleanOrgId} selectedWorkflow={tabTitle} />
        )}

        {(tabTitle === "Compliance-Gated PO Release" || tabTitle === "Buyer PO Acceptance, Mill T&A & Ex-Mill Tracking" || tabTitle === "Fabric 4-Point Roll QC" || tabTitle === "Inline/Interim DHU% & 1.2mm Metal Detector Gate" || tabTitle === "Sedex Pillar 4 & OEKO-TEX Audit Expiry Gate" || tabTitle === "FPT/GPT Lab Testing, AQL 2.5 Audit & Warehouse QC" || tabTitle === "Multi-Buyer LOT Allotment & Cutting Bundle QR" || tabTitle === "Code-Wise Production & LOT Milestone Watch") && (
          <PreProdFabricCuttingUi organizationId={cleanOrgId} selectedWorkflow={tabTitle} />
        )}

        {tabTitle === "Factory Operation" && <FactoryOperationUi organizationId={cleanOrgId} selectedWorkflow={tabTitle} />}
        {(tabTitle === "Fabric 4-Point Roll QC" || tabTitle === "Inline/Interim DHU% & 1.2mm Metal Detector Gate") && <QualityAuditUi organizationId={cleanOrgId} selectedWorkflow={tabTitle} />}
        {(tabTitle === "Vendor Line Allocation & LOT Capacity Watch" || tabTitle === "Machine Asset Registry & 20+ Machine Line Plan" || tabTitle === "Sewing Line WIP & SAM Telemetry" || tabTitle === "Factory & Mill Onboarding & Audit Status") && (
          <FactoryMachineLinePlanUi organizationId={cleanOrgId} selectedWorkflow={tabTitle} />
        )}

        {(tabTitle === "Finishing & Packing" || tabTitle === "Reverse Logistics RTO/CIR Grade A/B/C Triage") && (
          <PostSewingCartonUi organizationId={cleanOrgId} />
        )}

        {(tabTitle === "Brand Onboarding & Registration" || tabTitle === "Open-To-Buy & Assortment Mix" || tabTitle === "Mandatory Cost Approval Gate") && (
          <BrandOnboardingOtbGateUi organizationId={cleanOrgId} selectedWorkflow={tabTitle} />
        )}

        {(tabTitle === "30-Day STR, 3-Week 10% Slow-Mover Markdown & Replenishment" || tabTitle === "Single-Pool D2C, Marketplace & Q-Commerce Stock Sync") && cleanOrgId && (
          <DynamicStrReplenishmentUi organizationId={cleanOrgId} />
        )}

        {tabTitle === "Corporate Roster & Per-Seat + GPU Credit Token Billing" && (
          <HybridSeatGpuBillingUi organizationId={cleanOrgId} />
        )}

        {(tabTitle.includes("GST") || tabTitle.includes("AR/AP") || tabTitle.includes("Payroll") || tabTitle.includes("Supplier Payments") || tabTitle.includes("Roster")) && cleanOrgId && (
          <FinanceHrStrCommandCenter organizationId={cleanOrgId} selectedWorkflow={tabTitle} />
        )}

        {(tabTitle.includes("Trend") || tabTitle.includes("DNA") || tabTitle.includes("Vector") || tabTitle.includes("Tech Pack") || tabTitle.includes("Design Code") || tabTitle.includes("Sample") || tabTitle.includes("FG Code")) && (
          <UpstreamDesignPlmUi organizationId={cleanOrgId} selectedWorkflow={tabTitle} />
        )}
      </div>
    );
  }

  return (
    <div className={`f360-shell min-h-screen ${t.bg} ${t.text}`}>
      <style>{t.css}</style>
      <header className={`border-b ${t.border} ${t.panel} px-5 py-4`}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <BrandHeaderLogo
              headingClass={t.text}
              mutedClass={t.muted}
              borderClass={t.border}
              isDarkSurface={themeKey === "obsidian_emerald" || themeKey === "midnight_slate"}
            />
            <div className={`inline-flex items-center gap-1.5 rounded-lg border ${t.border} ${t.panel} px-2.5 py-1.5 text-xs shrink-0`}>
              <span aria-hidden="true" className="text-xs leading-none">&#128065;</span>
              <select
                aria-label="Theme Mode"
                value={themeKey}
                onChange={(e) => setThemeKey(e.target.value as ThemeKey)}
                className="bg-transparent text-xs font-semibold focus:outline-none"
              >
                {(Object.keys(DUAL_THEMES) as ThemeKey[]).map((k) => (
                  <option key={k} value={k} className="bg-white text-stone-900">{DUAL_THEMES[k].label}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/"
              className={`rounded-lg border ${t.border} ${t.panel} px-3 py-1.5 text-xs font-bold whitespace-nowrap transition hover:opacity-85`}
            >
              &larr; Toffee AI Co-Pilot
            </Link>
            <div className={`flex rounded-lg border ${t.border} ${t.panel} p-0.5 shrink-0`}>
              <button type="button" onClick={() => handlePortalSwitch("BRAND_ORG")} className={`rounded-md px-3 py-1.5 text-xs font-bold whitespace-nowrap ${portal === "BRAND_ORG" ? t.accent : t.muted}`}>Brand Portal</button>
              <button type="button" onClick={() => handlePortalSwitch("FACTORY_ORG")} className={`rounded-md px-3 py-1.5 text-xs font-bold whitespace-nowrap ${portal === "FACTORY_ORG" ? t.accent : t.muted}`}>Factory ERP/MES</button>
            </div>
            {orgs.length > 0 ? (
              <select value={organizationId} onChange={(e) => setOrganizationId(e.target.value)} className={`rounded-lg border ${t.border} ${t.panel} px-2.5 py-1.5 text-xs font-medium shrink-0`}>
                {orgs.map((o) => (<option key={o.id} value={o.id} className="bg-white text-stone-900">{o.name}</option>))}
              </select>
            ) : (
              <input value={organizationId} onChange={(e) => setOrganizationId(e.target.value)} placeholder="Org ID (optional)" className={`w-36 rounded-lg border ${t.border} ${t.panel} px-2.5 py-1.5 text-xs shrink-0`} />
            )}
          </div>
        </div>
        <nav className="mx-auto mt-3.5 flex max-w-7xl flex-wrap gap-1.5">
          {visibleDepartments.map((dept) => {
            const isCurrent = dept.id === activeDept;
            return (
              <button
                key={dept.id}
                type="button"
                onClick={() => handleSelectDept(dept.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${isCurrent ? t.accent : `border ${t.border} ${t.panel}`}`}
              >
                {dept.label}
              </button>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-7xl space-y-5 px-5 py-5">
        <div className={`rounded-xl border ${t.border} ${t.panel} p-4 space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className={`text-[11px] font-semibold uppercase ${t.muted}`}>{portal === "BRAND_ORG" ? "Brand Workspace" : "Factory Multi-Buyer Workspace"}</span>
              <h2 className="text-base font-bold">{currentDept.label}</h2>
            </div>
            <span className={`text-xs font-semibold ${t.muted}`}>Active Tab: {openTabs.length} / 1</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {workflows.map((wf) => {
              const isOpen = openTabs.includes(wf.title);
              return (
                <button
                  key={wf.title}
                  type="button"
                  role="tab"
                  aria-selected={isOpen}
                  onClick={() => toggleWorkflowTab(wf.title)}
                  className={`rounded-lg border ${t.border} ${isOpen ? t.accent : t.bg} px-3 py-1.5 text-xs font-semibold cursor-pointer transition`}
                >
                  {wf.title}
                </button>
              );
            })}
          </div>
        </div>

        {openTabs.length > 0 ? (
          <div className="grid grid-cols-1 gap-5">
            {openTabs.map((tabTitle) => renderSingleTabBody(tabTitle))}
          </div>
        ) : (
          <div className={`rounded-xl border ${t.border} ${t.panel} p-6 text-xs ${t.muted}`}>No tab body open. Click any tab above to open it.</div>
        )}
      </main>
      <ToffeeDepartmentPopup
        businessPortal={toffeeBusinessPortal}
        departmentLabel={currentDept.label}
        endpoint={activeToffeeEndpoint}
        organizationId={cleanOrgId}
        userRole="owner_ceo"
        suggestedPrompts={[
          `Summarize  status`,
          "Any HOLD, REJECT, or exception items?",
        ]}
      />
    </div>
  );
}