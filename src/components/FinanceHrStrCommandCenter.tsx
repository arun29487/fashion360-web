"use client";

import React, { useMemo, useState } from "react";

interface Props {
  organizationId: string;
  selectedWorkflow?: string;
}

interface RosterMember {
  empCode: string;
  name: string;
  unit: "Tiruppur Factory" | "Bengaluru HQ";
  payModel: "Piece-Rate / CMT" | "Shift Attendance" | "Monthly Salaried";
  role: string;
  shiftOrDept: string;
  daysOrPcs: string;
  netPayable: string;
  status: "Approved" | "Pending Audit";
}

interface InvoiceOrSettlementRow {
  refNo: string;
  party: string;
  category: string;
  amount: string;
  gateStatus: "3-Way Matched" | "UTR Settled" | "SLA Hold";
}

const INITIAL_ROSTER: RosterMember[] = [
  {
    empCode: "FAC-101",
    name: "R. Murugan",
    unit: "Tiruppur Factory",
    payModel: "Piece-Rate / CMT",
    role: "Senior Overlock & Flatlock Tailor",
    shiftOrDept: "Line-01 • Shift A",
    daysOrPcs: "1,140 pcs",
    netPayable: "₹28,500",
    status: "Approved",
  },
  {
    empCode: "FAC-104",
    name: "S. Kavitha",
    unit: "Tiruppur Factory",
    payModel: "Shift Attendance",
    role: "Inline & Roving QC Inspector",
    shiftOrDept: "Quality • Shift A",
    daysOrPcs: "26 / 26 days",
    netPayable: "₹22,400",
    status: "Approved",
  },
  {
    empCode: "FAC-109",
    name: "K. Senthil",
    unit: "Tiruppur Factory",
    payModel: "Piece-Rate / CMT",
    role: "Layer Cutting & Bundle QR Lead",
    shiftOrDept: "Cutting Floor • Shift A",
    daysOrPcs: "1,480 pcs",
    netPayable: "₹26,200",
    status: "Pending Audit",
  },
  {
    empCode: "CORP-01",
    name: "Akshay Gupta",
    unit: "Bengaluru HQ",
    payModel: "Monthly Salaried",
    role: "Chief Operating Officer (COO)",
    shiftOrDept: "Supply Chain & Ops",
    daysOrPcs: "30 / 30 days",
    netPayable: "₹1,45,000",
    status: "Approved",
  },
  {
    empCode: "CORP-02",
    name: "Niranch K",
    unit: "Bengaluru HQ",
    payModel: "Monthly Salaried",
    role: "Chief Technology Officer (CTO)",
    shiftOrDept: "Fashion 360 AI & Cloud",
    daysOrPcs: "30 / 30 days",
    netPayable: "₹1,45,000",
    status: "Approved",
  },
];

const INITIAL_FINANCE_LEDGER: InvoiceOrSettlementRow[] = [
  {
    refNo: "INV-TPR-2026-088",
    party: "Sri Amman Compacting & Dyeing Mills",
    category: "Fabric Mill GST Bill (3-Way PO + GRN)",
    amount: "₹1,84,500",
    gateStatus: "3-Way Matched",
  },
  {
    refNo: "EWB-2910485712",
    party: "Tiruppur Hub -> BLR Consolidation Warehouse",
    category: "Inter-State E-Way Bill & Outward Gatepass",
    amount: "₹3,42,000",
    gateStatus: "3-Way Matched",
  },
  {
    refNo: "UTR-MYN-9948210",
    party: "Myntra House-Brand Settlement Cycle",
    category: "Marketplace Payout & SLA Audit",
    amount: "₹4,18,900",
    gateStatus: "UTR Settled",
  },
  {
    refNo: "INV-TRM-2026-041",
    party: "KPR Elastics & Woven Labels",
    category: "Trims Vendor GST Invoice",
    amount: "₹36,200",
    gateStatus: "SLA Hold",
  },
];

export default function FinanceHrStrCommandCenter({
  organizationId,
  selectedWorkflow = "",
}: Props) {
  const isHrMode = useMemo(() => {
    const w = selectedWorkflow.toLowerCase();
    return w.includes("payroll") || w.includes("roster") || w.includes("hr");
  }, [selectedWorkflow]);

  const isFactoryRoster = useMemo(() => {
    return selectedWorkflow.toLowerCase().includes("factory");
  }, [selectedWorkflow]);

  const [roster, setRoster] = useState<RosterMember[]>(INITIAL_ROSTER);
  const [unitFilter, setUnitFilter] = useState<"ALL" | "Tiruppur Factory" | "Bengaluru HQ">(
    isFactoryRoster ? "Tiruppur Factory" : "ALL"
  );
  const [empName, setEmpName] = useState("");
  const [empRole, setEmpRole] = useState("");
  const [empUnit, setEmpUnit] = useState<"Tiruppur Factory" | "Bengaluru HQ">(
    isFactoryRoster ? "Tiruppur Factory" : "Bengaluru HQ"
  );
  const [empPayModel, setEmpPayModel] = useState<
    "Piece-Rate / CMT" | "Shift Attendance" | "Monthly Salaried"
  >(isFactoryRoster ? "Piece-Rate / CMT" : "Monthly Salaried");
  const [empPayAmount, setEmpPayAmount] = useState("₹24,000");
  const [payrollRunBanner, setPayrollRunBanner] = useState<string | null>(null);

  const [ledger, setLedger] = useState<InvoiceOrSettlementRow[]>(INITIAL_FINANCE_LEDGER);

  const visibleRoster = useMemo(() => {
    if (unitFilter === "ALL") return roster;
    return roster.filter((r) => r.unit === unitFilter);
  }, [roster, unitFilter]);

  function handleAddRosterMember(e: React.FormEvent) {
    e.preventDefault();
    if (!empName.trim()) return;
    const prefix = empUnit === "Tiruppur Factory" ? "FAC" : "CORP";
    const nextCode = `${prefix}-${110 + roster.length}`;
    setRoster((prev) => [
      {
        empCode: nextCode,
        name: empName.trim(),
        unit: empUnit,
        payModel: empPayModel,
        role: empRole.trim() || "Operations Specialist",
        shiftOrDept: empUnit === "Tiruppur Factory" ? "Line-02 • Shift A" : "Bengaluru HQ",
        daysOrPcs: empPayModel === "Piece-Rate / CMT" ? "850 pcs" : "26 / 26 days",
        netPayable: empPayAmount.trim() || "₹24,000",
        status: "Approved",
      },
      ...prev,
    ]);
    setEmpName("");
    setEmpRole("");
  }

  function handleApproveAllPayroll() {
    setRoster((prev) => prev.map((row) => ({ ...row, status: "Approved" })));
    setPayrollRunBanner(
      `Monthly Payroll Locked & Approved for ${visibleRoster.length} active staff (Org: ${
        organizationId ? organizationId.slice(0, 8) : "Fashion 360"
      }).`
    );
  }

  function handleReleaseHold(refNo: string) {
    setLedger((prev) =>
      prev.map((item) =>
        item.refNo === refNo ? { ...item, gateStatus: "3-Way Matched" } : item
      )
    );
  }

  if (isHrMode) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 p-4">
          <div>
            <div className="text-sm font-bold">
              {selectedWorkflow || "Workforce Roster & Monthly Payroll"}
            </div>
            <p className="text-xs opacity-75">
              Dual-track HR payroll: Tiruppur factory piece-rate/shift floor roster &amp; Bengaluru HQ salaried team.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(["ALL", "Tiruppur Factory", "Bengaluru HQ"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setUnitFilter(tab)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  unitFilter === tab ? "bg-[#2f4538] text-white" : ""
                }`}
              >
                {tab === "ALL" ? "All Units" : tab}
              </button>
            ))}
            <button
              type="button"
              onClick={handleApproveAllPayroll}
              className="rounded-lg bg-[#2f4538] px-3.5 py-1.5 text-xs font-bold text-white"
            >
              Approve &amp; Lock Monthly Payroll
            </button>
          </div>
        </div>

        {payrollRunBanner && (
          <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900">
            {payrollRunBanner}
          </div>
        )}

        <form
          onSubmit={handleAddRosterMember}
          className="grid grid-cols-1 gap-2.5 rounded-xl border border-stone-200 p-4 sm:grid-cols-5"
        >
          <input
            value={empName}
            onChange={(e) => setEmpName(e.target.value)}
            placeholder="Employee / Tailor Name"
            className="rounded-lg border px-3 py-2 text-xs"
          />
          <input
            value={empRole}
            onChange={(e) => setEmpRole(e.target.value)}
            placeholder="Role (e.g., Overlock Tailor)"
            className="rounded-lg border px-3 py-2 text-xs"
          />
          <select
            value={empUnit}
            onChange={(e) =>
              setEmpUnit(e.target.value as "Tiruppur Factory" | "Bengaluru HQ")
            }
            className="rounded-lg border px-3 py-2 text-xs"
          >
            <option value="Tiruppur Factory">Tiruppur Factory</option>
            <option value="Bengaluru HQ">Bengaluru HQ</option>
          </select>
          <select
            value={empPayModel}
            onChange={(e) =>
              setEmpPayModel(
                e.target.value as
                  | "Piece-Rate / CMT"
                  | "Shift Attendance"
                  | "Monthly Salaried"
              )
            }
            className="rounded-lg border px-3 py-2 text-xs"
          >
            <option value="Piece-Rate / CMT">Piece-Rate / CMT</option>
            <option value="Shift Attendance">Shift Attendance</option>
            <option value="Monthly Salaried">Monthly Salaried</option>
          </select>
          <div className="flex gap-2">
            <input
              value={empPayAmount}
              onChange={(e) => setEmpPayAmount(e.target.value)}
              placeholder="Net Pay"
              className="w-24 rounded-lg border px-2.5 py-2 text-xs font-mono"
            />
            <button
              type="submit"
              className="flex-1 rounded-lg bg-[#2f4538] px-3 py-2 text-xs font-bold text-white"
            >
              + Add
            </button>
          </div>
        </form>

        <div className="overflow-x-auto rounded-xl border border-stone-200">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-stone-200 font-bold uppercase opacity-75">
              <tr>
                <th className="px-3 py-2.5">Code</th>
                <th className="px-3 py-2.5">Name &amp; Role</th>
                <th className="px-3 py-2.5">Unit / Pay Model</th>
                <th className="px-3 py-2.5">Output / Attendance</th>
                <th className="px-3 py-2.5">Net Payroll</th>
                <th className="px-3 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {visibleRoster.map((row) => (
                <tr key={row.empCode}>
                  <td className="px-3 py-2.5 font-mono font-bold">{row.empCode}</td>
                  <td className="px-3 py-2.5">
                    <div className="font-bold">{row.name}</div>
                    <div className="opacity-75">
                      {row.role} · {row.shiftOrDept}
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <div>{row.unit}</div>
                    <div className="opacity-75">{row.payModel}</div>
                  </td>
                  <td className="px-3 py-2.5 font-mono">{row.daysOrPcs}</td>
                  <td className="px-3 py-2.5 font-mono font-bold">{row.netPayable}</td>
                  <td className="px-3 py-2.5">
                    <span
                      className={`rounded px-2 py-0.5 font-semibold ${
                        row.status === "Approved"
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 p-4">
        <div>
          <div className="text-sm font-bold">
            {selectedWorkflow || "GST Invoicing, 3-Way Match & Bank UTR Settlement"}
          </div>
          <p className="text-xs opacity-75">
            Verifies PO vs. GRN/Gatepass vs. GST Invoice before vendor payout and tracks marketplace UTR settlements.
          </p>
        </div>
        <span className="rounded-lg border px-3 py-1 text-xs font-bold">
          3-Way Match Gate Active
        </span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-stone-200">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-stone-200 font-bold uppercase opacity-75">
            <tr>
              <th className="px-3 py-2.5">Reference</th>
              <th className="px-3 py-2.5">Counterparty</th>
              <th className="px-3 py-2.5">Ledger Type</th>
              <th className="px-3 py-2.5">Amount</th>
              <th className="px-3 py-2.5">Gate Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {ledger.map((item) => (
              <tr key={item.refNo}>
                <td className="px-3 py-2.5 font-mono font-bold">{item.refNo}</td>
                <td className="px-3 py-2.5 font-semibold">{item.party}</td>
                <td className="px-3 py-2.5 opacity-80">{item.category}</td>
                <td className="px-3 py-2.5 font-mono font-bold">{item.amount}</td>
                <td className="px-3 py-2.5">
                  {item.gateStatus === "SLA Hold" ? (
                    <button
                      type="button"
                      onClick={() => handleReleaseHold(item.refNo)}
                      className="rounded bg-amber-100 px-2.5 py-1 font-semibold text-amber-900"
                    >
                      SLA Hold · Click to Verify 3-Way Match
                    </button>
                  ) : (
                    <span className="rounded bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-900">
                      {item.gateStatus}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}