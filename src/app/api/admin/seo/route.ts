import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request: NextRequest) {
  const isAdmin = request.cookies.get('isAdminLoggedIn')?.value === 'true';
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const res = await query('SELECT * FROM public.seo_settings ORDER BY page_path ASC');
    return NextResponse.json({ success: true, data: res.rows });
  } catch (error) {
    console.error('SEO GET error:', error);
    return NextResponse.json({ error: 'Failed to load SEO settings' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const isAdmin = request.cookies.get('isAdminLoggedIn')?.value === 'true';
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { page_path, title, description, canonical_url, og_title, og_description, robots } = body;

    if (!page_path) {
      return NextResponse.json({ error: 'page_path is required' }, { status: 400 });
    }

    const res = await query(
      `INSERT INTO public.seo_settings (page_path, title, description, canonical_url, og_title, og_description, robots, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,NOW())
       ON CONFLICT (page_path) DO UPDATE SET
         title = EXCLUDED.title,
         description = EXCLUDED.description,
         canonical_url = EXCLUDED.canonical_url,
         og_title = EXCLUDED.og_title,
         og_description = EXCLUDED.og_description,
         robots = EXCLUDED.robots,
         updated_at = NOW()
       RETURNING *`,
      [page_path, title || '', description || '', canonical_url || '', og_title || '', og_description || '', robots || 'index, follow']
    );

    return NextResponse.json({ success: true, data: res.rows[0] });
  } catch (error) {
    console.error('SEO POST error:', error);
    return NextResponse.json({ error: 'Failed to save SEO settings' }, { status: 500 });
  }
}
