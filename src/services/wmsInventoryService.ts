import { supabase } from '@/lib/supabase';

export type ReturnGradeStatus =
  | 'pending_triage'
  | 'grade_a_restock'
  | 'grade_b_refurbish'
  | 'grade_c_liquidation';

export type WmsMovementType =
  | 'inbound_putaway'
  | 'pick_dispatch'
  | 'return_intake'
  | 'return_grade_qc'
  | 'bucket_transfer'
  | 'cycle_count_adjustment';

export interface WmsBinRow {
  id: string;
  organization_id: string;
  bin_code: string;
  zone_name: string | null;
  rack_code: string | null;
  bin_type: string | null;
  is_active: boolean;
}

export interface WmsStockMovementRow {
  id: string;
  organization_id: string;
  fg_sku_id: string;
  warehouse_bin_id: string | null;
  lot_id: string | null;
  movement_type: WmsMovementType;
  from_bucket: string | null;
  to_bucket: string | null;
  qty_delta: number;
  qty_before: number;
  qty_after: number;
  return_grade: ReturnGradeStatus | null;
  reference_doc_code: string | null;
  notes: string | null;
  created_at: string;
}

export interface PutawayReturnInput {
  organizationId: string;
  fgSkuId: string;
  warehouseBinId: string;
  productionLotId: string | null;
  returnQty: number;
  returnGrade?: ReturnGradeStatus;
  referenceDocCode?: string | null;
  notes?: string | null;
  performedBy?: string | null;
}

export interface PickDispatchInput {
  organizationId: string;
  fgSkuId: string;
  warehouseBinId: string;
  productionLotId: string | null;
  dispatchQty: number;
  referenceDocCode?: string | null;
  notes?: string | null;
  performedBy?: string | null;
}

export async function fetchWarehouseBins(organizationId?: string): Promise<WmsBinRow[]> {
  let query = supabase
    .from('warehouse_bins')
    .select('*')
    .order('bin_code', { ascending: true });

  if (organizationId) {
    query = query.eq('organization_id', organizationId);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to fetch warehouse bins: ${error.message}`);
  }
  return (data ?? []) as WmsBinRow[];
}

export async function fetchWmsStockMovements(
  organizationId?: string,
  limit = 100
): Promise<WmsStockMovementRow[]> {
  let query = supabase
    .from('wms_stock_movements')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (organizationId) {
    query = query.eq('organization_id', organizationId);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to fetch WMS stock movements: ${error.message}`);
  }
  return (data ?? []) as WmsStockMovementRow[];
}

export async function putawayStagedReturnInventory(input: PutawayReturnInput) {
  const { data, error } = await supabase.rpc('putaway_staged_return_inventory', {
    p_organization_id: input.organizationId,
    p_fg_sku_id: input.fgSkuId,
    p_warehouse_bin_id: input.warehouseBinId,
    p_production_lot_id: input.productionLotId,
    p_return_qty: input.returnQty,
    p_return_grade: input.returnGrade ?? 'grade_a_restock',
    p_reference_doc_code: input.referenceDocCode ?? null,
    p_notes: input.notes ?? null,
    p_performed_by: input.performedBy ?? null,
  });

  if (error) {
    throw new Error(`Failed to put away return inventory: ${error.message}`);
  }
  return data;
}

export async function pickDispatchInventory(input: PickDispatchInput) {
  const { data, error } = await supabase.rpc('pick_dispatch_inventory', {
    p_organization_id: input.organizationId,
    p_fg_sku_id: input.fgSkuId,
    p_warehouse_bin_id: input.warehouseBinId,
    p_production_lot_id: input.productionLotId,
    p_dispatch_qty: input.dispatchQty,
    p_reference_doc_code: input.referenceDocCode ?? null,
    p_notes: input.notes ?? null,
    p_performed_by: input.performedBy ?? null,
  });

  if (error) {
    throw new Error(`Failed to dispatch picked inventory: ${error.message}`);
  }
  return data;
}