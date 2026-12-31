export interface CircularKnitInput {
  gsm: number;
  fabricWidthCm?: number;
  patternAreaCm2?: number;
  wastagePct?: number;
  orderQty?: number;
  greigeBufferKg?: number;
}

export interface GarmentSamInput {
  totalSamMinutes: number;
  operators: number;
  shiftMinutes?: number;
  efficiencyPct?: number;
  orderQty?: number;
}

export interface FobCostingInput {
  fabricCostPerKg: number;
  fabricKgPerPiece: number;
  wastagePct?: number;
  trimsCostPerPiece?: number;
  samMinutes: number;
  costPerSamMinute: number;
  overheadPerPiece?: number;
  marginPct?: number;
  targetMrp?: number;
}

export interface OtbReplenishmentInput {
  currentStockUnits: number;
  soldUnitsInPeriod: number;
  periodDays: number;
  leadTimeDays: number;
  safetyStockDays?: number;
  targetStrPct?: number;
}

export interface D2cUnitEconomicsInput {
  mrp: number;
  discountPct?: number;
  gstPct?: number;
  marketplaceFeePct?: number;
  adSpendPct?: number;
  cogsPerPiece: number;
  shippingAndReturnPerPiece: number;
}

export function calcCircularKnitGSMAndConsumption(input: CircularKnitInput): string {
  const gsm = Math.max(50, input.gsm || 220);
  const widthCm = Math.max(40, input.fabricWidthCm || 180);
  const patternAreaCm2 = Math.max(500, input.patternAreaCm2 || 6200);
  const wastagePct = Math.max(0, input.wastagePct ?? 8);
  const orderQty = Math.max(1, input.orderQty || 500);
  const gramsPerLinearMeter = (gsm * widthCm) / 100;
  const netGrams = (patternAreaCm2 / 10000) * gsm;
  const grossGrams = netGrams * (1 + wastagePct / 100);
  const totalKg = (grossGrams * orderQty) / 1000;
  const totalMeters = (totalKg * 1000) / Math.max(1, gramsPerLinearMeter);
  const out = [
    "- **GSM & Yield:** " + gsm + " GSM @ " + widthCm + "cm = "
      + gramsPerLinearMeter.toFixed(1) + " g/lin m",
    "- **Per Piece:** " + netGrams.toFixed(1) + "g net -> "
      + grossGrams.toFixed(1) + "g gross (" + wastagePct + "% waste, "
      + patternAreaCm2.toLocaleString() + " cm2)",
    "- **Order Need (" + orderQty.toLocaleString() + " pcs):** "
      + totalKg.toFixed(2) + " kg (" + totalMeters.toFixed(1) + " m)",
  ];
  if (typeof input.greigeBufferKg === "number" && input.greigeBufferKg > 0) {
    const gapKg = Math.max(0, totalKg - input.greigeBufferKg);
    out.push("- **Greige Buffer:** "
      + input.greigeBufferKg.toFixed(2) + " kg stock | "
      + gapKg.toFixed(2) + " kg additional needed");
  }
  return out.join("\n");
}

export function calcGarmentSAMAndLineOutput(input: GarmentSamInput): string {
  const sam = Math.max(0.5, input.totalSamMinutes || 14);
  const ops = Math.max(1, input.operators || 25);
  const shiftMins = Math.max(60, input.shiftMinutes || 480);
  const effPct = Math.max(10, Math.min(100, input.efficiencyPct ?? 65));
  const dailyPcs = (ops * shiftMins * (effPct / 100)) / sam;
  const hourlyPcs = dailyPcs / (shiftMins / 60);
  const out = [
    "- **Line Output:** " + ops + " ops x " + shiftMins + "m x "
      + effPct + "% / " + sam.toFixed(2) + " SAM = "
      + Math.round(dailyPcs).toLocaleString() + " pcs/day ("
      + hourlyPcs.toFixed(1) + " pcs/hr)",
  ];
  if (typeof input.orderQty === "number" && input.orderQty > 0 && dailyPcs > 0) {
    const days = input.orderQty / dailyPcs;
    out.push("- **Sewing Days (" + input.orderQty.toLocaleString() + " pcs):** "
      + days.toFixed(1) + " days");
  }
  return out.join("\n");
}

export function calcFOBToLandedRetailMargin(input: FobCostingInput): string {
  const rate = Math.max(0, input.fabricCostPerKg || 420);
  const kg = Math.max(0, input.fabricKgPerPiece || 0.28);
  const waste = Math.max(0, input.wastagePct ?? 8);
  const trims = Math.max(0, input.trimsCostPerPiece ?? 35);
  const sam = Math.max(0, input.samMinutes || 14);
  const samRate = Math.max(0, input.costPerSamMinute || 2.5);
  const ovh = Math.max(0, input.overheadPerPiece ?? 20);
  const margin = Math.max(0, Math.min(80, input.marginPct ?? 18));
  const grossKg = kg * (1 + waste / 100);
  const fabCost = grossKg * rate;
  const cmCost = sam * samRate;
  const totalCost = fabCost + trims + cmCost + ovh;
  const fob = margin < 100 ? totalCost / (1 - margin / 100) : totalCost;
  const out = [
    "- **Fabric / Pc:** " + grossKg.toFixed(3) + " kg @ Rs "
      + rate.toFixed(2) + "/kg = Rs " + fabCost.toFixed(2),
    "- **CM + Trims + Ovh:** CM Rs " + cmCost.toFixed(2)
      + " + Trims Rs " + trims.toFixed(2)
      + " + Ovh Rs " + ovh.toFixed(2),
    "- **Cost -> FOB (" + margin + "%):** Rs "
      + totalCost.toFixed(2) + " -> Rs " + fob.toFixed(2) + "/pc",
  ];
  if (typeof input.targetMrp === "number" && input.targetMrp > 0 && fob > 0) {
    out.push("- **MRP/FOB Multiple:** "
      + (input.targetMrp / fob).toFixed(2) + "x (MRP Rs "
      + input.targetMrp.toFixed(0) + ")");
  }
  return out.join("\n");
}

export function calcOTBAndSTRReplenishment(input: OtbReplenishmentInput): string {
  const stock = Math.max(0, input.currentStockUnits || 0);
  const sold = Math.max(0, input.soldUnitsInPeriod || 0);
  const days = Math.max(1, input.periodDays || 30);
  const lead = Math.max(1, input.leadTimeDays || 21);
  const safety = Math.max(0, input.safetyStockDays ?? 7);
  const vel = sold / days;
  const opening = stock + sold;
  const str = opening > 0 ? (sold / opening) * 100 : 0;
  const rop = Math.ceil(vel * (lead + safety));
  const reorder = Math.max(0, rop - stock);
  return [
    "- **STR & Velocity:** " + str.toFixed(1) + "% STR ("
      + sold + "/" + opening + " over " + days + "d) | "
      + vel.toFixed(2) + " units/day",
    "- **Reorder Point (" + (lead + safety) + "d):** "
      + rop + " units | **OTB Reorder:** " + reorder + " units",
  ].join("\n");
}

export function calcD2CUnitEconomics(input: D2cUnitEconomicsInput): string {
  const mrp = Math.max(1, input.mrp || 1499);
  const disc = Math.max(0, Math.min(90, input.discountPct ?? 30));
  const gst = Math.max(0, input.gstPct ?? (mrp > 1000 ? 12 : 5));
  const fee = Math.max(0, input.marketplaceFeePct ?? 22);
  const ads = Math.max(0, input.adSpendPct ?? 10);
  const cogs = Math.max(0, input.cogsPerPiece || 320);
  const ship = Math.max(0, input.shippingAndReturnPerPiece || 120);
  const asp = mrp * (1 - disc / 100);
  const gstAmt = asp - asp / (1 + gst / 100);
  const netSales = asp - gstAmt;
  const feeAmt = netSales * (fee / 100);
  const adAmt = asp * (ads / 100);
  const cm2 = netSales - cogs - feeAmt - adAmt - ship;
  const cmPct = netSales > 0 ? (cm2 / netSales) * 100 : 0;
  return [
    "- **ASP & Net Sales:** Rs " + asp.toFixed(2)
      + " ASP (" + disc + "% off Rs " + mrp + ") | Net Rs "
      + netSales.toFixed(2) + " after " + gst + "% GST",
    "- **Deductions:** COGS Rs " + cogs.toFixed(2)
      + " | Fee Rs " + feeAmt.toFixed(2)
      + " | Ads Rs " + adAmt.toFixed(2)
      + " | Ship/RTO Rs " + ship.toFixed(2),
    "- **Net CM2:** Rs " + cm2.toFixed(2) + "/pc ("
      + cmPct.toFixed(1) + "%)",
  ].join("\n");
}

function pickNum(text: string, re: RegExp, fallback: number): number {
  const m = text.match(re);
  if (!m || !m[1]) return fallback;
  const n = Number(m[1].replace(/,/g, ""));
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function runAutoCalculatorContext(query: string): string {
  const q = query.toLowerCase();
  const blocks: string[] = [];
  if (/\bgsm\b|\bknitting\b|\bfabric consumption\b|\bgreige\b|\bterry\b|\bjersey\b/.test(q)) {
    blocks.push("### Circular Knit GSM & Consumption\n" + calcCircularKnitGSMAndConsumption({
      gsm: pickNum(q, /(\d{2,3})\s*gsm/i, 240),
      wastagePct: pickNum(q, /(\d+(?:\.\d+)?)\s*%\s*(?:wastage|waste)/i, 8),
      orderQty: pickNum(q, /(\d[\d,]*)\s*(?:pcs|pieces|units)\b/i, 500),
    }));
  }
  if (/\bsam\b|\bsmv\b|\bline output\b|\bline balancing\b|\boperators?\b|\befficiency\b/.test(q)) {
    blocks.push("### Sewing Line SAM & Output\n" + calcGarmentSAMAndLineOutput({
      totalSamMinutes: pickNum(q, /(\d+(?:\.\d+)?)\s*(?:sam|smv|mins?)\b/i, 14),
      operators: pickNum(q, /(\d+)\s*operators?\b/i, 25),
      efficiencyPct: pickNum(q, /(\d+(?:\.\d+)?)\s*%\s*(?:eff|efficiency)/i, 65),
      orderQty: pickNum(q, /(\d[\d,]*)\s*(?:pcs|pieces|units|order)\b/i, 1500),
    }));
  }
  if (/\bfob\b|\bcmt\b|\bcosting\b|\bmargin\b|\bwastage\b/.test(q)) {
    blocks.push("### FOB Costing & Margin\n" + calcFOBToLandedRetailMargin({
      fabricCostPerKg: pickNum(q, /(?:rs\.?|inr)\s*(\d+(?:\.\d+)?)\s*(?:\/kg|per\s*kg)/i, 420),
      fabricKgPerPiece: pickNum(q, /(\d+(?:\.\d+)?)\s*kg(?:\s*\/|\s*per|\s*fabric)/i, 0.28),
      trimsCostPerPiece: 35,
      samMinutes: pickNum(q, /(\d+(?:\.\d+)?)\s*(?:sam|smv|mins?)\b/i, 14),
      costPerSamMinute: 2.5,
      targetMrp: pickNum(q, /(?:mrp|price)\s*(?:of|at|rs\.?|inr)?\s*(\d[\d,]*)/i, 1499),
    }));
  }
  if (/\botb\b|\bstr\b|\bsell[- ]through\b|\breplenish|\breorder\b|\brto\b|\bunit economics\b|\basp\b/.test(q)) {
    const mrp = pickNum(q, /(?:mrp|price)\s*(?:of|at|rs\.?|inr)?\s*(\d[\d,]*)/i, 1499);
    blocks.push("### STR / OTB & Unit Economics\n"
      + calcOTBAndSTRReplenishment({
          currentStockUnits: pickNum(q, /(\d[\d,]*)\s*(?:stock|units\s*in\s*stock|inventory)\b/i, 400),
          soldUnitsInPeriod: pickNum(q, /(\d[\d,]*)\s*(?:sold|sales|units\s*sold)\b/i, 300),
          periodDays: 30,
          leadTimeDays: 21,
        })
      + "\n"
      + calcD2CUnitEconomics({
          mrp,
          cogsPerPiece: 320,
          shippingAndReturnPerPiece: 120,
        }));
  }
  return blocks.join("\n\n");
}