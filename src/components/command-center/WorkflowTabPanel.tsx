"use client";

import React from "react";
import UpstreamDesignPlmUi from "../UpstreamDesignPlmUi";
import AlgoCreativeStudio from "../creative-studio/AlgoCreativeStudio";
import PreProdFabricCuttingUi from "../PreProdFabricCuttingUi";
import PostSewingCartonUi from "../PostSewingCartonUi";
import DynamicStrReplenishmentUi from "../DynamicStrReplenishmentUi";
import FinanceHrStrCommandCenter from "../FinanceHrStrCommandCenter";
import BrandOnboardingOtbGateUi from "../BrandOnboardingOtbGateUi";
import FabricTrimsCostingUi from "../FabricTrimsCostingUi";
import FobCostingStrPanel from "../ops-features/FobCostingStrPanel";
import * as FactoryOpModule from "../factory-ops/FactoryOperationUi";
import QualityAuditUi from "../factory-ops/QualityAuditUi";
import FactoryMachineLinePlanUi from "../FactoryMachineLinePlanUi";
import PhotoshootOmnichannelCatalogUi from "../PhotoshootOmnichannelCatalogUi";
import WarehousePickToLightCameraUi from "../WarehousePickToLightCameraUi";
import PhygitalStoreElectronicTagsUi from "../PhygitalStoreElectronicTagsUi";
import BrandElevationSocialPrUi from "../BrandElevationSocialPrUi";
import CxoProfitProtectionUi from "../CxoProfitProtectionUi";
import TeamVideoChatNetworkUi from "../TeamVideoChatNetworkUi";
import HybridSeatGpuBillingUi from "../HybridSeatGpuBillingUi";
import { DualTheme } from "./commandCenterThemes";
import { WorkflowTabSpec } from "./commandCenterDepartments";

const FactoryOperationUi: React.ComponentType<any> =
  (FactoryOpModule as any).default ||
  (FactoryOpModule as any).FactoryOperationUi ||
  (() => null);

interface WorkflowTabPanelProps {
  tabTitle: string;
  spec?: WorkflowTabSpec;
  t: DualTheme;
  isLightSurface: boolean;
  cleanOrgId: string;
  onClose: (tabTitle: string) => void;
}

export default function WorkflowTabPanel({
  tabTitle,
  spec,
  t,
  isLightSurface,
  cleanOrgId,
  onClose,
}: WorkflowTabPanelProps) {
  return (
    <div
      className={`rounded-xl border ${t.border} ${t.panel} p-4 space-y-4`}
    >
      <div
        className={`flex items-start justify-between gap-2 border-b ${t.border} pb-3`}
      >
        <div>
          <h3 className="text-sm font-bold">{tabTitle}</h3>
          {spec && (
            <p className={`mt-0.5 text-xs ${t.muted}`}>
              {spec.summary} &middot; <strong>{spec.gateOrMetric}</strong>
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => onClose(tabTitle)}
          className={`rounded border ${t.border} px-2 py-1 text-[11px] font-semibold ${t.muted}`}
        >
          Close
        </button>
      </div>

      {tabTitle === "Algo Creative Studio" && (
        <AlgoCreativeStudio isLightTheme={isLightSurface} />
      )}

      {tabTitle === "Team Video Conference & Chat Box (SW Network)" && (
        <TeamVideoChatNetworkUi organizationId={cleanOrgId} />
      )}

      {(tabTitle === "Design-to-Sale Funnel & All-India Watch" ||
        tabTitle === "Code-Wise WIP & Loss-Leakage Ledger" ||
        tabTitle ===
          "Factory Floor Margin, Efficiency & Loss-Leakage Watch") && (
        <CxoProfitProtectionUi
          organizationId={cleanOrgId}
          selectedWorkflow={tabTitle}
        />
      )}

      {tabTitle ===
        "Brand Elevation, Social Calendar, PR & Creator Seeding" && (
        <BrandElevationSocialPrUi organizationId={cleanOrgId} />
      )}

      {tabTitle === "Phygital Store & Per-SKU Electronic MRP Hangtags" && (
        <PhygitalStoreElectronicTagsUi organizationId={cleanOrgId} />
      )}

      {(tabTitle === "Pick-to-Light Bin LED & Inward/Outward Camera Logs" ||
        tabTitle ===
          "Finished Carton/Lot ASN, Gatepass & Dispatch Handover") && (
        <WarehousePickToLightCameraUi
          organizationId={cleanOrgId}
          selectedWorkflow={tabTitle}
        />
      )}

      {tabTitle === "Photoshoot & Omnichannel Cataloging" && (
        <PhotoshootOmnichannelCatalogUi organizationId={cleanOrgId} />
      )}

      {(tabTitle === "Fabric & Trims Nomination" ||
        tabTitle === "Industrial Consumption & P3/P4 Costing" ||
        tabTitle === "Factory Fabric & Trims PO + Raw Stock Ledger" ||
        tabTitle === "Store — Fabric Store" ||
        tabTitle === "Store — Trims Store") && (
        <FabricTrimsCostingUi
          organizationId={cleanOrgId}
          selectedWorkflow={tabTitle}
        />
      )}

      {(tabTitle === "Mandatory Cost Approval Gate" ||
        tabTitle ===
          "30-Day STR, 3-Week 10% Slow-Mover Markdown & Replenishment") && (
        <FobCostingStrPanel selectedWorkflow={tabTitle} />
      )}

      {(tabTitle === "Compliance-Gated PO Release" ||
        tabTitle === "Buyer PO Acceptance, Mill T&A & Ex-Mill Tracking" ||
        tabTitle === "Fabric 4-Point Roll QC" ||
        tabTitle === "Inline/Interim DHU% & 1.2mm Metal Detector Gate" ||
        tabTitle === "Sedex Pillar 4 & OEKO-TEX Audit Expiry Gate" ||
        tabTitle === "FPT/GPT Lab Testing, AQL 2.5 Audit & Warehouse QC" ||
        tabTitle === "Multi-Buyer LOT Allotment & Cutting Bundle QR" ||
        tabTitle === "Code-Wise Production & LOT Milestone Watch") && (
        <PreProdFabricCuttingUi
          organizationId={cleanOrgId}
          selectedWorkflow={tabTitle}
        />
      )}

      {tabTitle === "Factory Operation" && (
        <FactoryOperationUi
          organizationId={cleanOrgId}
          selectedWorkflow={tabTitle}
        />
      )}

      {(tabTitle === "Fabric 4-Point Roll QC" ||
        tabTitle === "Inline/Interim DHU% & 1.2mm Metal Detector Gate") && (
        <QualityAuditUi
          organizationId={cleanOrgId}
          selectedWorkflow={tabTitle}
        />
      )}

      {(tabTitle === "Vendor Line Allocation & LOT Capacity Watch" ||
        tabTitle === "Machine Asset Registry & 20+ Machine Line Plan" ||
        tabTitle === "Sewing Line WIP & SAM Telemetry" ||
        tabTitle === "Factory & Mill Onboarding & Audit Status") && (
        <FactoryMachineLinePlanUi
          organizationId={cleanOrgId}
          selectedWorkflow={tabTitle}
        />
      )}

      {(tabTitle === "Finishing & Packing" ||
        tabTitle === "Reverse Logistics RTO/CIR Grade A/B/C Triage") && (
        <PostSewingCartonUi organizationId={cleanOrgId} />
      )}

      {(tabTitle === "Brand Onboarding & Registration" ||
        tabTitle === "Open-To-Buy & Assortment Mix" ||
        tabTitle === "Mandatory Cost Approval Gate") && (
        <BrandOnboardingOtbGateUi
          organizationId={cleanOrgId}
          selectedWorkflow={tabTitle}
        />
      )}

      {(tabTitle ===
        "30-Day STR, 3-Week 10% Slow-Mover Markdown & Replenishment" ||
        tabTitle ===
          "Single-Pool D2C, Marketplace & Q-Commerce Stock Sync") &&
        cleanOrgId && <DynamicStrReplenishmentUi organizationId={cleanOrgId} />}

      {tabTitle ===
        "Corporate Roster & Per-Seat + GPU Credit Token Billing" && (
        <HybridSeatGpuBillingUi organizationId={cleanOrgId} />
      )}

      {(tabTitle.includes("GST") ||
        tabTitle.includes("AR/AP") ||
        tabTitle.includes("Payroll") ||
        tabTitle.includes("Supplier Payments") ||
        tabTitle.includes("Roster")) &&
        cleanOrgId && (
          <FinanceHrStrCommandCenter
            organizationId={cleanOrgId}
            selectedWorkflow={tabTitle}
          />
        )}

      {(tabTitle.includes("Trend") ||
        tabTitle.includes("DNA") ||
        tabTitle.includes("Vector") ||
        tabTitle.includes("Tech Pack") ||
        tabTitle.includes("Design Code") ||
        tabTitle.includes("Sample") ||
        tabTitle.includes("FG Code")) && (
        <UpstreamDesignPlmUi
          organizationId={cleanOrgId}
          selectedWorkflow={tabTitle}
        />
      )}
    </div>
  );
}