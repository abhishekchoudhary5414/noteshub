import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  const result = await query(`SELECT DISTINCT category FROM public.articles
    WHERE status='published' AND robots_index=TRUE AND category IS NOT NULL AND category<>''
    ORDER BY category ASC`);
  return NextResponse.json({ data: result.rows.map((r: any) => r.category) });
}
