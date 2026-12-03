import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { name, email, phone, message } = await request.json();

    if (!name?.trim() || !email?.trim() || !phone?.trim() || !message?.trim()) {
      return NextResponse.json(
        { error: 'Name, email, phone number, and message are required.' },
        { status: 400 }
      );
    }

    const res = await query(
      `INSERT INTO public.contact_messages (name, email, phone, message)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [name.trim(), email.trim(), phone.trim(), message.trim()]
    );

    return NextResponse.json({ success: true, data: res.rows[0] }, { status: 201 });
  } catch (error) {
    console.error('Contact POST error:', error);
    return NextResponse.json({ error: 'Failed to submit contact form.' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const isAdmin = request.cookies.get('isAdminLoggedIn')?.value === 'true';
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const res = await query('SELECT * FROM public.contact_messages ORDER BY created_at DESC');
    return NextResponse.json({ success: true, data: res.rows });
  } catch (error) {
    console.error('Contact GET error:', error);
    return NextResponse.json({ error: 'Failed to load contact messages.' }, { status: 500 });
  }
}
