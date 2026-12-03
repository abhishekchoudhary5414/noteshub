import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  const result = await query(`SELECT id,title,slug,excerpt,featured_image,category,author,reading_time,published_at
    FROM public.articles WHERE status='published' AND robots_index=TRUE
    ORDER BY published_at DESC NULLS LAST LIMIT 4`);
  return NextResponse.json({ data: result.rows }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=1800' } });
}
