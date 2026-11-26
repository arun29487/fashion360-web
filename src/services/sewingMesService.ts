import { supabase } from '@/lib/supabase';

export interface LotWipRow {
  organization_id: string;
  production_lot_id: string;
  lot_code: string;
  dye_lot_code: string | null;
  lot_status: string;
  po_number: string;
  fg_code: string;
  size_label: string | null;
  colorway_name: string | null;
  planned_lot_qty: number;
  actual_cut_qty: number;
  sewn_good_qty: number;
  packed_qty: number;
  dispatched_qty: number;
  sewing_wip_qty: number;
  packing_wip_qty: number;
  avg_line_efficiency_pct: number | null;
}

export interface LogSewingMesInput {
  organizationId: string;
  sewingLineId: string;
  linePlanId: string | null;
  productionLotId: string | null;
  logDate?: string;
  hourSlot: number;
  operatorsPresent: number;
  samMinutes: number;
  hourlyTargetPcs: number;
  goodOutputPcs: number;
  alterReworkPcs?: number;
  rejectedPcs?: number;
  topDefectCode?: string | null;
}

export async function fetchLotWipBoard(organizationId?: string): Promise<LotWipRow[]> {
  let query = supabase
    .from('vw_lot_wip_and_efficiency')
    .select('*')
    .order('lot_code', { ascending: true });

  if (organizationId) {
    query = query.eq('organization_id', organizationId);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to load LOT WIP board: ${error.message}`);
  }
  return (data ?? []) as LotWipRow[];
}

export async function logHourlySewingMes(input: LogSewingMesInput) {
  const { data, error } = await supabase.rpc('record_sewing_mes_and_lot_wip', {
    p_organization_id: input.organizationId,
    p_sewing_line_id: input.sewingLineId,
    p_line_plan_id: input.linePlanId,
    p_production_lot_id: input.productionLotId,
    p_log_date: input.logDate ?? new Date().toISOString().slice(0, 10),
    p_hour_slot: input.hourSlot,
    p_operators_present: input.operatorsPresent,
    p_sam_minutes: input.samMinutes,
    p_hourly_target_pcs: input.hourlyTargetPcs,
    p_good_output_pcs: input.goodOutputPcs,
    p_alter_rework_pcs: input.alterReworkPcs ?? 0,
    p_rejected_pcs: input.rejectedPcs ?? 0,
    p_top_defect_code: input.topDefectCode ?? null,
  });

  if (error) {
    throw new Error(`Failed to log hourly sewing MES: ${error.message}`);
  }
  return data;
}