import { NextRequest, NextResponse } from 'next/server';
import { sendBulkCustomEmail } from '@/lib/mailer';

export async function POST(request: NextRequest) {
  const isAdmin = request.cookies.get('isAdminLoggedIn')?.value === 'true';
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { recipients, subject, message } = await request.json();

    if (!Array.isArray(recipients) || recipients.length === 0) {
      return NextResponse.json({ error: 'Select at least one recipient' }, { status: 400 });
    }
    if (!subject || !message) {
      return NextResponse.json({ error: 'Subject and message are required' }, { status: 400 });
    }

    const cleanRecipients = Array.from(
      new Set(recipients.map((e: string) => String(e).trim().toLowerCase()).filter(Boolean))
    );

    const result = await sendBulkCustomEmail(cleanRecipients, String(subject), String(message));

    return NextResponse.json({
      success: true,
      message: `Sent ${result.sent} email(s)${result.failed ? `, ${result.failed} failed` : ''}.`,
      ...result,
    });
  } catch (error: any) {
    console.error('Bulk email error:', error);
    return NextResponse.json({ error: error?.message || 'Failed to send emails' }, { status: 500 });
  }
}
