import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendAdminOtpEmail } from '@/lib/mailer';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!normalizedEmail) {
      return NextResponse.json({ success: false, message: 'Email is required' }, { status: 400 });
    }

    const { data: admin, error: adminErr } = await db
      .from('admins')
      .select('id, email')
      .eq('email', normalizedEmail)
      .single();

    if (adminErr || !admin) {
      return NextResponse.json({ success: false, message: 'Admin account not found' }, { status: 404 });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    const { error: insertErr } = await db.from('admin_otps').insert({
      email: normalizedEmail,
      otp,
      expires_at: expiresAt,
      used: false,
    });

    if (insertErr) {
      return NextResponse.json({ success: false, message: 'Failed to generate OTP' }, { status: 500 });
    }

    await sendAdminOtpEmail(normalizedEmail, otp);

    return NextResponse.json({
      success: true,
      message: 'OTP sent to your email address',
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json({ success: false, message: 'Failed to send OTP' }, { status: 500 });
  }
}
