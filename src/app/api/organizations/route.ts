import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function extractOrgName(row: Record<string, unknown>): string {
  const candidates = [
    'trade_name',
    'legal_name',
    'name',
    'org_name',
    'company_name',
    'title',
    'slug',
  ];
  for (const key of candidates) {
    const val = row[key];
    if (typeof val === 'string' && val.trim().length > 0) {
      return val.trim();
    }
  }
  return String(row.id ?? 'Organization');
}

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !serviceKey) {
    return NextResponse.json(
      { organizations: [], error: 'Missing Supabase env vars' },
      { status: 500 }
    );
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  const { data, error } = await supabase.from('organizations').select('*');

  if (!error && Array.isArray(data) && data.length > 0) {
    const mapped = data.map((row) => ({
      id: String((row as Record<string, unknown>).id ?? ''),
      name: extractOrgName(row as Record<string, unknown>),
    }));
    return NextResponse.json({ organizations: mapped });
  }

  const inserted = await supabase
    .from('organizations')
    .insert([
      {
        legal_name: 'Algowear Tex Private Limited',
        trade_name: 'Fashion 360',
      },
    ])
    .select('*');

  if (inserted.error) {
    return NextResponse.json(
      {
        organizations: [],
        error: error ? error.message : inserted.error.message,
      },
      { status: 200 }
    );
  }

  const mappedInserted = (inserted.data ?? []).map((row) => ({
    id: String((row as Record<string, unknown>).id ?? ''),
    name: extractOrgName(row as Record<string, unknown>),
  }));

  return NextResponse.json({ organizations: mappedInserted });
}