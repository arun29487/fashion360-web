import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
const supabaseKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const args = process.argv.slice(2);
const limitArg = args.find((a) => a.startsWith('--limit='));
const offsetArg = args.find((a) => a.startsWith('--offset='));
const brandArg = args.find((a) => a.startsWith('--brand='));

const BATCH_LIMIT = limitArg ? Math.max(1, parseInt(limitArg.split('=')[1], 10)) : 10;
const BATCH_OFFSET = offsetArg ? Math.max(0, parseInt(offsetArg.split('=')[1], 10)) : 0;
const TARGET_BRAND = brandArg ? brandArg.split('=')[1].replace(/^["']|["']$/g, '').trim() : '';

const MAX_INNER_PAGES = 7;
const MIN_INNER_PAGES = 5;

const BROWSER_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,application/json;q=0.8,*/*;q=0.7',
  'Accept-Language': 'en-US,en;q=0.9',
};

const FX_TO_INR = {
  INR: 1,
  USD: 93.31,
  GBP: 122.73,
  EUR: 102.56,
  KRW: 0.067,
  JPY: 0.61,
  AUD: 60.5,
  CAD: 66.8,
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const jitter = () => 3000 + Math.floor(Math.random() * 2500);

function normalizeOrigin(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    return new URL(withProto).origin;
  } catch {
    return null;
  }
}

function isNonGarmentTitle(title) {
  const t = String(title || '').toLowerCase();
  return ['gift card', 'egift', 'e-gift', 'advent calendar', 'digital gift', 'voucher'].some((k) => t.includes(k));
}

function inferGender(text, fallback = 'Unisex') {
  const t = ` ${String(text || '').toLowerCase()} `;
  const hasMen = /\b(men|mens|man|male|boys)\b/.test(t);
  const hasWomen = /\b(women|womens|woman|female|girls|ladies|bikini|bra)\b/.test(t);
  if (hasMen && !hasWomen) return 'Men';
  if (hasWomen && !hasMen) return 'Women';
  if (/\b(kids|children|youth|toddler|baby)\b/.test(t)) return 'Kids';
  return fallback || 'Unisex';
}

function inferCategory(text, fallback = 'General Apparel') {
  const t = String(text || '').toLowerCase();
  if (/\b(swim|bikini|trunk|boardshort|resort)\b/.test(t)) return 'Swim & Resortwear';
  if (/\b(lounge|sleep|pajama|pyjama|robe|nightwear)\b/.test(t)) return 'Loungewear & Sleepwear';
  if (/\b(inner|boxer|brief|bra|lingerie|intimates|underwear)\b/.test(t)) return 'Innerwear & Intimates';
  if (/\b(yoga|legging|active|gym|sport|athletic|running)\b/.test(t)) return 'Activewear & Athleisure';
  if (/\b(hoodie|sweatshirt|fleece|terry|jogger|track)\b/.test(t)) return 'Fleece & Streetwear';
  if (/\b(tee|t-shirt|polo|shirt|top|knit)\b/.test(t)) return 'Tops & Knitwear';
  if (/\b(denim|jean|trouser|pant|short|chino)\b/.test(t)) return 'Bottoms & Denim';
  if (/\b(jacket|coat|outerwear|blazer)\b/.test(t)) return 'Outerwear';
  return fallback || 'General Apparel';
}

function isBadImageUrl(url) {
  if (!url || typeof url !== 'string' || !/^https?:\/\//i.test(url)) return true;
  const lower = url.toLowerCase();
  if (lower.endsWith('.svg') || lower.includes('.svg?')) return true;
  const badTokens = [
    'unsplash.com',
    'pexels.com',
    'placeholder',
    'no-image',
    'logo',
    'icon',
    'favicon',
    'sprite',
    'banner',
    'payment',
    'badge',
    'spinner',
    'loading',
    '1x1',
    'pixel',
    'gift',
  ];
  return badTokens.some((tok) => lower.includes(tok));
}

async function verifyLiveImage(imageUrl) {
  if (isBadImageUrl(imageUrl)) return false;
  try {
    const res = await fetch(imageUrl, {
      method: 'HEAD',
      headers: { 'User-Agent': BROWSER_HEADERS['User-Agent'] },
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return false;
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    const len = Number(res.headers.get('content-length') || 0);
    if (!ct.startsWith('image/') || ct.includes('svg')) return false;
    if (len > 0 && len < 8000) return false;
    return true;
  } catch {
    return false;
  }
}

async function tryShopifyProductsJson(origin, brand, defaultGender, defaultCategory, defaultCurrency) {
  const endpoints = [`${origin}/products.json?limit=30`, `${origin}/collections/all/products.json?limit=30`];
  for (const ep of endpoints) {
    try {
      const res = await fetch(ep, {
        headers: { ...BROWSER_HEADERS, Accept: 'application/json' },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) continue;
      const json = await res.json();
      if (!json || !Array.isArray(json.products) || json.products.length === 0) continue;

      const verifiedItems = [];
      for (const prod of json.products) {
        if (verifiedItems.length >= 12) break;
        const title = String(prod.title || '').trim();
        if (!title || isNonGarmentTitle(title)) continue;

        const imgObj = Array.isArray(prod.images) && prod.images[0] ? prod.images[0] : null;
        const rawImg = imgObj?.src || '';
        const imageUrl = (rawImg.startsWith('//') ? `https:${rawImg}` : rawImg).replace(/^http:\/\//i, 'https://');
        if (!imageUrl || (imgObj?.width && imgObj.width < 300)) continue;

        const sourcePageUrl = prod.handle ? `${origin}/products/${prod.handle}` : origin;
        if (!(await verifyLiveImage(imageUrl))) continue;

        const variantPrice = Number(prod.variants?.[0]?.price || 0);
        const currency = defaultCurrency || 'USD';
        const priceInr = variantPrice > 0 ? Math.round(variantPrice * (FX_TO_INR[currency] || 93.31)) : null;
        const combinedText = `${title} ${prod.product_type || ''} ${(prod.tags || []).join(' ')}`;

        verifiedItems.push({
          competitor_id: brand.id,
          brand_name: brand.brand_name,
          gender: inferGender(combinedText, defaultGender),
          category: inferCategory(combinedText, defaultCategory),
          product_title: title,
          price: variantPrice > 0 ? variantPrice : null,
          currency,
          price_inr: priceInr,
          image_url: imageUrl,
          source_page_url: sourcePageUrl,
          crawl_tier: 'tier1_shopify_json',
          is_verified: true,
          verified_at: new Date().toISOString(),
          last_seen_at: new Date().toISOString(),
          extra_meta: {
            product_type: prod.product_type || null,
            vendor: prod.vendor || brand.brand_name,
            handle: prod.handle || null,
          },
        });
      }
      if (verifiedItems.length > 0) return verifiedItems;
    } catch {}
  }
  return [];
}

async function discoverInnerUrlsFromSitemap(origin) {
  const candidates = [];
  const sitemapUrls = [`${origin}/sitemap.xml`, `${origin}/sitemap_products_1.xml`, `${origin}/sitemap_collections_1.xml`];
  for (const smUrl of sitemapUrls) {
    try {
      const res = await fetch(smUrl, { headers: BROWSER_HEADERS, signal: AbortSignal.timeout(8000) });
      if (!res.ok) continue;
      const xml = await res.text();
      const locs = [...xml.matchAll(/<loc>(https?:\/\/[^<]+)<\/loc>/gi)].map((m) => m[1].trim());
      for (const u of locs) {
        if (!u.startsWith(origin)) continue;
        const lower = u.toLowerCase();
        if (lower.endsWith('.xml')) {
          if (lower.includes('product') || lower.includes('collection')) {
            try {
              const subRes = await fetch(u, { headers: BROWSER_HEADERS, signal: AbortSignal.timeout(8000) });
              if (subRes.ok) {
                const subXml = await subRes.text();
                const subLocs = [...subXml.matchAll(/<loc>(https?:\/\/[^<]+)<\/loc>/gi)].map((m) => m[1].trim());
                candidates.push(...subLocs);
              }
            } catch {}
          }
        } else {
          candidates.push(u);
        }
      }
      if (candidates.length > 0) break;
    } catch {}
  }

  const productOrGenderUrls = candidates.filter((u) => {
    const l = u.toLowerCase();
    return (
      !l.endsWith('.xml') &&
      !l.includes('/cart') &&
      !l.includes('/account') &&
      !l.includes('/policy') &&
      !l.includes('/blog') &&
      !l.includes('gift-card') &&
      !l.includes('egift') &&
      (/\/(products?|collections?|men|women|shop|item|p)\//i.test(l) || l.split('/').length >= 4)
    );
  });

  const sorted = [
    ...productOrGenderUrls.filter((u) => /\/(products?|item|p)\//i.test(u)),
    ...productOrGenderUrls.filter((u) => !/\/(products?|item|p)\//i.test(u)),
  ];
  return [...new Set(sorted)].slice(0, MAX_INNER_PAGES);
}

async function tryInnerHtmlPages(origin, brand, defaultGender, defaultCategory, defaultCurrency) {
  const innerUrls = await discoverInnerUrlsFromSitemap(origin);
  if (innerUrls.length === 0) return [];

  const targetCount = Math.min(innerUrls.length, MAX_INNER_PAGES);
  console.log(`   -> Exploring ${targetCount} inner pages (window: ${MIN_INNER_PAGES}-${MAX_INNER_PAGES})`);

  const verifiedItems = [];
  for (const pageUrl of innerUrls.slice(0, targetCount)) {
    await sleep(jitter());
    try {
      const res = await fetch(pageUrl, { headers: BROWSER_HEADERS, signal: AbortSignal.timeout(9000) });
      if (!res.ok) continue;
      const html = await res.text();

      const ogImgMatch =
        html.match(/<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]+content=["']([^"']+)["']/i) ||
        html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image(?::secure_url)?["']/i);
      const ogTitleMatch =
        html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) ||
        html.match(/<title>([^<]+)<\/title>/i);

      let rawImg = ogImgMatch ? ogImgMatch[1].trim() : '';
      if (rawImg.startsWith('//')) rawImg = `https:${rawImg}`;
      else if (rawImg.startsWith('/')) rawImg = `${origin}${rawImg}`;
      rawImg = rawImg.replace(/^http:\/\//i, 'https://');

      if (!rawImg || !(await verifyLiveImage(rawImg))) continue;

      const rawTitle = ogTitleMatch ? ogTitleMatch[1].replace(/\s+/g, ' ').trim() : `${brand.brand_name} Collection`;
      const cleanTitle = rawTitle.split('|')[0].split('-')[0].trim() || rawTitle;
      if (isNonGarmentTitle(cleanTitle)) continue;

      const combinedText = `${cleanTitle} ${pageUrl}`;

      verifiedItems.push({
        competitor_id: brand.id,
        brand_name: brand.brand_name,
        gender: inferGender(combinedText, defaultGender),
        category: inferCategory(combinedText, defaultCategory),
        product_title: cleanTitle,
        price: null,
        currency: defaultCurrency || 'USD',
        price_inr: null,
        image_url: rawImg,
        source_page_url: pageUrl,
        crawl_tier: 'tier2_sitemap_html',
        is_verified: true,
        verified_at: new Date().toISOString(),
        last_seen_at: new Date().toISOString(),
        extra_meta: { discovered_via: 'sitemap_og_image' },
      });
    } catch {}
  }
  return verifiedItems;
}

async function run() {
  let query = supabase
    .from('competitors')
    .select('id, brand_name, analysis_payload')
    .order('id', { ascending: true });

  if (TARGET_BRAND) {
    query = query.ilike('brand_name', `%${TARGET_BRAND}%`).limit(BATCH_LIMIT);
  } else {
    query = query.range(BATCH_OFFSET, BATCH_OFFSET + BATCH_LIMIT - 1);
  }

  const { data: brands, error } = await query;
  if (error) {
    console.error('Supabase fetch error:', error.message);
    process.exit(1);
  }

  console.log(
    `Starting zero-ghost-image crawl (offset=${BATCH_OFFSET}, limit=${brands.length}, ${MIN_INNER_PAGES}-${MAX_INNER_PAGES} inner pages/brand)...\n`
  );
  let totalInserted = 0;

  for (const brand of brands) {
    const p = brand.analysis_payload || {};
    const rawExcel = p.raw_excel_data || {};
    const rawUrl = p.product_url || rawExcel['Online Store URL'] || '';
    const origin = normalizeOrigin(rawUrl);

    if (!origin) {
      console.log(`[SKIP] #${brand.id} ${brand.brand_name}: Invalid or missing URL ("${rawUrl}")`);
      continue;
    }

    const defaultGender = inferGender(rawExcel.Gender || '', 'Unisex');
    const defaultCategory = inferCategory(
      `${p.primary_category || ''} ${rawExcel['Products Sold'] || ''}`,
      p.primary_category || 'General Apparel'
    );
    const defaultCurrency = String(p.currency || 'USD').toUpperCase();

    console.log(`[CRAWL] #${brand.id} ${brand.brand_name} -> ${origin}`);

    let items = await tryShopifyProductsJson(origin, brand, defaultGender, defaultCategory, defaultCurrency);
    if (items.length === 0) {
      items = await tryInnerHtmlPages(origin, brand, defaultGender, defaultCategory, defaultCurrency);
    }

    if (items.length === 0) {
      console.log(`   -> 0 verified images found (zero ghost images inserted; queued for Tier-3 Crawl4AI later)\n`);
    } else {
      const { error: upsertErr } = await supabase
        .from('trend_library')
        .upsert(items, { onConflict: 'brand_name,image_url,source_page_url' });

      if (upsertErr) {
        console.log(`   -> Upsert error: ${upsertErr.message}\n`);
      } else {
        totalInserted += items.length;
        console.log(`   -> SAVED ${items.length} verified item(s) [${items[0].crawl_tier}]:`);
        for (const it of items.slice(0, 4)) {
          console.log(`      - [${it.gender} | ${it.category}] ${it.product_title}`);
          console.log(`        Page : ${it.source_page_url}`);
          console.log(`        Image: ${it.image_url}`);
        }
        console.log('');
      }
    }

    await sleep(jitter());
  }

  console.log(`Done. Total verified real garment/category records saved to trend_library: ${totalInserted}`);
}

run();