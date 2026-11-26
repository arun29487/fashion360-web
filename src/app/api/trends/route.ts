import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const FX_TO_INR: Record<string, { rate: number; symbol: string }> = {
  INR: { rate: 1, symbol: 'INR ' },
  USD: { rate: 93.31, symbol: '$' },
  GBP: { rate: 122.73, symbol: 'GBP ' },
  EUR: { rate: 102.56, symbol: 'EUR ' },
  KRW: { rate: 0.067, symbol: 'KRW ' },
  JPY: { rate: 0.61, symbol: 'JPY ' },
  AUD: { rate: 60.5, symbol: 'A$' },
  CAD: { rate: 66.8, symbol: 'C$' },
  AED: { rate: 25.4, symbol: 'AED ' },
  SGD: { rate: 69.5, symbol: 'S$' },
};

function isNonGarmentTitle(title: string): boolean {
  const t = title.toLowerCase();
  return ['gift card', 'egift', 'e-gift', 'advent calendar'].some((k) => t.includes(k));
}

function isValidRealImageUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const url = raw.trim();
  if (!/^https?:\/\//i.test(url)) return false;
  const lower = url.toLowerCase();
  if (
    lower.includes('unsplash.com') ||
    lower.includes('pexels.com') ||
    lower.includes('placeholder') ||
    lower.includes('og_toptenclub') ||
    lower.includes('/og_')
  ) {
    return false;
  }
  return true;
}

function normalizeImageUrl(raw: unknown): string {
  if (!isValidRealImageUrl(raw)) return '';
  return raw.trim().replace(/^http:\/\//i, 'https://');
}

function parseAmount(val: unknown): number {
  if (typeof val === 'number') return Number.isFinite(val) && val > 0 ? val : 0;
  if (typeof val !== 'string') return 0;
  const cleaned = val.replace(/[^0-9.]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function extractAnyPriceToInr(row: Record<string, unknown>): string {
  const directInr = parseAmount(row.price_inr);
  const directPrice = parseAmount(row.price);
  const rawCurr = String(row.currency || '').toUpperCase().trim();

  if (directPrice > 0) {
    if (rawCurr === 'INR' || rawCurr === 'RS' || rawCurr === 'RS.') {
      return `INR ${Math.round(directPrice).toLocaleString('en-IN')}`;
    }
    const fx = FX_TO_INR[rawCurr] || FX_TO_INR.USD;
    const inrVal = directInr > 0 ? Math.round(directInr) : Math.round(directPrice * fx.rate);
    return `${fx.symbol}${directPrice} (~INR ${inrVal.toLocaleString('en-IN')})`;
  }

  if (directInr > 0) {
    return `~INR ${Math.round(directInr).toLocaleString('en-IN')}`;
  }

  const textPool = [
    row.product_title,
    row.summary,
    row.silhouette_style,
    row.fabric_composition,
    row.price_raw,
    row.raw_price,
  ]
    .filter(Boolean)
    .join(' ');

  const patterns: Array<{ regex: RegExp; code: string }> = [
    { regex: /(?:INR|₹|Rs\.?)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i, code: 'INR' },
    { regex: /(?:GBP|£)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i, code: 'GBP' },
    { regex: /(?:EUR|€)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i, code: 'EUR' },
    { regex: /(?:KRW|₩)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i, code: 'KRW' },
    { regex: /(?:JPY|¥)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i, code: 'JPY' },
    { regex: /(?:AUD|A\$)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i, code: 'AUD' },
    { regex: /(?:CAD|C\$)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i, code: 'CAD' },
    { regex: /(?:SGD|S\$)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i, code: 'SGD' },
    { regex: /(?:AED)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i, code: 'AED' },
    { regex: /(?:USD|\$)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i, code: 'USD' },
  ];

  for (const p of patterns) {
    const m = textPool.match(p.regex);
    if (m && m[1]) {
      const amt = parseAmount(m[1]);
      if (amt > 0) {
        if (p.code === 'INR') return `INR ${Math.round(amt).toLocaleString('en-IN')}`;
        const fx = FX_TO_INR[p.code] || FX_TO_INR.USD;
        const inrVal = Math.round(amt * fx.rate);
        return `${fx.symbol}${amt} (~INR ${inrVal.toLocaleString('en-IN')})`;
      }
    }
  }

  return 'Price on Store';
}

function getSupabaseClient() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    ''
  ).trim();
  if (!url || !key) return null;
  return createClient(url, key);
}

export async function GET(req: Request) {
  try {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Missing Supabase credentials' }, { status: 500 });
    }

    const { searchParams } = new URL(req.url);
    const genderParam = (searchParams.get('gender') || 'All').trim();

    let query = supabase
      .from('trend_library')
      .select('*')
      .order('id', { ascending: false })
      .limit(120);

    if (genderParam && genderParam !== 'All') {
      query = query.ilike('gender', `%${genderParam}%`);
    }

    const { data: libraryRows, error: libErr } = await query;
    if (libErr) {
      return NextResponse.json({ error: libErr.message }, { status: 500 });
    }

    const seenBrandImages = new Set<string>();
    const formatted = (libraryRows || [])
      .filter((row) => {
        if (!isValidRealImageUrl(row.image_url)) return false;
        if (isNonGarmentTitle(String(row.product_title || ''))) return false;
        const normImg = normalizeImageUrl(row.image_url).toLowerCase();
        const dedupeKey = `${String(row.brand_name || '').toLowerCase()}::${normImg}`;
        if (seenBrandImages.has(dedupeKey)) return false;
        seenBrandImages.add(dedupeKey);
        return true;
      })
      .map((row) => {
        const rec = row as Record<string, unknown>;
        const priceText = extractAnyPriceToInr(rec);
        return {
          id: `lib-${row.id}`,
          trend_library_id: row.id,
          brand_name: row.brand_name || 'Brand',
          gender: row.gender || 'Unisex',
          category: row.category || 'General Apparel',
          trend_title: `${row.brand_name || 'Brand'} - ${row.product_title || 'Garment'}`,
          source_platform: `${row.gender || 'Unisex'} | ${row.category || 'Apparel'} | ${priceText}`,
          summary:
            row.silhouette_style ||
            row.fabric_composition ||
            `Verified product capture from ${row.brand_name || 'Brand'}`,
          image_url: normalizeImageUrl(row.image_url),
          source_page_url: row.source_page_url || '',
        };
      });

    return NextResponse.json({
      total: formatted.length,
      verified_only: true,
      trends: formatted,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected error in /api/trends';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}