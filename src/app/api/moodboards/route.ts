import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function getClient() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const key = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();
  if (!url || !key) return null;
  return createClient(url, key);
}

export async function GET() {
  const supabase = getClient();
  if (!supabase) return NextResponse.json({ error: 'Missing Supabase credentials' }, { status: 500 });

  const [{ data: boards, error: bErr }, { data: items, error: iErr }] = await Promise.all([
    supabase.from('moodboards').select('*').order('updated_at', { ascending: false }),
    supabase
      .from('moodboard_items')
      .select('*, trend_library(*)')
      .order('sort_order', { ascending: true })
      .order('pinned_at', { ascending: false }),
  ]);

  if (bErr || iErr) {
    return NextResponse.json({ error: bErr?.message || iErr?.message }, { status: 500 });
  }

  const grouped = (boards || []).map((board) => ({
    ...board,
    items: (items || []).filter((it) => it.moodboard_id === board.id),
  }));

  return NextResponse.json({ moodboards: grouped });
}

export async function POST(req: Request) {
  const supabase = getClient();
  if (!supabase) return NextResponse.json({ error: 'Missing Supabase credentials' }, { status: 500 });

  const body = await req.json();

  // Pin an item into an existing moodboard
  if (body?.action === 'pin_item') {
    const { moodboard_id, trend_library_id, custom_image_url, custom_title, source_page_url, stylist_note } = body;
    if (!moodboard_id) {
      return NextResponse.json({ error: 'moodboard_id is required' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('moodboard_items')
      .insert([
        {
          moodboard_id,
          trend_library_id: trend_library_id || null,
          custom_image_url: custom_image_url || null,
          custom_title: custom_title || null,
          source_page_url: source_page_url || null,
          stylist_note: stylist_note || null,
        },
      ])
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    await supabase.from('moodboards').update({ updated_at: new Date().toISOString() }).eq('id', moodboard_id);
    return NextResponse.json({ item: data });
  }

  
  // Remove a pinned item from a moodboard
  if (body?.action === 'unpin_item') {
    const itemId = String(body?.item_id || '').trim();
    const moodboardId = String(body?.moodboard_id || '').trim();
    if (!itemId) {
      return NextResponse.json({ error: 'item_id is required' }, { status: 400 });
    }
    const { error } = await supabase.from('moodboard_items').delete().eq('id', itemId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if (moodboardId) {
      await supabase.from('moodboards').update({ updated_at: new Date().toISOString() }).eq('id', moodboardId);
    }
    return NextResponse.json({ removed: true, item_id: itemId });
  }

  // Create a new requirement-driven moodboard on demand
  const title = String(body?.title || '').trim();
  if (!title) {
    return NextResponse.json({ error: 'Moodboard title is required' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('moodboards')
    .insert([
      {
        title,
        purpose_note: body?.purpose_note ? String(body.purpose_note).trim() : null,
        tags: Array.isArray(body?.tags) ? body.tags : [],
      },
    ])
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ moodboard: { ...data, items: [] } });
}