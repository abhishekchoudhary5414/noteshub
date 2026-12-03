import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request: NextRequest) {
  const isAdmin = request.cookies.get('isAdminLoggedIn')?.value === 'true';
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const [purchasesRes, waRes, syllabusRes, contactRes] = await Promise.all([
      query(
        `SELECT p.id, p.customer_name, p.customer_email, p.amount, p.status, p.created_at, n.title AS note_title
         FROM public.purchases p
         LEFT JOIN public.notes n ON p.notes_id = n.id
         ORDER BY p.created_at DESC
         LIMIT 20`
      ),
      query(
        `SELECT id, page_url, button_location, device_type, created_at
         FROM public.whatsapp_clicks
         ORDER BY created_at DESC
         LIMIT 20`
      ),
      query(
        `SELECT d.id, d.student_name, d.student_email, d.created_at, s.title AS syllabus_title
         FROM public.syllabus_downloads d
         LEFT JOIN public.syllabuses s ON d.syllabus_id = s.id
         ORDER BY d.created_at DESC
         LIMIT 20`
      ),
      query(
        `SELECT id, name, email, phone, message, created_at
         FROM public.contact_messages
         ORDER BY created_at DESC
         LIMIT 20`
      ),
    ]);

    const items = [
      ...purchasesRes.rows.map((p: any) => ({
        id: `purchase-${p.id}`,
        type: 'purchase',
        title: `Note Purchased: ${p.note_title || 'Study Notes'}`,
        subtitle: `${p.customer_name || 'Student'} (${p.customer_email || '-'}) · ₹${p.amount ?? 0} · ${p.status}`,
        created_at: p.created_at,
      })),
      ...waRes.rows.map((w: any) => ({
        id: `wa-${w.id}`,
        type: 'whatsapp',
        title: `WhatsApp Click (${w.button_location || 'floating_button'})`,
        subtitle: `${w.page_url} · ${w.device_type || 'Desktop'}`,
        created_at: w.created_at,
      })),
      ...syllabusRes.rows.map((s: any) => ({
        id: `syllabus-${s.id}`,
        type: 'syllabus',
        title: `Syllabus Downloaded: ${s.syllabus_title || 'University Syllabus'}`,
        subtitle: `${s.student_name || 'Student'} (${s.student_email || '-'})`,
        created_at: s.created_at,
      })),
      ...contactRes.rows.map((c: any) => ({
        id: `contact-${c.id}`,
        type: 'contact',
        title: `Contact Message from ${c.name || 'Visitor'}`,
        subtitle: `${c.email || '-'} · ${c.phone || '-'} — ${String(c.message || '').slice(0, 80)}`,
        created_at: c.created_at,
      })),
    ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return NextResponse.json({ success: true, data: items });
  } catch (error) {
    console.error('Notifications API error:', error);
    return NextResponse.json({ error: 'Failed to load notifications' }, { status: 500 });
  }
}
