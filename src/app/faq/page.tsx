'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ALL_FAQS, FAQItem } from '@/data/faqs';
import { HeaderSection } from '@/components/landing/HeaderSection';
import { FooterSection } from '@/components/landing/FooterSection';
import { BreadcrumbBar } from '@/components/BreadcrumbBar';

const CATEGORIES: Array<'All' | FAQItem['category']> = [
  'All',
  'RGPV Exams',
  'M1, M2 & Backlogs',
  '9+ CGPA Strategy',
  'Notes & Downloads',
  'Syllabuses & Subjects',
];

export default function FAQPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | FAQItem['category']>('All');
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_FAQS.filter((item) => {
      const matchesCat = category === 'All' || item.category === category;
      const matchesQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [search, category]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#f8fafc' }}>
      <HeaderSection />
      <main style={{ flex: 1, maxWidth: '920px', width: '100%', margin: '0 auto', padding: '2rem 1.5rem 5rem' }}>
        <BreadcrumbBar
          items={[
            { label: 'Home', href: '/' },
            { label: 'FAQs' },
          ]}
          backHref="/"
        />
        <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
          <h1 style={{ fontSize: 'clamp(1.85rem, 3.5vw, 2.6rem)', fontWeight: 800, color: 'var(--primary)', margin: '0.25rem 0 0.5rem' }}>
            Frequently Asked Questions ({ALL_FAQS.length})
          </h1>
          <p style={{ color: '#475569', fontSize: '1.05rem', margin: 0 }}>
            Complete guide to RGPV exams, clearing M2 &amp; backlogs, achieving 9+ CGPA, and using NotesHub.
          </p>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search 100 FAQs (e.g. M2, backlog, 9 CGPA, syllabus, PDF)..."
            aria-label="Search FAQs"
            style={{
              width: '100%',
              padding: '0.85rem 1.1rem',
              borderRadius: '0.75rem',
              border: '1px solid #cbd5e1',
              fontSize: '1rem',
              background: '#ffffff',
              color: '#0f172a',
            }}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '2rem' }}>
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                style={{
                  padding: '0.45rem 0.95rem',
                  borderRadius: '9999px',
                  border: active ? '1px solid var(--primary)' : '1px solid #cbd5e1',
                  background: active ? 'linear-gradient(135deg, var(--primary), var(--tertiary))' : '#ffffff',
                  color: active ? 'var(--background)' : '#334155',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {filtered.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={`${faq.question}-${idx}`}
                style={{
                  background: '#ffffff',
                  border: isOpen ? '1px solid var(--primary)' : '1px solid #e2e8f0',
                  borderRadius: '0.75rem',
                  overflow: 'hidden',
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    padding: '1.05rem 1.25rem',
                    background: 'transparent',
                    border: 'none',
                    textAlign: 'left',
                    fontSize: '1rem',
                    fontWeight: 600,
                    color: '#0f172a',
                    cursor: 'pointer',
                  }}
                >
                  <span>
                    <span style={{ color: 'var(--primary)', marginRight: '0.5rem', fontSize: '0.85rem' }}>
                      #{idx + 1}
                    </span>
                    {faq.question}
                  </span>
                  <span style={{ color: 'var(--primary)', fontSize: '1.25rem', flexShrink: 0 }}>
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                {isOpen && (
                  <div style={{ padding: '0 1.25rem 1.15rem', color: '#475569', lineHeight: 1.65 }}>
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
          {filtered.length === 0 && (
            <p style={{ textAlign: 'center', color: '#64748b', padding: '2rem 0' }}>
              No FAQs matched your search. Try another keyword.
            </p>
          )}
        </div>
      </main>
      <FooterSection />
    </div>
  );
}
