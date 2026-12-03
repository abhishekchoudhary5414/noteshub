import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { db } from '@/lib/db';
import { sendPurchaseEmail } from '@/lib/mailer';
import { getCanonical } from '@/config/site';

// Verify and confirm payment
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      notes_id,
    } = body;

    // Verify Razorpay signature
    const secret = process.env.RAZORPAY_KEY_SECRET || '';
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json(
        { error: 'Payment verification failed' },
        { status: 400 }
      );
    }

    // Get notes info for download URL
    const { data: noteData, error: noteError } = await db
      .from('notes')
      .select('*')
      .eq('id', notes_id)
      .single();

    if (noteError || !noteData) {
      return NextResponse.json(
        { error: 'Note not found' },
        { status: 404 }
      );
    }

    // Update purchase record to completed
    const { data: purchaseData, error } = await db
      .from('purchases')
      .update({
        razorpay_payment_id,
        status: 'completed',
        download_url: noteData.download_url,
        updated_at: new Date().toISOString(),
      })
      .eq('razorpay_order_id', razorpay_order_id)
      .select('customer_email, customer_name, amount')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // Send purchase confirmation email with PDF attachment in background so redirect is immediate
    if (purchaseData?.customer_email) {
      void sendPurchaseEmail({
        to: purchaseData.customer_email,
        studentName: purchaseData.customer_name,
        noteTitle: noteData.title,
        university: noteData.university,
        course: noteData.course,
        subject: noteData.subject,
        amount: purchaseData.amount ?? noteData.discounted_price ?? noteData.price ?? 0,
        paymentId: razorpay_payment_id,
        downloadUrl: getCanonical(`/student/download?order_id=${razorpay_order_id}&email=${encodeURIComponent(purchaseData.customer_email)}`),
        pdfUrl: noteData.download_url,
      }).catch((emailErr) => {
        console.error('Failed to send purchase email:', emailErr);
      });
    }

    return NextResponse.json({
      message: 'Payment verified and recorded',
      download_url: noteData.download_url,
    });
  } catch (error) {
    console.error('Error verifying payment:', error);
    return NextResponse.json(
      { error: 'Failed to verify payment' },
      { status: 500 }
    );
  }
}
