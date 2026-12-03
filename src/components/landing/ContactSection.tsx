'use client';

import { useState } from 'react';
import { Send } from '@mui/icons-material';

export function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, message }),
      });
      const json = await res.json();
      if (res.ok) {
        setStatus({ type: 'success', text: 'Thank you! Your message has been sent.' });
        setName('');
        setEmail('');
        setPhone('');
        setMessage('');
      } else {
        setStatus({ type: 'error', text: json.error || 'Failed to send message.' });
      }
    } catch {
      setStatus({ type: 'error', text: 'Something went wrong. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" style={{ padding: '4rem 1.25rem', background: 'var(--neutral-50)' }}>
      <div style={{ maxWidth: '760px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <span
            style={{
              display: 'inline-block',
              padding: '0.35rem 0.9rem',
              borderRadius: '999px',
              background: 'var(--tertiary-100)',
              color: 'var(--tertiary)',
              fontSize: '0.8rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              marginBottom: '0.6rem',
            }}
          >
            Contact Us
          </span>
          <h2 style={{ fontSize: 'clamp(1.65rem, 3vw, 2.2rem)', color: 'var(--primary)', margin: '0 0 0.5rem' }}>
            Have a Question or Need Help?
          </h2>
          <p style={{ color: 'var(--text-light)', margin: 0 }}>
            Send us a message and our team will reach out to you shortly.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            background: 'var(--background)',
            border: '1px solid var(--neutral-200)',
            borderRadius: '16px',
            padding: '1.75rem',
            boxShadow: 'var(--shadow-md)',
            display: 'grid',
            gap: '1rem',
          }}
        >
          {status && (
            <div
              style={{
                padding: '0.75rem 1rem',
                borderRadius: '10px',
                background: status.type === 'success' ? '#ecfdf5' : '#fef2f2',
                color: status.type === 'success' ? '#065f46' : 'var(--error)',
                fontSize: '0.9rem',
                fontWeight: 600,
              }}
            >
              {status.text}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.35rem' }}>
                Full Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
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
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.35rem' }}>
              Phone / WhatsApp Number *
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              required
              style={{ width: '100%', padding: '0.7rem 0.9rem', borderRadius: '10px', border: '1px solid var(--neutral-300)', fontSize: '0.95rem' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.35rem' }}>
              Message *
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can we help you?"
              required
              style={{ width: '100%', padding: '0.7rem 0.9rem', borderRadius: '10px', border: '1px solid var(--neutral-300)', fontSize: '0.95rem' }}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            style={{
              padding: '0.85rem 1.5rem',
              borderRadius: '999px',
              border: 'none',
              background: 'linear-gradient(135deg, var(--primary), var(--tertiary))',
              color: 'var(--background)',
              fontSize: '1rem',
              fontWeight: 700,
              cursor: submitting ? 'not-allowed' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
            }}
          >
            <Send fontSize="small" />
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </section>
  );
}
