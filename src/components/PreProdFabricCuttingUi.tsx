"use client";
import { f360Label } from "../lib/fashion360Labels";

import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface PreProdFabricCuttingUiProps {
  organizationId: string;
  selectedWorkflow?: string;
}

type StageSection = 'samples' | 'fabric_qc' | 'cutting_lots';

export default function PreProdFabricCuttingUi({ organizationId, selectedWorkflow }: PreProdFabricCuttingUiProps) {
  const [section, setSection] = useState<StageSection>('cutting_lots');

  useEffect(() => {
    if (!selectedWorkflow) return;
    const w = selectedWorkflow.toLowerCase();
    if (w.includes('4-point') || w.includes('fabric') || w.includes('sedex') || w.includes('oeko-tex') || w.includes('fpt/gpt') || w.includes('aql')) {
      setSection('fabric_qc');
    } else if (w.includes('sample') || w.includes('po release') || w.includes('buyer po') || w.includes('inline')) {
      setSection('samples');
    } else {
      setSection('cutting_lots');
    }
  }, [selectedWorkflow]);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Live records
  const [samples, setSamples] = useState<Record<string, unknown>[]>([]);
  const [fabricInspections, setFabricInspections] = useState<Record<string, unknown>[]>([]);
  const [productionLots, setProductionLots] = useState<Record<string, unknown>[]>([]);

  // Module 07 Sample Gate form
  const [sampleType, setSampleType] = useState('PP_SAMPLE');
  const [sampleStyleRef, setSampleStyleRef] = useState('AW-TEE-240-01');
  const [sampleStatus, setSampleStatus] = useState('approved');
  const [sampleComments, setSampleComments] = useState(
    'Specs within ±0.5cm POM tolerance; approved for bulk cut.'
  );

  // Module 08 Fabric 4-Point Inspection form
  const [fabricLotNo, setFabricLotNo] = useState('FAB-TPR-001');
  const [rollNo, setRollNo] = useState('R-01');
  const [inspectedYds, setInspectedYds] = useState('100');
  const [defectPoints, setDefectPoints] = useState('14');

  // Module 09-10 Production LOT & Cutting Issue form
  const [lotNumber, setLotNumber] = useState('LOT-2026-001');
  const [lotStyleCode, setLotStyleCode] = useState('AW-TEE-240-01');
  const [plannedQty, setPlannedQty] = useState('300');
  const [actualCutQty, setActualCutQty] = useState('305');
  const [sewingLine, setSewingLine] = useState('LINE-01-TIRUPPUR');

  const loadStageData = useCallback(async () => {
    if (!organizationId) return;
    setLoading(true);
    setErrorMsg('');

    try {
      const [sampRes, fabRes, lotRes] = await Promise.all([
        supabase
          .from('sample_requests')
          .select('*')
          .eq('organization_id', organizationId)
          .order('created_at', { ascending: false })
          .limit(20),
        supabase
          .from('fabric_inspections')
          .select('*')
          .eq('organization_id', organizationId)
          .order('created_at', { ascending: false })
          .limit(20),
        supabase
          .from('production_lots')
          .select('*')
          .eq('organization_id', organizationId)
          .order('created_at', { ascending: false })
          .limit(25),
      ]);

      if (!sampRes.error) setSamples((sampRes.data ?? []) as Record<string, unknown>[]);
      if (!fabRes.error) setFabricInspections((fabRes.data ?? []) as Record<string, unknown>[]);
      if (!lotRes.error) setProductionLots((lotRes.data ?? []) as Record<string, unknown>[]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error loading pre-prod & cutting records');
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    loadStageData();
  }, [loadStageData]);

  const handleLogSampleGate = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');

    const { error } = await supabase.from('sample_requests').insert([
      {
        organization_id: organizationId,
        sample_type: sampleType,
        style_reference: sampleStyleRef.trim(),
        status: sampleStatus,
        comments: sampleComments.trim(),
      },
    ]);

    if (error) {
      setErrorMsg(`Sample Gate insert: ${error.message}`);
      return;
    }
    setStatusMsg(`Recorded ${sampleType} gate (${sampleStatus}) for ${sampleStyleRef}`);
    loadStageData();
  };

  const handleLogFabric4Pt = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');

    const pts = Number(defectPoints) || 0;
    const yds = Math.max(Number(inspectedYds) || 100, 1);
    const ptsPer100 = Number(((pts / yds) * 100).toFixed(2));
    const qcResult = ptsPer100 > 24 ? 'HOLD_REJECT' : 'PASS_TO_CUTTING';

    const { error } = await supabase.from('fabric_inspections').insert([
      {
        organization_id: organizationId,
        fabric_lot_no: fabricLotNo.trim(),
        roll_number: rollNo.trim(),
        inspected_yards: yds,
        total_defect_points: pts,
        points_per_100_sq_yds: ptsPer100,
        qc_status: qcResult,
      },
    ]);

    if (error) {
      setErrorMsg(`Fabric 4-Point insert: ${error.message}`);
      return;
    }
    setStatusMsg(`Logged Roll ${rollNo}: ${ptsPer100} pts/100 sq yds â†’ ${qcResult}`);
    loadStageData();
  };

  const handleCreateProductionLot = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');

    const { error } = await supabase.from('production_lots').insert([
      {
        organization_id: organizationId,
        lot_number: lotNumber.trim(),
        style_code: lotStyleCode.trim(),
        planned_qty: Number(plannedQty) || 0,
        actual_cut_qty: Number(actualCutQty) || 0,
        assigned_line: sewingLine.trim(),
        status: 'in_sewing',
      },
    ]);

    if (error) {
      setErrorMsg(`Production LOT insert: ${error.message}`);
      return;
    }
    setStatusMsg(`Released ${lotNumber} (${actualCutQty} cut pcs) to Sewing LOT WIP!`);
    loadStageData();
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            {selectedWorkflow || 'Modules 07–10 — Sample Gates, Fabric 4-Point QC & Cutting Bundle LOTs'}
          </h2>
          <p className="text-xs text-slate-600">
            Pre-production approvals, 4-point fabric inspection (&le;24 pts gate), and bulk cutting LOT release
          </p>
        </div>
        <button
          type="button"
          onClick={loadStageData}
          disabled={loading}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-emerald-500"
        >
          {loading ? 'Refreshing...' : 'Refresh Pre-Prod & Cut'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-3 f360-surface-light">
          <p className="text-[11px] text-slate-600">Module 07 • Sample Gates Logged</p>
          <p className="mt-1 text-xl font-bold text-indigo-400">{samples.length}</p>
        </div>
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-3 f360-surface-light">
          <p className="text-[11px] text-slate-600">Module 08 • Fabric Rolls Inspected</p>
          <p className="mt-1 text-xl font-bold text-amber-400">{fabricInspections.length}</p>
        </div>
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-3 f360-surface-light">
          <p className="text-[11px] text-slate-600">Modules 09–10 • Released Cut LOTs</p>
          <p className="mt-1 text-xl font-bold text-emerald-400">{productionLots.length}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSection('cutting_lots')}
          className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
            section === 'cutting_lots'
              ? 'border-emerald-500 bg-emerald-950/60 text-white'
              : 'border-stone-200 bg-stone-100 text-slate-700'
          }`}
        >
          09–10 • Cutting &amp; Production LOT Release
        </button>
        <button
          type="button"
          onClick={() => setSection('fabric_qc')}
          className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
            section === 'fabric_qc'
              ? 'border-emerald-500 bg-emerald-950/60 text-white'
              : 'border-stone-200 bg-stone-100 text-slate-700'
          }`}
        >
          08 • Fabric 4-Point Inspection Gate
        </button>
        <button
          type="button"
          onClick={() => setSection('samples')}
          className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
            section === 'samples'
              ? 'border-emerald-500 bg-emerald-950/60 text-white'
              : 'border-stone-200 bg-stone-100 text-slate-700'
          }`}
        >
          07 • Fit / PP / TOP Sample Gates
        </button>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-emerald-700/60 bg-emerald-950/40 p-2.5 text-xs text-emerald-300">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-lg border border-red-800/70 bg-red-950/40 p-2.5 text-xs text-red-200">
          {errorMsg}
        </div>
      )}

      {section === 'cutting_lots' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <form
            onSubmit={handleCreateProductionLot}
            className="space-y-3 rounded-lg border border-slate-800 bg-slate-950 p-4 lg:col-span-5"
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Release Bulk Cut LOT to Sewing Floor
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">LOT Number</label>
                <input
                  type="text"
                  value={lotNumber}
                  onChange={(e) => setLotNumber(e.target.value)}
                  className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Style Code</label>
                <input
                  type="text"
                  value={lotStyleCode}
                  onChange={(e) => setLotStyleCode(e.target.value)}
                  className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Planned Order Qty</label>
                <input
                  type="number"
                  value={plannedQty}
                  onChange={(e) => setPlannedQty(e.target.value)}
                  className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Actual Cut Bundle Qty</label>
                <input
                  type="number"
                  value={actualCutQty}
                  onChange={(e) => setActualCutQty(e.target.value)}
                  className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Assigned Sewing Line</label>
              <input
                type="text"
                value={sewingLine}
                onChange={(e) => setSewingLine(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              + Release Cut LOT to Sewing WIP
            </button>
          </form>

          <div className="rounded-lg border border-slate-800 bg-slate-950 p-4 lg:col-span-7">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-300">
              Active Production LOTs ({productionLots.length})
            </h3>
            {productionLots.length === 0 ? (
              <p className="text-xs text-slate-500">
                No production LOTs released yet. Create one on the left and it will immediately appear in Sewing LOT WIP too.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-600">
                    <tr>
                      <th className="py-2 pr-3">LOT #</th>
                      <th className="py-2 pr-3">Style</th>
                      <th className="py-2 pr-3">Planned</th>
                      <th className="py-2 pr-3">Cut Qty</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-slate-200">
                    {productionLots.map((lot, i) => (
                      <tr key={String(lot.id ?? i)}>
                        <td className="py-2 pr-3 font-mono text-emerald-300">
                          {String(lot.lot_number ?? 'LOT')}
                        </td>
                        <td className="py-2 pr-3">{String(lot.style_code ?? '-')}</td>
                        <td className="py-2 pr-3">{String(lot.planned_qty ?? 0)}</td>
                        <td className="py-2 pr-3">{String(lot.actual_cut_qty ?? 0)}</td>
                        <td className="py-2">
                          <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px]">
                            {String(lot.status ?? 'planned')}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {section === 'fabric_qc' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <form
            onSubmit={handleLogFabric4Pt}
            className="space-y-3 rounded-lg border border-slate-800 bg-slate-950 p-4 lg:col-span-5"
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
              4-Point Fabric Roll Inspection (&le;24 Pts Gate)
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Fabric LOT #</label>
                <input
                  type="text"
                  value={fabricLotNo}
                  onChange={(e) => setFabricLotNo(e.target.value)}
                  className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Roll Number</label>
                <input
                  type="text"
                  value={rollNo}
                  onChange={(e) => setRollNo(e.target.value)}
                  className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Inspected Sq Yds</label>
                <input
                  type="number"
                  value={inspectedYds}
                  onChange={(e) => setInspectedYds(e.target.value)}
                  className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Total Defect Points</label>
                <input
                  type="number"
                  value={defectPoints}
                  onChange={(e) => setDefectPoints(e.target.value)}
                  className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-amber-600 py-2 text-xs font-semibold text-white hover:bg-amber-500"
            >
              + Record 4-Point Inspection
            </button>
          </form>

          <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950 p-4 lg:col-span-7">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-300">
              Fabric Roll Inspection Log ({fabricInspections.length})
            </h3>
            {fabricInspections.length === 0 ? (
              <p className="text-xs text-slate-500">No fabric rolls inspected yet.</p>
            ) : (
              fabricInspections.map((f, i) => (
                <div
                  key={String(f.id ?? i)}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 p-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-white">
                      {String(f.fabric_lot_no ?? 'LOT')} • Roll {String(f.roll_number ?? '-')}
                    </p>
                    <p className="text-[11px] text-slate-600">
                      Points/100 sq yds: {String(f.points_per_100_sq_yds ?? f.total_defect_points ?? 0)}
                    </p>
                  </div>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    {String(f.qc_status ?? 'LOGGED')}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {section === 'samples' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <form
            onSubmit={handleLogSampleGate}
            className="space-y-3 rounded-lg border border-slate-800 bg-slate-950 p-4 lg:col-span-5"
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              Approve / Log Sample Gate
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Sample Gate</label>
                <select
                  value={sampleType}
                  onChange={(e) => setSampleType(e.target.value)}
                  className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                >
                  <option value="FIT_SAMPLE">Fit Sample</option>
                  <option value="PP_SAMPLE">Pre-Production (PP)</option>
                  <option value="TOP_SAMPLE">Top of Production (TOP)</option>
                  <option value="GPT_LAB">GPT / Wash Lab Test</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Gate Verdict</label>
                <select
                  value={sampleStatus}
                  onChange={(e) => setSampleStatus(e.target.value)}
                  className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                >
                  <option value="approved">Approved</option>
                  <option value="approved_with_comments">Approved w/ Comments</option>
                  <option value="rejected_resubmit">Rejected — Resubmit</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Style Reference</label>
              <input
                type="text"
                value={sampleStyleRef}
                onChange={(e) => setSampleStyleRef(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">QA / Fit Comments</label>
              <textarea
                rows={2}
                value={sampleComments}
                onChange={(e) => setSampleComments(e.target.value)}
                className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              + Log Sample Gate Decision
            </button>
          </form>

          <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950 p-4 lg:col-span-7">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-300">
              Sample Gate History ({samples.length})
            </h3>
            {samples.length === 0 ? (
              <p className="text-xs text-slate-500">No sample gates logged yet.</p>
            ) : (
              samples.map((s, i) => (
                <div
                  key={String(s.id ?? i)}
                  className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">
                      {String(s.sample_type ?? 'SAMPLE')} • {String(s.style_reference ?? '')}
                    </span>
                    <span className="rounded bg-emerald-950 px-2 py-0.5 text-[10px] text-emerald-300">
                      {String(s.status ?? 'pending')}
                    </span>
                  </div>
                  {Boolean(s.comments) && <p className="mt-1 text-[11px] text-slate-600">{String(s.comments)}</p>}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}



