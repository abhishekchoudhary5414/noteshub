import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    await query(
      `INSERT INTO public.whatsapp_clicks (
        page_url, page_title, phone_number, button_location,
        device_type, browser, os, referrer_url,
        utm_source, utm_medium, utm_campaign, visitor_id
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [
        String(body.page_url || '/').slice(0, 500),
        String(body.page_title || '').slice(0, 300),
        String(body.phone_number || '').slice(0, 30),
        String(body.button_location || 'floating_button').slice(0, 100),
        String(body.device_type || 'Desktop').slice(0, 30),
        String(body.browser || 'Unknown').slice(0, 50),
        String(body.os || 'Unknown').slice(0, 50),
        String(body.referrer_url || '').slice(0, 500),
        String(body.utm_source || '').slice(0, 100),
        String(body.utm_medium || '').slice(0, 100),
        String(body.utm_campaign || '').slice(0, 100),
        String(body.visitor_id || '').slice(0, 100),
      ]
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('WhatsApp tracking error:', error);
    return NextResponse.json({ success: false }, { status: 200 });
  }
}
