import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

function getDaysForRange(range: string): number {
  if (range === 'today') return 1;
  if (range === '7d') return 7;
  if (range === '90d') return 90;
  if (range === 'all') return 36500;
  return 30;
}

export async function GET(request: NextRequest) {
  const isAdmin = request.cookies.get('isAdminLoggedIn')?.value === 'true';
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const range = request.nextUrl.searchParams.get('range') || '30d';
    const days = getDaysForRange(range);

    const [
      pvSummary,
      waSummary,
      purchaseSummary,
      syllabusSummary,
      dailyTraffic,
      dailyWa,
      deviceDist,
      trafficSources,
      topPages,
      monthlyLeads,
      dailyOrders,
    ] = await Promise.all([
      query(
        `SELECT
          COUNT(*)::int AS total_page_views,
          COUNT(DISTINCT visitor_id)::int AS unique_visitors
         FROM public.page_views
         WHERE created_at >= NOW() - ($1 || ' days')::interval`,
        [days]
      ),
      query(
        `SELECT COUNT(*)::int AS whatsapp_clicks
         FROM public.whatsapp_clicks
         WHERE created_at >= NOW() - ($1 || ' days')::interval`,
        [days]
      ),
      query(
        `SELECT
          COUNT(*)::int AS total_orders,
          COUNT(*) FILTER (WHERE status = 'completed')::int AS completed_orders,
          COALESCE(SUM(amount) FILTER (WHERE status = 'completed'), 0)::float AS total_revenue
         FROM public.purchases
         WHERE created_at >= NOW() - ($1 || ' days')::interval`,
        [days]
      ),
      query(
        `SELECT COUNT(*)::int AS syllabus_leads
         FROM public.syllabus_downloads
         WHERE created_at >= NOW() - ($1 || ' days')::interval`,
        [days]
      ),
      query(
        `SELECT
          TO_CHAR(created_at, 'YYYY-MM-DD') AS date,
          COUNT(*)::int AS views,
          COUNT(DISTINCT visitor_id)::int AS visitors
         FROM public.page_views
         WHERE created_at >= NOW() - ($1 || ' days')::interval
         GROUP BY 1
         ORDER BY 1 ASC`,
        [days]
      ),
      query(
        `SELECT
          TO_CHAR(created_at, 'YYYY-MM-DD') AS date,
          COUNT(*)::int AS clicks
         FROM public.whatsapp_clicks
         WHERE created_at >= NOW() - ($1 || ' days')::interval
         GROUP BY 1
         ORDER BY 1 ASC`,
        [days]
      ),
      query(
        `SELECT COALESCE(device_type, 'Desktop') AS name, COUNT(*)::int AS value
         FROM public.page_views
         WHERE created_at >= NOW() - ($1 || ' days')::interval
         GROUP BY 1
         ORDER BY value DESC`,
        [days]
      ),
      query(
        `SELECT
          CASE
            WHEN COALESCE(utm_source, '') <> '' THEN utm_source
            WHEN COALESCE(referrer_url, '') <> '' THEN 'Referral'
            ELSE 'Direct'
          END AS name,
          COUNT(*)::int AS value
         FROM public.page_views
         WHERE created_at >= NOW() - ($1 || ' days')::interval
         GROUP BY 1
         ORDER BY value DESC
         LIMIT 6`,
        [days]
      ),
      query(
        `SELECT page_url AS page, COUNT(*)::int AS views
         FROM public.page_views
         WHERE created_at >= NOW() - ($1 || ' days')::interval
         GROUP BY 1
         ORDER BY views DESC
         LIMIT 7`,
        [days]
      ),
      query(
        `SELECT
          TO_CHAR(created_at, 'YYYY-MM') AS month,
          COUNT(*)::int AS leads
         FROM public.syllabus_downloads
         GROUP BY 1
         ORDER BY 1 ASC
         LIMIT 12`
      ),
      query(
        `SELECT
          TO_CHAR(created_at, 'YYYY-MM-DD') AS date,
          COUNT(*)::int AS orders,
          COALESCE(SUM(amount) FILTER (WHERE status = 'completed'), 0)::float AS revenue
         FROM public.purchases
         WHERE created_at >= NOW() - ($1 || ' days')::interval
         GROUP BY 1
         ORDER BY 1 ASC`,
        [days]
      ),
    ]);

    const totalViews = pvSummary.rows[0]?.total_page_views || 0;
    const uniqueVisitors = pvSummary.rows[0]?.unique_visitors || 0;
    const whatsappClicks = waSummary.rows[0]?.whatsapp_clicks || 0;
    const completedOrders = purchaseSummary.rows[0]?.completed_orders || 0;
    const totalRevenue = purchaseSummary.rows[0]?.total_revenue || 0;
    const syllabusLeads = syllabusSummary.rows[0]?.syllabus_leads || 0;
    const totalLeads = completedOrders + syllabusLeads;
    const conversionRate =
      uniqueVisitors > 0 ? Number(((totalLeads / uniqueVisitors) * 100).toFixed(2)) : 0;

    return NextResponse.json({
      success: true,
      range,
      summary: {
        totalVisitors: uniqueVisitors,
        uniqueVisitors,
        totalPageViews: totalViews,
        whatsappClicks,
        totalLeads,
        completedOrders,
        syllabusLeads,
        totalRevenue,
        conversionRate,
        mostVisitedPage: topPages.rows[0]?.page || '/',
      },
      charts: {
        dailyTraffic: dailyTraffic.rows,
        dailyWa: dailyWa.rows,
        deviceDist: deviceDist.rows,
        trafficSources: trafficSources.rows,
        topPages: topPages.rows,
        monthlyLeads: monthlyLeads.rows,
        dailyOrders: dailyOrders.rows,
      },
    });
  } catch (error) {
    console.error('Admin analytics error:', error);
    return NextResponse.json({ error: 'Failed to load analytics' }, { status: 500 });
  }
}
