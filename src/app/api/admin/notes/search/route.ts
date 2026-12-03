import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request: NextRequest) {
  if (request.cookies.get('isAdminLoggedIn')?.value !== 'true') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const search = request.nextUrl.searchParams.get('search')?.trim() || '';
  if (!search) {
    const result = await query('SELECT * FROM public.notes ORDER BY created_at DESC LIMIT 50');
    return NextResponse.json({ data: result.rows });
  }
  const result = await query(`SELECT * FROM public.notes
    WHERE title ILIKE $1 OR subject ILIKE $1 OR university ILIKE $1 OR course ILIKE $1 OR author ILIKE $1
    ORDER BY created_at DESC LIMIT 50`, [`%${search}%`]);
  return NextResponse.json({ data: result.rows });
}
