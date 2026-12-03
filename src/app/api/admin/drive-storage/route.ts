import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';

export async function GET(request: NextRequest) {
  const isAdmin = request.cookies.get('isAdminLoggedIn')?.value === 'true';
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET || !process.env.GOOGLE_REFRESH_TOKEN) {
      return NextResponse.json({
        error: 'Google Drive credentials are missing',
        configured: false,
      }, { status: 503 });
    }

    const auth = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    );
    auth.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });

    const drive = google.drive({ version: 'v3', auth });
    const response = await drive.about.get({
      fields: 'storageQuota,user',
    });

    const quota = response.data.storageQuota;
    const limit = Number(quota?.limit || 0);
    const usage = Number(quota?.usage || 0);
    const usageInDrive = Number(quota?.usageInDrive || 0);
    const usageInTrash = Number(quota?.usageInDriveTrash || 0);
    const remaining = limit > 0 ? Math.max(limit - usage, 0) : null;
    const usedPercent = limit > 0 ? Math.min((usage / limit) * 100, 100) : null;

    return NextResponse.json({
      configured: true,
      account: response.data.user?.emailAddress || null,
      limit,
      usage,
      remaining,
      usageInDrive,
      usageInTrash,
      usedPercent,
    });
  } catch (error) {
    console.error('Google Drive storage quota error:', error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Failed to load Google Drive storage',
      configured: true,
    }, { status: 500 });
  }
}
