import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request: NextRequest) {
  const isAdmin = request.cookies.get('isAdminLoggedIn')?.value === 'true';
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const search = (request.nextUrl.searchParams.get('search') || '').trim();
    const range = request.nextUrl.searchParams.get('range') || 'all';
    const page = Math.max(1, Number(request.nextUrl.searchParams.get('page') || 1));
    const limit = Math.min(100, Math.max(10, Number(request.nextUrl.searchParams.get('limit') || 20)));
    const offset = (page - 1) * limit;

    const params: any[] = [];
    const conditions: string[] = [];
    if (range === 'today') {
      conditions.push(`created_at >= CURRENT_DATE`);
    } else if (range === '7d') {
      conditions.push(`created_at >= NOW() - INTERVAL '7 days'`);
    }
    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(page_url ILIKE $${params.length} OR phone_number ILIKE $${params.length} OR button_location ILIKE $${params.length} OR device_type ILIKE $${params.length})`);
    }
    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const [summaryRes, byPageRes, byDeviceRes, dailyRes, rowsRes, countRes] = await Promise.all([
      query(`
        SELECT
          COUNT(*)::int AS total_clicks,
          COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE)::int AS clicks_today,
          COUNT(*) FILTER (WHERE created_at >= DATE_TRUNC('month', CURRENT_DATE))::int AS clicks_month
        FROM public.whatsapp_clicks
      `),
      query(`
        SELECT page_url AS name, COUNT(*)::int AS value
        FROM public.whatsapp_clicks
        GROUP BY 1
        ORDER BY value DESC
        LIMIT 8
      `),
      query(`
        SELECT COALESCE(device_type, 'Desktop') AS name, COUNT(*)::int AS value
        FROM public.whatsapp_clicks
        GROUP BY 1
        ORDER BY value DESC
      `),
      query(`
        SELECT TO_CHAR(created_at, 'YYYY-MM-DD') AS date, COUNT(*)::int AS clicks
        FROM public.whatsapp_clicks
        WHERE created_at >= NOW() - INTERVAL '30 days'
        GROUP BY 1
        ORDER BY 1 ASC
      `),
      query(
        `SELECT * FROM public.whatsapp_clicks ${where} ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, limit, offset]
      ),
      query(`SELECT COUNT(*)::int AS total FROM public.whatsapp_clicks ${where}`, params),
    ]);

    return NextResponse.json({
      success: true,
      summary: summaryRes.rows[0],
      byPage: byPageRes.rows,
      byDevice: byDeviceRes.rows,
      daily: dailyRes.rows,
      clicks: rowsRes.rows,
      pagination: {
        page,
        limit,
        total: countRes.rows[0]?.total || 0,
      },
    });
  } catch (error) {
    console.error('WhatsApp clicks API error:', error);
    return NextResponse.json({ error: 'Failed to load WhatsApp clicks' }, { status: 500 });
  }
}
