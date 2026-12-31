export interface FobCostInputs {
  fabricGsm: number;
  fabricConsumptionKg: number;
  fabricRatePerKgInr: number;
  wastagePct: number;
  trimsCostInr: number;
  cmtCostInr: number;
  printWashCostInr: number;
  marginPct: number;
}

export interface FobCostBreakdown {
  netFabricCostInr: number;
  wastageCostInr: number;
  totalFabricCostInr: number;
  landedUnitCostInr: number;
  suggestedFobInr: number;
  grossMarginPerUnitInr: number;
}

export interface StrReplenishmentInputs {
  openingQty: number;
  soldQty: number;
  weeksElapsed: number;
  currentPriceInr: number;
  unitCostInr: number;
}

export interface StrReplenishmentDecision {
  strPct: number;
  action: "REPLENISH_FAST_SELLER" | "APPLY_10PCT_MARKDOWN" | "HOLD_MONITOR";
  headline: string;
  recommendedPriceInr: number;
  suggestedReorderQty: number;
}

export function calculateFobCost(inputs: FobCostInputs): FobCostBreakdown {
  const netFabricCostInr = Math.max(0, inputs.fabricConsumptionKg) * Math.max(0, inputs.fabricRatePerKgInr);
  const wasteRate = Math.max(0, inputs.wastagePct) / 100;
  const wastageCostInr = netFabricCostInr * wasteRate;
  const totalFabricCostInr = netFabricCostInr + wastageCostInr;

  const landedUnitCostInr =
    totalFabricCostInr +
    Math.max(0, inputs.trimsCostInr) +
    Math.max(0, inputs.cmtCostInr) +
    Math.max(0, inputs.printWashCostInr);

  const clampedMargin = Math.min(0.85, Math.max(0, inputs.marginPct / 100));
  const suggestedFobInr =
    clampedMargin < 0.85 ? landedUnitCostInr / (1 - clampedMargin) : landedUnitCostInr;
  const grossMarginPerUnitInr = suggestedFobInr - landedUnitCostInr;

  return {
    netFabricCostInr: Number(netFabricCostInr.toFixed(2)),
    wastageCostInr: Number(wastageCostInr.toFixed(2)),
    totalFabricCostInr: Number(totalFabricCostInr.toFixed(2)),
    landedUnitCostInr: Number(landedUnitCostInr.toFixed(2)),
    suggestedFobInr: Number(suggestedFobInr.toFixed(2)),
    grossMarginPerUnitInr: Number(grossMarginPerUnitInr.toFixed(2)),
  };
}

export function evaluateStrReplenishment(
  inputs: StrReplenishmentInputs
): StrReplenishmentDecision {
  const safeOpening = Math.max(1, inputs.openingQty);
  const safeSold = Math.max(0, inputs.soldQty);
  const strPct = Number(((safeSold / safeOpening) * 100).toFixed(1));

  if (strPct >= 45) {
    const suggestedReorderQty = Math.max(50, Math.round(safeSold * 0.75));
    return {
      strPct,
      action: "REPLENISH_FAST_SELLER",
      headline: `Fast Seller (${strPct}% STR) -> Trigger ${suggestedReorderQty}-unit micro-batch replenishment`,
      recommendedPriceInr: inputs.currentPriceInr,
      suggestedReorderQty,
    };
  }

  if (inputs.weeksElapsed >= 3 && strPct < 25) {
    const discountedPrice = Number((inputs.currentPriceInr * 0.9).toFixed(2));
    return {
      strPct,
      action: "APPLY_10PCT_MARKDOWN",
      headline: `3-Week Slow Mover (${strPct}% STR) -> Apply mandatory 10% markdown`,
      recommendedPriceInr: Math.max(inputs.unitCostInr, discountedPrice),
      suggestedReorderQty: 0,
    };
  }

  return {
    strPct,
    action: "HOLD_MONITOR",
    headline: `On-Watch (${strPct}% STR at Week ${inputs.weeksElapsed}) -> Hold price & monitor 30-day STR`,
    recommendedPriceInr: inputs.currentPriceInr,
    suggestedReorderQty: 0,
  };
}