"use client";

import React, { useMemo, useState } from "react";
import {
  calculateFobCost,
  evaluateStrReplenishment,
} from "./fobCostingCalculator";

interface FobCostingStrPanelProps {
  selectedWorkflow?: string;
}

export default function FobCostingStrPanel({
  selectedWorkflow,
}: FobCostingStrPanelProps) {
  const [fabricGsm, setFabricGsm] = useState("240");
  const [fabricKg, setFabricKg] = useState("0.28");
  const [fabricRate, setFabricRate] = useState("540");
  const [wastagePct, setWastagePct] = useState("6");
  const [trimsCost, setTrimsCost] = useState("24");
  const [cmtCost, setCmtCost] = useState("68");
  const [printWashCost, setPrintWashCost] = useState("22");
  const [marginPct, setMarginPct] = useState("25");
  const [costApproved, setCostApproved] = useState(false);

  const [openingQty, setOpeningQty] = useState("200");
  const [soldQty, setSoldQty] = useState("42");
  const [weeksElapsed, setWeeksElapsed] = useState("3");
  const [currentPrice, setCurrentPrice] = useState("799");

  const fob = useMemo(
    () =>
      calculateFobCost({
        fabricGsm: Number(fabricGsm) || 240,
        fabricConsumptionKg: Number(fabricKg) || 0,
        fabricRatePerKgInr: Number(fabricRate) || 0,
        wastagePct: Number(wastagePct) || 0,
        trimsCostInr: Number(trimsCost) || 0,
        cmtCostInr: Number(cmtCost) || 0,
        printWashCostInr: Number(printWashCost) || 0,
        marginPct: Number(marginPct) || 0,
      }),
    [
      fabricGsm,
      fabricKg,
      fabricRate,
      wastagePct,
      trimsCost,
      cmtCost,
      printWashCost,
      marginPct,
    ]
  );

  const strDecision = useMemo(
    () =>
      evaluateStrReplenishment({
        openingQty: Number(openingQty) || 1,
        soldQty: Number(soldQty) || 0,
        weeksElapsed: Number(weeksElapsed) || 1,
        currentPriceInr: Number(currentPrice) || 0,
        unitCostInr: fob.landedUnitCostInr,
      }),
    [openingQty, soldQty, weeksElapsed, currentPrice, fob.landedUnitCostInr]
  );

  return (
    <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            {selectedWorkflow ||
              "FOB Costing Gate & 30-Day STR Markdown / Replenishment Engine"}
          </h2>
          <p className="text-xs text-slate-600">
            Tiruppur micro-batch unit costing, PO cost-gate sign-off, and
            3-week 10% slow-mover rule
          </p>
        </div>
        <span
          className={`rounded-lg px-3 py-1 text-xs font-bold ${
            costApproved
              ? "bg-emerald-700 text-white"
              : "bg-amber-200 text-amber-950"
          }`}
        >
          {costApproved ? "PO Gate: APPROVED" : "PO Gate: PENDING APPROVAL"}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-3 rounded-lg border border-slate-800 bg-slate-950 p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            1. Unit FOB Costing &amp; Approval Gate
          </h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Fabric GSM
              </label>
              <input
                type="number"
                value={fabricGsm}
                onChange={(e) => setFabricGsm(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Consumption (kg / pc)
              </label>
              <input
                type="number"
                step="0.01"
                value={fabricKg}
                onChange={(e) => setFabricKg(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Fabric Rate (₹ / kg)
              </label>
              <input
                type="number"
                value={fabricRate}
                onChange={(e) => setFabricRate(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Cut/Process Wastage (%)
              </label>
              <input
                type="number"
                value={wastagePct}
                onChange={(e) => setWastagePct(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Trims &amp; Labels (₹)
              </label>
              <input
                type="number"
                value={trimsCost}
                onChange={(e) => setTrimsCost(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                CMT Sewing Cost (₹)
              </label>
              <input
                type="number"
                value={cmtCost}
                onChange={(e) => setCmtCost(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Print / Wash (₹)
              </label>
              <input
                type="number"
                value={printWashCost}
                onChange={(e) => setPrintWashCost(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Target Margin (%)
              </label>
              <input
                type="number"
                value={marginPct}
                onChange={(e) => setMarginPct(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              />
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-900 p-3 text-xs space-y-1">
            <div className="flex justify-between text-slate-300">
              <span>Fabric + Wastage ({fabricGsm} GSM):</span>
              <span>₹{fob.totalFabricCostInr.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Landed Unit Cost:</span>
              <span className="font-semibold text-white">
                ₹{fob.landedUnitCostInr.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-emerald-300 font-bold pt-1 border-t border-slate-800">
              <span>Suggested FOB Quote:</span>
              <span>₹{fob.suggestedFobInr.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCostApproved((v) => !v)}
            className="w-full rounded-lg bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            {costApproved
              ? "Revoke Cost Gate Approval"
              : "Approve Costing Gate for PO Release"}
          </button>
        </div>

        <div className="space-y-3 rounded-lg border border-slate-800 bg-slate-950 p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400">
            2. 30-Day STR &amp; 3-Week Markdown / Replenishment
          </h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Opening Stock (pcs)
              </label>
              <input
                type="number"
                value={openingQty}
                onChange={(e) => setOpeningQty(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Units Sold to Date
              </label>
              <input
                type="number"
                value={soldQty}
                onChange={(e) => setSoldQty(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Weeks on Shelf
              </label>
              <input
                type="number"
                value={weeksElapsed}
                onChange={(e) => setWeeksElapsed(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Current Retail Price (₹)
              </label>
              <input
                type="number"
                value={currentPrice}
                onChange={(e) => setCurrentPrice(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
              />
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-900 p-3 text-xs space-y-1.5">
            <p className="font-bold text-amber-300">{strDecision.headline}</p>
            <p className="text-slate-300">
              Sell-Through Rate: <strong>{strDecision.strPct}%</strong> &bull;
              Action Price: <strong>₹{strDecision.recommendedPriceInr.toFixed(2)}</strong>
            </p>
            {strDecision.suggestedReorderQty > 0 && (
              <p className="text-emerald-300">
                Recommended Reorder Lot:{" "}
                <strong>{strDecision.suggestedReorderQty} units</strong>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}