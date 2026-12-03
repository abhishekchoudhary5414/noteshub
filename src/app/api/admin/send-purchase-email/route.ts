import { NextRequest, NextResponse } from 'next/server';
import { sendPurchaseEmail } from '@/lib/mailer';
import { getCanonical } from '@/config/site';

export async function POST(request: NextRequest) {
  const isAdmin = request.cookies.get('isAdminLoggedIn')?.value === 'true';
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      to,
      studentName,
      noteTitle,
      university,
      course,
      subject,
      amount,
      paymentId,
      orderId,
      pdfUrl,
    } = body;

    if (!to || !noteTitle) {
      return NextResponse.json(
        { error: 'Recipient email and note title are required' },
        { status: 400 }
      );
    }

    await sendPurchaseEmail({
      to,
      studentName,
      noteTitle,
      university,
      course,
      subject,
      amount: Number(amount || 0),
      paymentId: paymentId || orderId || 'MANUAL-ADMIN-SEND',
      downloadUrl: orderId
        ? getCanonical(`/student/download?order_id=${orderId}`)
        : pdfUrl || getCanonical('/student/browse'),
      pdfUrl,
    });

    return NextResponse.json({ success: true, message: `Email sent to ${to}` });
  } catch (error: any) {
    console.error('Admin send purchase email error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to send email' },
      { status: 500 }
    );
  }
}
