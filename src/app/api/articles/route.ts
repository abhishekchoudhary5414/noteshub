import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const page = Math.max(1, Number(sp.get('page') || 1));
  const limit = Math.min(24, Math.max(1, Number(sp.get('limit') || 9)));
  const search = sp.get('search')?.trim() || '';
  const category = sp.get('category')?.trim() || '';
  const params: any[] = ['published'];
  const conditions = ['status = $1', 'robots_index = TRUE'];
  if (search) { params.push(`%${search}%`); conditions.push(`(title ILIKE $${params.length} OR excerpt ILIKE $${params.length} OR category ILIKE $${params.length})`); }
  if (category) { params.push(category); conditions.push(`category = $${params.length}`); }
  const where = `WHERE ${conditions.join(' AND ')}`;
  const count = await query(`SELECT COUNT(*)::int AS total FROM public.articles ${where}`, params);
  params.push(limit, (page - 1) * limit);
  const result = await query(`SELECT id,title,slug,excerpt,featured_image,category,author,reading_time,published_at,created_at,updated_at
    FROM public.articles ${where} ORDER BY published_at DESC NULLS LAST LIMIT $${params.length - 1} OFFSET $${params.length}`, params);
  return NextResponse.json({ data: result.rows, pagination: { page, limit, total: count.rows[0].total } }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=1800' } });
}
