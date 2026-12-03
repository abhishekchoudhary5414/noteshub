import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { email, otp, newPassword } = await request.json();
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const cleanOtp = String(otp || '').trim();

    if (!normalizedEmail || !cleanOtp || !newPassword) {
      return NextResponse.json(
        { success: false, message: 'Email, OTP, and new password are required' },
        { status: 400 }
      );
    }

    if (String(newPassword).length < 6) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 6 characters' },
        { status: 400 }
      );
    }

    const { data: otpRecord, error: otpErr } = await db
      .from('admin_otps')
      .select('*')
      .eq('email', normalizedEmail)
      .eq('otp', cleanOtp)
      .eq('used', false)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (otpErr || !otpRecord) {
      return NextResponse.json(
        { success: false, message: 'Invalid or expired OTP' },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(String(newPassword), 10);

    const { error: updateErr } = await db
      .from('admins')
      .update({ password_hash: hashedPassword, updated_at: new Date().toISOString() })
      .eq('email', normalizedEmail);

    if (updateErr) {
      return NextResponse.json({ success: false, message: 'Failed to update password' }, { status: 500 });
    }

    await db.from('admin_otps').update({ used: true }).eq('id', otpRecord.id);

    return NextResponse.json({
      success: true,
      message: 'Password reset successfully. You can now login.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json({ success: false, message: 'Failed to reset password' }, { status: 500 });
  }
}
