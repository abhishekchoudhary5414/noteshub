import { Metadata } from 'next';
import React from 'react';
import { SITE_NAME, OG_IMAGES, getCanonical } from '@/config/site';
import { FAQPageSchema, BreadcrumbSchema } from '@/components/SchemaOrg';
import { ALL_FAQS } from '@/data/faqs';

export const metadata: Metadata = {
  title: `100+ RGPV & Study Notes FAQs | Clear M2, Backlogs & 9+ CGPA | ${SITE_NAME}`,
  description:
    'Browse 100 frequently asked questions about NotesHub, RGPV exam preparation, clearing M2 and backlogs, achieving 9+ CGPA, handwritten PDF notes, and free syllabuses.',
  keywords: [
    'RGPV FAQ',
    'how to clear M2 in RGPV',
    'how to clear backlogs in RGPV',
    'how to get 9 CGPA in RGPV',
    'NotesHub FAQ',
    'RGPV handwritten notes',
  ],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: `100+ RGPV & Study Notes FAQs | ${SITE_NAME}`,
    description:
      'Answers to 100+ questions on RGPV exams, M2, backlogs, 9+ CGPA, and instant PDF study notes.',
    type: 'website',
    url: getCanonical('/faq'),
    siteName: SITE_NAME,
    images: [{ url: OG_IMAGES.default, width: 1200, height: 630, alt: `${SITE_NAME} FAQs` }],
  },
  alternates: {
    canonical: getCanonical('/faq'),
  },
};

export default function FAQLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <FAQPageSchema faqs={ALL_FAQS} />
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: getCanonical('/') },
          { name: 'FAQ', url: getCanonical('/faq') },
        ]}
      />
      {children}
    </>
  );
}
