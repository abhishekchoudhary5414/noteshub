'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import axios from 'axios';
import { Lock, MenuBook, VerifiedUser } from '@mui/icons-material';
import { HeaderSection } from '@/components/landing/HeaderSection';
import { FooterSection } from '@/components/landing/FooterSection';
import { BreadcrumbBar } from '@/components/BreadcrumbBar';
import { loadScript } from '@/utils/razorpay-loader';
import { Notes } from '@/types';
import CheckoutSkeleton from '../../components/CheckoutSkeleton';

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const noteIdFromQuery = searchParams.get('noteId') || '';
  const [noteId, setNoteId] = useState(noteIdFromQuery);
  const [checkoutReady, setCheckoutReady] = useState(false);

  useEffect(() => {
    let resolvedNoteId = noteIdFromQuery;
    if (!resolvedNoteId && typeof window !== 'undefined') {
      resolvedNoteId = sessionStorage.getItem('nh_checkout_note_id') || '';
    }
    setNoteId(resolvedNoteId);
    setCheckoutReady(true);
  }, [noteIdFromQuery]);

  const [note, setNote] = useState<Notes | null>(null);
  const [loadingNote, setLoadingNote] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!checkoutReady) return;
    if (!noteId) {
      setNote(null);
      setLoadingNote(false);
      return;
    }
    setLoadingNote(true);
    fetch(`/api/notes/${noteId}`)
      .then((r) => r.json())
      .then((json) => setNote(json?.data || json || null))
      .catch(() => setNote(null))
      .finally(() => setLoadingNote(false));
  }, [checkoutReady, noteId]);

  const finalPrice = note ? Number(note.discounted_price ?? note.price ?? 0) : 0;

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!note) return;
    if (!name.trim() || !email.trim()) {
      setError('Please enter your name and email address.');
      return;
    }

    setError('');
    setPaying(true);

    try {
      const loaded = await loadScript('https://checkout.razorpay.com/v1/checkout.js');
      if (!loaded) {
        setError('Unable to load Razorpay. Please try again.');
        setPaying(false);
        return;
      }

      const orderRes = await axios.post('/api/payment/order', {
        notes_id: note.id,
        customer_name: name.trim(),
        customer_email: email.trim(),
        amount: finalPrice,
      });

      const { orderId, order_id, amount, currency } = orderRes.data;
      const resolvedOrderId = orderId || order_id;

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount,
        currency: currency || 'INR',
        name: 'NotesHub',
        description: note.title,
        order_id: resolvedOrderId,
        prefill: {
          name: name.trim(),
          email: email.trim(),
        },
        theme: {
          color: '#1E3A5F',
        },
        handler: async (response: any) => {
          try {
            await axios.post('/api/payment/verify', {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
              notes_id: note.id,
            });
            if (typeof window !== 'undefined') {
              sessionStorage.setItem('nh_checkout_email', email.trim());
            }
            router.push(`/student/download?order_id=${response.razorpay_order_id}`);
          } catch {
            setError('Payment verification failed. Please contact support.');
            setPaying(false);
          }
        },
        modal: {
          ondismiss: () => setPaying(false),
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to initiate payment.');
      setPaying(false);
    }
  };

  return (
    <main style={{ flex: 1, maxWidth: '1040px', width: '100%', margin: '0 auto', padding: '1.5rem 1.25rem 4rem' }}>
      <BreadcrumbBar
        items={[
          { label: 'Home', href: '/' },
          { label: 'Browse Notes', href: '/student/browse' },
          { label: 'Checkout' },
        ]}
        backHref="/student/browse"
      />

      {loadingNote ? (
        <CheckoutSkeleton />
      ) : !note ? (
        <div style={{ textAlign: 'center', padding: '3rem', background: 'var(--background)', borderRadius: '16px', border: '1px solid var(--neutral-200)' }}>
          <h2 style={{ color: 'var(--primary)' }}>Note not found</h2>
          <p style={{ color: 'var(--text-light)' }}>Please select a study note from the catalog.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', alignItems: 'start' }}>
          {/* Order Summary */}
          <div style={{ background: 'var(--background)', borderRadius: '16px', border: '1px solid var(--neutral-200)', padding: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <span style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'var(--primary)', color: 'var(--background)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <MenuBook />
              </span>
              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--tertiary)', textTransform: 'uppercase' }}>Order Summary</span>
                <h1 style={{ fontSize: '1.15rem', margin: 0, color: 'var(--primary)' }}>{note.title}</h1>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1.25rem' }}>
              {[note.university, note.course, note.subject, note.chapter_no].filter(Boolean).map((tag) => (
                <span key={tag} style={{ fontSize: '0.78rem', padding: '0.25rem 0.65rem', borderRadius: '999px', background: 'var(--tertiary-100)', color: 'var(--tertiary)', fontWeight: 600 }}>
                  {tag}
                </span>
              ))}
            </div>

            <div style={{ borderTop: '1px solid var(--neutral-200)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 600, color: 'var(--text-light)' }}>Total Payable</span>
              <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>₹{finalPrice}</span>
            </div>
          </div>

          {/* Student Details & Pay */}
          <div style={{ background: 'var(--background)', borderRadius: '16px', border: '1px solid var(--neutral-200)', padding: '1.5rem', boxShadow: 'var(--shadow-md)' }}>
            <h2 style={{ fontSize: '1.2rem', color: 'var(--primary)', margin: '0 0 0.35rem' }}>Student Details</h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-light)', margin: '0 0 1.25rem' }}>
              Enter your details to receive instant PDF download &amp; email copy.
            </p>

            {error && (
              <div style={{ padding: '0.75rem 1rem', borderRadius: '10px', background: '#fef2f2', color: 'var(--error)', fontSize: '0.875rem', marginBottom: '1rem' }}>
                {error}
              </div>
            )}

            <form onSubmit={handlePay} style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.35rem' }}>
                  Full Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                  style={{ width: '100%', padding: '0.7rem 0.9rem', borderRadius: '10px', border: '1px solid var(--neutral-300)', fontSize: '0.95rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.35rem' }}>
                  Email Address *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  style={{ width: '100%', padding: '0.7rem 0.9rem', borderRadius: '10px', border: '1px solid var(--neutral-300)', fontSize: '0.95rem' }}
                />
              </div>

              <button
                type="submit"
                disabled={paying}
                style={{
                  width: '100%',
                  padding: '0.85rem 1.25rem',
                  borderRadius: '999px',
                  border: 'none',
                  background: 'linear-gradient(135deg, var(--primary), var(--tertiary))',
                  color: 'var(--background)',
                  fontSize: '1rem',
                  fontWeight: 700,
                  cursor: paying ? 'not-allowed' : 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                }}
              >
                <Lock fontSize="small" />
                {paying ? 'Processing...' : `Pay ₹${finalPrice} & Download`}
              </button>

              <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', fontSize: '0.8rem', color: 'var(--text-light)', margin: 0 }}>
                <VerifiedUser sx={{ fontSize: '1rem', color: 'var(--tertiary)' }} />
                Secured by Razorpay · Instant PDF Delivery
              </p>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--neutral-50)' }}>
      <HeaderSection />
      <Suspense fallback={<CheckoutSkeleton />}>
        <CheckoutContent />
      </Suspense>
      <FooterSection />
    </div>
  );
}
