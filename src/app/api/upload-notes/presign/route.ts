import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader) {
    return NextResponse.json(
      { error: 'Unauthorized: Admin access required' },
      { status: 401 }
    );
  }

  return NextResponse.json(
    {
      success: false,
      fallback: true,
      error: 'Using standard Google Drive + Neon upload flow.',
    },
    { status: 503 }
  );
}
