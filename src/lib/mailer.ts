import nodemailer from 'nodemailer';
import { SITE_NAME, SITE_URL, CONTACT_INFO } from '@/config/site';

interface PurchaseEmailParams {
  to: string;
  studentName?: string;
  noteTitle: string;
  university?: string;
  course?: string;
  subject?: string;
  amount: number;
  paymentId: string;
  downloadUrl: string;
  pdfUrl?: string;
}

function getTransporter() {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER || CONTACT_INFO.email;
  const pass = (process.env.SMTP_PASS || '').trim();

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465, // true for 465 (SSL), false for 587 (TLS)
    auth: {
      user,
      pass,
    },
  });
}

export async function sendPurchaseEmail({
  to,
  studentName,
  noteTitle,
  university,
  course,
  subject,
  amount,
  paymentId,
  downloadUrl,
  pdfUrl,
}: PurchaseEmailParams): Promise<void> {
  if (!to || !process.env.SMTP_PASS) {
    return;
  }

  const transporter = getTransporter();
  const from = process.env.SMTP_FROM || `${SITE_NAME} <${CONTACT_INFO.email}>`;
  const recipientName = studentName?.trim() || 'Student';
  const metaLine = [university, course, subject].filter(Boolean).join(' · ');

  // Attach PDF if a direct URL is available (best-effort; never fail purchase if fetch fails)
  const attachments: Array<{ filename: string; content: Buffer; contentType: string }> = [];
  if (pdfUrl) {
    try {
      const res = await fetch(pdfUrl);
      if (res.ok) {
        const arrayBuf = await res.arrayBuffer();
        const safeName = noteTitle.replace(/[^a-zA-Z0-9-_ ]/g, '').trim() || 'Study-Notes';
        attachments.push({
          filename: `${safeName}.pdf`,
          content: Buffer.from(arrayBuf),
          contentType: 'application/pdf',
        });
      }
    } catch {
      // Fallback to download link in email body
    }
  }

  const textBody = [
    `Hi ${recipientName},`,
    '',
    `Thank you for your purchase on ${SITE_NAME}!`,
    '',
    `Order Details:`,
    `- Notes: ${noteTitle}`,
    metaLine ? `- Details: ${metaLine}` : '',
    `- Amount Paid: INR ${amount}`,
    `- Payment ID: ${paymentId}`,
    '',
    `Download your PDF: ${downloadUrl}`,
    attachments.length > 0 ? '(Your purchased PDF is also attached to this email.)' : '',
    '',
    `If you need any help, reply to this email or contact ${CONTACT_INFO.email}.`,
    '',
    `Best regards,`,
    `${SITE_NAME} Team`,
    SITE_URL,
  ]
    .filter(Boolean)
    .join('\n');

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #0f172a; line-height: 1.6;">
      <div style="padding: 20px 24px; background: #0f766e; color: #ffffff; border-radius: 12px 12px 0 0;">
        <h2 style="margin: 0; font-size: 20px;">${SITE_NAME} — Purchase Confirmed</h2>
      </div>
      <div style="padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px; background: #ffffff;">
        <p style="margin-top: 0;">Hi ${recipientName},</p>
        <p>Thank you for your purchase on <strong>${SITE_NAME}</strong>. Your study notes are ready.</p>
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px 16px; margin: 16px 0;">
          <p style="margin: 0 0 6px;"><strong>Notes:</strong> ${noteTitle}</p>
          ${metaLine ? `<p style="margin: 0 0 6px;"><strong>Course:</strong> ${metaLine}</p>` : ''}
          <p style="margin: 0 0 6px;"><strong>Amount Paid:</strong> ₹${amount}</p>
          <p style="margin: 0;"><strong>Payment ID:</strong> ${paymentId}</p>
        </div>
        <p style="margin: 20px 0;">
          Download Your PDF Notes Which is Attaced to this email.
        </p>
        ${attachments.length > 0 ? '<p style="font-size: 13px; color: #475569;">We have also attached the PDF file directly to this email.</p>' : ''}
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="font-size: 12px; color: #64748b; margin: 0;">
          Need help? Reply to this email or write to ${CONTACT_INFO.email}.<br />
          ${SITE_NAME} · ${SITE_URL}
        </p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from,
    to,
    replyTo: CONTACT_INFO.email,
    subject: `Your ${SITE_NAME} Notes: ${noteTitle}`,
    text: textBody,
    html: htmlBody,
    attachments,
    headers: {
      'X-Entity-Ref-ID': paymentId,
    },
  });
}

export async function sendAdminOtpEmail(to: string, otp: string): Promise<void> {
  if (!to || !process.env.SMTP_PASS) {
    throw new Error('SMTP is not configured');
  }

  const transporter = getTransporter();
  const from = process.env.SMTP_FROM || `${SITE_NAME} <${CONTACT_INFO.email}>`;

  await transporter.sendMail({
    from,
    to,
    replyTo: CONTACT_INFO.email,
    subject: `${SITE_NAME} Admin Password Reset OTP: ${otp}`,
    text: `Your ${SITE_NAME} admin password reset OTP is: ${otp}\n\nThis OTP is valid for 10 minutes. If you did not request this, please ignore this email.`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; color: #0f172a;">
        <div style="padding: 18px 22px; background: #0f766e; color: #ffffff; border-radius: 10px 10px 0 0;">
          <h2 style="margin: 0; font-size: 18px;">${SITE_NAME} — Password Reset OTP</h2>
        </div>
        <div style="padding: 22px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 10px 10px; background: #ffffff;">
          <p style="margin-top: 0;">Use the following One-Time Password (OTP) to reset your admin password:</p>
          <div style="font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #0f766e; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; text-align: center; margin: 16px 0;">
            ${otp}
          </div>
          <p style="font-size: 13px; color: #475569; margin-bottom: 0;">This OTP expires in 10 minutes.</p>
        </div>
      </div>
    `,
  });
}

export async function sendBulkCustomEmail(
  recipients: string[],
  subject: string,
  message: string
): Promise<{ sent: number; failed: number }> {
  if (!process.env.SMTP_PASS) {
    throw new Error('SMTP is not configured');
  }

  const transporter = getTransporter();
  const from = process.env.SMTP_FROM || `${SITE_NAME} <${CONTACT_INFO.email}>`;
  let sent = 0;
  let failed = 0;

  for (const to of recipients) {
    try {
      await transporter.sendMail({
        from,
        sender: CONTACT_INFO.email,
        to,
        replyTo: CONTACT_INFO.email,
        subject,
        headers: {
          'X-Priority': '3',
          'X-Mailer': `${SITE_NAME} Mailer`,
          'List-Unsubscribe': `<mailto:${CONTACT_INFO.email}?subject=Unsubscribe>`,
        },
        text: `${message}\n\nBest regards,\n${SITE_NAME} Team\n${SITE_URL}`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #0f172a; line-height: 1.6;">
            <div style="padding: 18px 22px; background: #1E3A5F; color: #ffffff; border-radius: 10px 10px 0 0;">
              <h2 style="margin: 0; font-size: 18px;">${SITE_NAME}</h2>
            </div>
            <div style="padding: 22px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 10px 10px; background: #ffffff;">
              <div style="white-space: pre-wrap;">${message.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
              <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
              <p style="font-size: 12px; color: #64748b; margin: 0;">${SITE_NAME} · ${SITE_URL}</p>
            </div>
          </div>
        `,
      });
      sent++;
    } catch {
      failed++;
    }
  }

  return { sent, failed };
}
