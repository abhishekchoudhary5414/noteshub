import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { query } from '@/lib/db';

export async function POST(request: NextRequest) {
  const isAdmin = request.cookies.get('isAdminLoggedIn')?.value === 'true';
  if (!isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { purchaseId, paymentId, amount } = await request.json();

    if (!purchaseId || !paymentId) {
      return NextResponse.json(
        { error: 'Purchase ID and Razorpay Payment ID are required for refund' },
        { status: 400 }
      );
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '',
      key_secret: process.env.RAZORPAY_KEY_SECRET || '',
    });

    const refundPayload: Record<string, any> = {};
    if (amount && Number(amount) > 0) {
      refundPayload.amount = Math.round(Number(amount) * 100);
    }

    const refund: any = await razorpay.payments.refund(paymentId, refundPayload);
    const refundStatus = refund?.status || 'processed';

    await query(
      `UPDATE public.purchases
       SET refund_id = $1, refund_status = $2, status = 'refunded', updated_at = NOW()
       WHERE id = $3`,
      [refund?.id || null, refundStatus, purchaseId]
    );

    return NextResponse.json({
      success: true,
      refundId: refund?.id,
      refundStatus,
      message: `Refund ${refundStatus} (ID: ${refund?.id})`,
    });
  } catch (error: any) {
    console.error('Razorpay refund error:', error);
    return NextResponse.json(
      { error: error?.error?.description || error?.message || 'Failed to initiate refund' },
      { status: 500 }
    );
  }
}
