import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Email and password are required' },
        { status: 400 }
      );
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    // Fetch admin user from Neon database
    const result = await query(
      'SELECT id, email, password_hash FROM public.admins WHERE LOWER(email) = $1 LIMIT 1',
      [normalizedEmail]
    );
    const data = result.rows[0];

    if (!data) {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Compare password with hash
    const passwordMatch = await bcrypt.compare(password, data.password_hash);

    if (!passwordMatch) {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Create response with success data
    const response = NextResponse.json({
      success: true,
      adminId: data.id,
      email: data.email,
      message: 'Login successful',
    });

    // Set secure cookie on server side
    response.cookies.set('isAdminLoggedIn', 'true', {
      httpOnly: false, // Allow client-side JS to access for logout
      secure: process.env.NODE_ENV === 'production', // HTTPS only in production
      sameSite: 'lax',
      maxAge: 86400, // 24 hours
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, message: 'Login failed' },
      { status: 500 }
    );
  }
}
